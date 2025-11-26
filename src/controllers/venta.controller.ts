import { Request, Response } from "express";
import { Venta } from "../entities/venta";
import { User } from "../entities/user";

export class VentaController{

    async getMisCompras(req: Request, res: Response) {
        const reqUser = req.user as User;
        const userId = reqUser?.id;

        if (!userId) {
            return res.status(401).json({ message: "No autorizado" });
        }

        try {
            const compras = await Venta.find({
                where: { clienteComprador: { id: userId } },
                relations: ["auto", "auto.imagenes", "clienteVendedor"],
                order: { id: "DESC" }
            });

            return res.json(compras);
        } catch (error) {
            console.error("Error al obtener compras:", error);
            return res.status(500).json({ message: "Error al obtener compras" });
        }
    }


    async getMisVentas(req: Request, res: Response) {
        const reqUser = req.user as User;
        const userId = reqUser?.id;

        if (!userId) {
            return res.status(401).json({ message: "No autorizado" });
        }

        try {
            const ventas = await Venta.find({
                where: { clienteVendedor: { id: userId } },
                relations: ["auto", "auto.imagenes", "clienteComprador"],
                order: { id: "DESC" }
            });

            return res.json(ventas);
        } catch (error) {
            console.error("Error al obtener ventas:", error);
            return res.status(500).json({ message: "Error al obtener ventas" });
        }
    }

    async getTodasVentas(req: Request, res: Response) {
        const reqUser = req.user as User;

        if (reqUser.rol !== "administrador") {
            return res.status(403).json({ message: "No autorizado" });
        }

        try {
            const ventas = await Venta.find({
                relations: ["auto", "auto.imagenes", "clienteComprador", "clienteVendedor"],
                order: { id: "DESC" }
            });

            return res.json(ventas);
        } catch (error) {
            console.error("Error al obtener todas las ventas:", error);
            return res.status(500).json({ message: "Error al obtener todas las ventas" });
        }
    }


}