import { Request, Response } from "express";
import { Auto } from "../entities/auto";
import { User } from "../entities/user";
import { Reserva } from "../entities/reserva";

export class ReservaController{

    async registrarReserva(req: Request, res: Response) {
    const usuario = req.user as User;
    const autoId = parseInt(req.params.autoId);

    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["clienteVendedor"],
      });

      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }
      if (auto.estado !== "Publicado") {
        return res.status(400).json({ message: "El auto no está disponible para reserva" });
      }

      const reserva = Reserva.create({
        auto,
        cliente: usuario,
        fecha_reserva: new Date(),
        fecha_expiracion: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 horas
        estado: "Activa",
      });

      await reserva.save();

      // Actualizar estado del auto a "Reservado"
      auto.estado = "Reservado";
      await auto.save();

      return res.status(201).json({
        message: "Reserva creada correctamente",
        reserva,
      });

    } catch (error) {
      console.error("Error al registrar reserva:", error);
      return res.status(500).json({ message: "Error al registrar reserva" });
    }
  }

  async getReservasPorCliente(req: Request, res: Response) {
    const usuario = req.user as User;

    try {
      const reservas = await Reserva.find({
        where: { cliente: { id: usuario.id } },
        order: { id: "DESC" },
      });

      return res.json(reservas);
    } catch (error) {
      console.error("Error al obtener reservas:", error);
      return res.status(500).json({ message: "Error al obtener reservas" });
    }
  }

  //verificar si se debe eliminar de la bd o mantener(por ahora se mantiene)
  async cancelarReserva(req: Request, res: Response) {
    const usuario = req.user as User;
    const reservaId = Number(req.params.reservaId);

    try {
      const reserva = await Reserva.findOne({
        where: { id: reservaId },
        relations: ["auto", "cliente"],
      });

      if (!reserva) {
        return res.status(404).json({ message: "Reserva no encontrada" });
      }
      if (reserva.cliente.id !== usuario.id) {
        return res.status(403).json({ message: "No autorizado para cancelar esta reserva" });
      }

      reserva.estado = "Cancelada";
      await reserva.save();

      // Liberar el auto
      reserva.auto.estado = "Publicado";
      await reserva.auto.save();

      return res.status(200).json({
        message: "Reserva cancelada correctamente, auto liberado",
        reserva,
      });

    } catch (error) {
      console.error("Error al cancelar reserva:", error);
      return res.status(500).json({ message: "Error al cancelar reserva" });
    }
  }
}