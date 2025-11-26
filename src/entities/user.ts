import { Entity, Column, PrimaryGeneratedColumn, BaseEntity, BeforeInsert, OneToMany } from "typeorm";
import bcrypt from 'bcrypt';
import { Auto } from "./auto";
import { Reserva } from "./reserva";
import { Venta } from "./venta";

@Entity()
export class User extends BaseEntity {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    ci: string

    @Column()
    nombre: string

    @Column()
    usuario: string

    @Column()
    telefono: number

    @Column()
    password: string

    @Column()
    rol:string;

    @BeforeInsert()
    async hashPassword() {
        this.password = await bcrypt.hash(this.password, 10);
    }

    @OneToMany(() => Auto, (auto) => auto.clienteVendedor)
    autos: Auto[];

    @OneToMany(() => Venta, (venta) => venta.clienteComprador)
    compras: Venta[];

    @OneToMany(() => Venta, (venta) => venta.clienteVendedor)
    ventas: Venta[];

    @OneToMany(() => Reserva, (reserva) => reserva.cliente)
    reservas: Reserva[];

}