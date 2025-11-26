// controllers/SolicitudCompraController.ts
import { Request, Response } from "express";
import { SolicitudCompra } from "../entities/solicitudCompra";
import { Auto } from "../entities/auto";
import { User } from "../entities/user";
import { Venta } from "../entities/venta";
import { Reserva } from "../entities/reserva";

export class SolicitudCompraController {

  async crearSolicitud(req: Request, res: Response) {
    const comprador = req.user as User;
    const autoId = Number(req.params.autoId);
    const { precio_ofrecido, metodo_pago } = req.body;

    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["clienteVendedor"]
      });

      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }
      if (auto.clienteVendedor.id === comprador.id) {
        return res.status(400).json({ message: "No puedes comprar tu propio auto" });
      }

      const solicitud = SolicitudCompra.create({
        precio_ofrecido: Number(precio_ofrecido),
        metodo_pago,
        estado: "Pendiente",
        auto,
        comprador,
        vendedor: auto.clienteVendedor
      });

      await solicitud.save();

      return res.status(201).json({
        message: "Solicitud de compra enviada correctamente",
        solicitud
      });

    } catch (error) {
      console.error("Error al crear solicitud de compra:", error);
      return res.status(500).json({ message: "Error al crear solicitud de compra" });
    }
  }

  async getSolicitudesRecibidas(req: Request, res: Response) {
    const vendedor = req.user as User;

    try {
      const solicitudes = await SolicitudCompra.find({
        where: { vendedor: { id: vendedor.id } },
        relations: ["auto", "comprador", "vendedor"],
        order: { id: "DESC" }
      });

      return res.json(solicitudes);

    } catch (error) {
      console.error("Error al obtener solicitudes recibidas:", error);
      return res.status(500).json({ message: "Error al obtener solicitudes recibidas" });
    }
  }

  async getSolicitudesEnviadas(req: Request, res: Response) {
    const comprador = req.user as User;

    try {
      const solicitudes = await SolicitudCompra.find({
        where: { comprador: { id: comprador.id } },
        relations: ["auto", "comprador", "vendedor"],
        order: { id: "DESC" }
      });

      return res.json(solicitudes);

    } catch (error) {
      console.error("Error al obtener solicitudes enviadas:", error);
      return res.status(500).json({ message: "Error al obtener solicitudes enviadas" });
    }
  }

  // aceptar soli genera 1 venta (vendedor lo hace)
  async aceptarSolicitud(req: Request, res: Response) {
    const vendedor = req.user as User;
    const solicitudId = Number(req.params.solicitudId);

    try {
      const solicitud = await SolicitudCompra.findOne({
        where: { id: solicitudId },
        relations: ["auto", "comprador", "vendedor"]
      });

      if (!solicitud) {
        return res.status(404).json({ message: "Solicitud no encontrada" });
      }

      if (solicitud.vendedor.id !== vendedor.id) {
        return res.status(403).json({ message: "No autorizado para aceptar esta solicitud" });
      }

      if (solicitud.estado !== "Pendiente") {
        return res.status(400).json({ message: "Esta solicitud ya fue procesada" });
      }

      // Marcar solicitud como aceptada
      solicitud.estado = "Aceptada";
      await solicitud.save();

      // Registrar la venta
      const venta = Venta.create({
        precio_final: solicitud.precio_ofrecido,
        metodo_pago: solicitud.metodo_pago,
        auto: solicitud.auto,
        clienteComprador: solicitud.comprador,
        clienteVendedor: solicitud.vendedor,
      });
      await venta.save();

      // Marcar auto como vendido
      solicitud.auto.estado = "Vendido";
      await solicitud.auto.save();

      // Verificar si existe una reserva activa para este auto y comprador
      const reservaActiva = await Reserva.findOne({
        where: {
          auto: { id: solicitud.auto.id },
          cliente: { id: solicitud.comprador.id },
          estado: "Activa"
        },
        relations: ["auto", "cliente"]
      });

      // Finalizar la reserva si existe
      if (reservaActiva) {
        reservaActiva.estado = "Finalizada"; // puedes usar "Cancelada" si prefieres
        await reservaActiva.save();

        // Opcional: liberar el auto en la reserva si tu lógica lo requiere
        // reservaActiva.auto.estado = "Vendido";
        // await reservaActiva.auto.save();
      }

      return res.status(200).json({
        message: "Solicitud aceptada. Venta registrada correctamente y reserva finalizada si existía.",
        solicitud,
        venta,
        reservaFinalizada: reservaActiva || null
      });

    } catch (error) {
      console.error("Error al aceptar solicitud:", error);
      return res.status(500).json({ message: "Error al aceptar solicitud" });
    }
  }


  // RECHAZAR SOLICITUD (Vendedor lo hace)
  async rechazarSolicitud(req: Request, res: Response) {
    const vendedor = req.user as User;
    const solicitudId = Number(req.params.solicitudId);

    try {
      const solicitud = await SolicitudCompra.findOne({
        where: { id: solicitudId },
        relations: ["vendedor"]
      });

      if (!solicitud) {
        return res.status(404).json({ message: "Solicitud no encontrada" });
      }

      if (solicitud.vendedor.id !== vendedor.id) {
        return res.status(403).json({ message: "No autorizado para rechazar esta solicitud" });
      }

      if (solicitud.estado !== "Pendiente") {
        return res.status(400).json({ message: "Esta solicitud ya fue procesada" });
      }

      solicitud.estado = "Rechazada";
      await solicitud.save();

      return res.status(200).json({ message: "Solicitud rechazada correctamente", solicitud });

    } catch (error) {
      console.error("Error al rechazar solicitud:", error);
      return res.status(500).json({ message: "Error al rechazar solicitud" });
    }
  }


  // CANCELAR SOLICITUD (COMPRADOR)
  async cancelarSolicitudComprador(req: Request, res: Response) {
    const comprador = req.user as User;
    const solicitudId = Number(req.params.solicitudId);

    try {
      const solicitud = await SolicitudCompra.findOne({
        where: { id: solicitudId },
        relations: ["comprador"]
      });

      if (!solicitud) {
        return res.status(404).json({ message: "Solicitud no encontrada" });
      }

      // Validar que la solicitud le pertenece al comprador
      if (solicitud.comprador.id !== comprador.id) {
        return res.status(403).json({ message: "No autorizado para cancelar esta solicitud" });
      }

      if (solicitud.estado !== "Pendiente") {
        return res.status(400).json({ message: "Esta solicitud ya fue procesada" });
      }

      solicitud.estado = "Cancelada"; // Estado propio del comprador
      await solicitud.save();

      return res.status(200).json({
        message: "Solicitud cancelada correctamente",
        solicitud
      });

    } catch (error) {
      console.error("Error al cancelar solicitud:", error);
      return res.status(500).json({ message: "Error al cancelar solicitud" });
    }
  }


}
