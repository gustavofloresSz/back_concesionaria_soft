import { Request, Response } from "express";
import { Auto } from "../entities/auto";
import { ImagenAuto } from "../entities/imagenAuto";
import { User } from "../entities/user";


export class ImagenAutoController {
  async addImagen(req: Request, res: Response) {
    const autoId = Number(req.params.autoId);
    const archivos = req.files as Express.Multer.File[];
    const usuario= req.user as User;
    try {
      const auto = await Auto.findOne({ where: { id: autoId }, relations: ["clienteVendedor","imagenes"] });
      if (!auto) return res.status(404).json({ message: "Auto no encontrado" });

      if (auto.clienteVendedor.id !== usuario.id) {
        return res.status(403).json({ message: "No autorizado para subir imágenes a este auto" });
      }

      if (!archivos || archivos.length === 0) {
        return res.status(400).json({ message: "No se enviaron archivos" });
      }

      const imagenesNuevas = archivos.map(file => ImagenAuto.create({
        name: file.filename,
        name_original: file.originalname,
        auto
      }));

      await Promise.all(imagenesNuevas.map(img => img.save()));

      return res.status(201).json({ message: "Imágenes subidas correctamente", imagenes: imagenesNuevas });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Error al subir imágenes" });
    }
  }

  async getImagenes(req: Request, res: Response) {
    const autoId = Number(req.params.autoId);
    try {
      const auto = await Auto.findOne({
        where: { id: autoId },
        relations: ["imagenes"]
      });

      if (!auto) {
        return res.status(404).json({ message: "Auto no encontrado" });
      }

      const baseUrl = `${req.protocol}://${req.get("host")}/uploads/autos/`;
      const imagenesConUrl = auto.imagenes.map(img => ({
        id: img.id,
        name: img.name,
        name_original: img.name_original,
        url: `${baseUrl}${img.name}`
      }));

      return res.json(imagenesConUrl);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Error al obtener imágenes" });
    }
  }

  async deleteImagen(req: Request, res: Response) {
    const usuario = req.user as User;
    const imagenId = Number(req.params.imagenId);

    try {
      const imagen = await ImagenAuto.findOne({
        where: { id: imagenId },
        relations: ["auto", "auto.clienteVendedor"],
      });

      if (!imagen) {
        return res.status(404).json({ message: "Imagen no encontrada" });
      }

      if (imagen.auto.clienteVendedor.id !== usuario.id) {
        return res.status(403).json({ message: "No autorizado para eliminar esta imagen" });
      }

      await imagen.remove();

      // Opcional: eliminar el archivo físico del servidor
      const fs = require("fs");
      const path = require("path");
      const filePath = path.join(__dirname, "../../uploads/autos", imagen.name);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      return res.status(200).json({ message: "Imagen eliminada correctamente" });
    } catch (error) {
      console.error("Error al eliminar imagen:", error);
      return res.status(500).json({ message: "Error al eliminar imagen" });
    }
  }


}
