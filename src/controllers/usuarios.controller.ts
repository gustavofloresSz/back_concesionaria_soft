import { Request, Response } from "express";
import bcrypt from 'bcrypt';
import { User } from "../entities/user";

export class UserController {
    async getUsers(req: Request, res: Response) {
        const { rol } = req.query;
        try {
            let users;
            if (rol) {
                users = await User.find({ where: { rol: String(rol) } });
            } else {
                users = await User.find();
            }
            return res.json(users);
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
            return res.status(500).json({ message: "Error al obtener usuarios" });
        }
    }


    async addUsers(req: Request, res: Response) {
        try {
            const { ci, nombre, usuario, telefono, password, rol: rolSolicitado } = req.body;

            let rol = "cliente";
            const currentUser = req.user as User;

            // Solo un administrador autenticado puede asignar roles personalizados
            if (currentUser?.rol === "administrador" && rolSolicitado) {
            rol = rolSolicitado;
            }

            const user = User.create({ ci, nombre, usuario, telefono, password, rol });
            await user.save();

            return res.status(201).json({
            message: "Usuario creado exitosamente",
            usuario: { id: user.id, nombre: user.nombre, rol: user.rol }
            });

        } catch (error) {
            console.error("Error al crear usuario:", error);
            return res.status(500).json({ message: "Error al crear usuario" });
        }
    }


    async updateUser(req:Request, res:Response){
        const {id} = req.params;
        const {ci, nombre, usuario, telefono, password}=req.body;
        const user = await User.findOneBy({id:Number(id)})
        if (!user){
            return res.status(404).json({message:"Usuario no encontrado"})
        }

        if (ci !== undefined) user.ci = ci;
        if (nombre !== undefined) user.nombre = nombre;
        if (usuario !== undefined) user.usuario = usuario;
        if (telefono !== undefined) user.telefono = telefono;
        if (password !== undefined) {
            user.password = await bcrypt.hash(password, 10);
        }
        await user.save();
        return res.json({ message: "Usuario actualizado correctamente" });
    }

    async deleteUser(req:Request, res:Response){
        const {id} =req.params;
        const user = await User.findOneBy({id:Number(id)});
        if (!user){
            return res.status(400).json({message:"Usuario no enecontrado"})
        }
        await user.remove();
        return res.status(200).json({message:"Usuario eliminado correctamente"});
    }

    async getUsuarioActual(req: Request, res: Response) {
        const reqUser= req.user as User;
        const userId = reqUser?.id;
        if (!userId) {
            return res.status(401).json({ message: "No autorizado" });
        }
        const user = await User.findOne({
            where: { id: userId },
            select: ["id", "rol", "nombre"]
        });
        if (!user) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }
        return res.status(200).json(user);
    }
}