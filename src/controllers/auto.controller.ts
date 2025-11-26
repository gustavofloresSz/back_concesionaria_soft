// controllers/AutoController.ts
import { Request, Response } from "express";
import { Auto } from "../entities/auto";
import { User } from "../entities/user";
import { ImagenAuto } from "../entities/imagenAuto";
import { In } from "typeorm";


export class AutoController {

  async publicarAuto(req: Request, res: Response) {
    const usuario = req.user as User;
    const archivos = req.files as Express.Multer.File[];

    const { marca, modelo, anio, color, kilometraje, precio, ruat, placa, descripcion } = req.body;
    try {
      const nuevoAuto = Auto.create({
        marca,
        modelo,
        anio: Number(anio),
        color,
        kilometraje: Number(kilometraje),
        precio: Number(precio),
        ruat,
        placa,
        descripcion,
        estado: "Publicado",
        clienteVendedor: usuario
      });

      await nuevoAuto.save();
      if (archivos && archivos.length > 0) {
        const imagenes = archivos.map(file => ImagenAuto.create({
          name: file.filename,
          name_original: file.originalname,
          auto: nuevoAuto
        }));
        await Promise.all(imagenes.map(img => img.save()));
        nuevoAuto.imagenes = imagenes;
      }
      return res.status(201).json({ message: "Auto publicado correctamente", auto: nuevoAuto });

    } catch (error) {
      console.error("Error al publicar auto:", error);
      return res.status(500).json({ message: "Error al publicar auto" });
    }
  }

  //autos publicados por todos los usuarios
  async getAutosPublicados(req: Request, res: Response) {
    try {
      const autos = await Auto.find({
      where: [
        { estado: "Publicado" },
        { estado: "Reservado" }
      ],
      relations: ["clienteVendedor", "imagenes"]
    });
      return res.json(autos);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Error al obtener autos publicados" });
    }
  }

  async getMisAutosPublicados(req: Request, res: Response) {
    const usuario = req.user as User;

    try {
      const autos = await Auto.find({
        where: {
          estado: In(["Publicado", "Reservado"]),
          clienteVendedor: { id: usuario.id },
        },
        relations: ["clienteVendedor", "imagenes"],
        order: { id: "DESC" },
      });

      return res.json(autos);
    } catch (error) {
      console.error("Error al obtener mis autos publicados:", error);
      return res.status(500).json({ message: "Error al obtener tus autos publicados" });
    }
  }

  async updateAuto(req: Request, res: Response) {
    const usuario = req.user as User;
    const autoId = Number(req.params.autoId);
    const {
      marca,
      modelo,
      anio,
      color,
      kilometraje,
      precio,
      ruat,
      placa,
      descripcion,
    } = req.body;

    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["clienteVendedor"],
      });

      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }

      if (auto.clienteVendedor.id !== usuario.id) {
        return res.status(403).json({ message: "No autorizado para editar este auto" });
      }
      auto.marca = marca ?? auto.marca;
      auto.modelo = modelo ?? auto.modelo;
      auto.anio = anio ? Number(anio) : auto.anio;
      auto.color = color ?? auto.color;
      auto.kilometraje = kilometraje ? Number(kilometraje) : auto.kilometraje;
      auto.precio = precio ? Number(precio) : auto.precio;
      auto.ruat = ruat ?? auto.ruat;
      auto.placa = placa ?? auto.placa;
      auto.descripcion = descripcion ?? auto.descripcion;

      await auto.save();
      return res.status(200).json({ message: "Auto actualizado correctamente", auto });
    } catch (error) {
      console.error("Error al editar auto:", error);
      return res.status(500).json({ message: "Error al editar auto" });
    }
  }


  async deleteAuto(req: Request, res: Response) {
    const usuario = req.user as User;
    const autoId = Number(req.params.autoId);
    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["clienteVendedor", "imagenes", "documentos"],
      });

      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }

      if (auto.clienteVendedor.id !== usuario.id && usuario.rol !== "administrador") {
          return res.status(403).json({ message: "No autorizado para eliminar este auto" });
      }
      const fs = require("fs");
      const path = require("path");

      if (auto.imagenes && auto.imagenes.length > 0) {
        for (const img of auto.imagenes) {
          const filePath = path.join(__dirname, "../../uploads/autos", img.name);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          await img.remove();
        }
      }

      if (auto.documentos && auto.documentos.length > 0) {
        for (const doc of auto.documentos) {
          await doc.remove();
        }
      }
      await auto.remove();

      return res.status(200).json({ message: "Auto eliminado correctamente" });
    } catch (error) {
      console.error("Error al eliminar auto:", error);
      return res.status(500).json({ message: "Error al eliminar auto" });
    }
  }


  async getAutoById(req: Request, res: Response) {
    const autoId = Number(req.params.autoId);
    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["clienteVendedor", "imagenes", "documentos"],
      });

      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }

      return res.status(200).json(auto);
    } catch (error) {
      console.error("Error al obtener auto por ID:", error);
      return res.status(500).json({ message: "Error al obtener auto por ID" });
    }
  }


}
