import { DataSource } from "typeorm";
import { User } from "./entities/user";
import { Auto } from "./entities/auto";
import { Documento } from "./entities/documento";
import { Venta } from "./entities/venta";
import { Reserva } from "./entities/reserva";
import { ImagenAuto } from "./entities/imagenAuto";
import { SolicitudCompra } from "./entities/solicitudCompra";

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    entities:[
        User,
        Auto,
        Documento,
        Venta,
        Reserva,
        ImagenAuto,
        SolicitudCompra
    ]
 })


    // type: 'postgres',
    // host: "localhost",
    // port: 5432,
    // username: "postgres",
    // password: "1234root",
    // database: "concesionario",
    // synchronize: true,
    // entities:[
    //     User,
    //     Auto,
    //     Documento,
    //     Venta,
    //     Reserva,
    //     ImagenAuto,
    //     SolicitudCompra
    // ]