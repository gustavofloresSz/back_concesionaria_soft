import { Request, Response } from "express";
import { User } from "../entities/user";
import { Auto } from "../entities/auto";
import { Documento } from "../entities/documento";

export class DocumentoController {
  async registrarDocumento(req: Request, res: Response) {
    const usuario = req.user as User;
    const autoId = parseInt(req.params.autoId);
    const { tipo_documento, numero_doc, fecha_emision, fecha_vencimiento } = req.body;

    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["clienteVendedor"]
      });
      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }
      if (auto.clienteVendedor.id !== usuario.id) {
        return res.status(403).json({ message: "No puede registrar documentos para este auto" });
      }
      const documento = Documento.create({
        tipo_documento,
        numero_doc,
        fecha_emision: fecha_emision ? new Date(fecha_emision) : null,
        fecha_vencimiento: fecha_vencimiento ? new Date(fecha_vencimiento) : null,
        auto
      });

      await documento.save();

      return res.status(201).json({
        message: "Documento registrado correctamente",
        documento
      });

    } catch (error) {
      console.error("Error al registrar documento:", error);
      return res.status(500).json({ message: "Error al registrar documento" });
    }
  }


  async getDocumentosPorAuto(req: Request, res: Response) {
    const autoId = parseInt(req.params.autoId);

    try {
      const documentos = await Documento.find({
        where: { auto: { id: autoId } },
        order: { id: "DESC" }
      });

      return res.json(documentos);
    } catch (error) {
      console.error("Error al obtener documentos:", error);
      return res.status(500).json({ message: "Error al obtener documentos" });
    }
  }



  //falta probar que da
  async updateDocumento(req: Request, res: Response) {
    const usuario = req.user as User;
    const docId = Number(req.params.docId);
    const { tipo_documento, numero_doc, fecha_emision, fecha_vencimiento } = req.body;

    try {
      const documento = await Documento.findOne({
        where: { id: docId },
        relations: ["auto", "auto.clienteVendedor"],
      });

      if (!documento) {
        return res.status(404).json({ message: "Documento no encontrado" });
      }

      if (documento.auto.clienteVendedor.id !== usuario.id) {
        return res.status(403).json({ message: "No autorizado para editar este documento" });
      }

      documento.tipo_documento = tipo_documento ?? documento.tipo_documento;
      documento.numero_doc = numero_doc ?? documento.numero_doc;
      documento.fecha_emision = fecha_emision ? new Date(fecha_emision) : documento.fecha_emision;
      documento.fecha_vencimiento = fecha_vencimiento ? new Date(fecha_vencimiento) : documento.fecha_vencimiento;

      await documento.save();

      return res.status(200).json({ message: "Documento actualizado correctamente", documento });
    } catch (error) {
      console.error("Error al editar documento:", error);
      return res.status(500).json({ message: "Error al editar documento" });
    }
  }

}