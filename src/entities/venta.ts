import { Entity, BaseEntity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { Auto } from "./auto";
import { User } from "./user";


@Entity()
export class Venta extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ name: "fecha_venta" })
  fechaVenta: Date;

  @Column("decimal", { precision: 12, scale: 2 })
  precio_final: number;

  @Column()
  metodo_pago: string;

  @ManyToOne(() => Auto, { onDelete: "RESTRICT", eager: true })
  auto: Auto;

  @ManyToOne(() => User, (user) => user.compras, { onDelete: "RESTRICT", eager: true })
  clienteComprador: User;

  @ManyToOne(() => User, (user) => user.ventas, { onDelete: "RESTRICT", eager: true })
  clienteVendedor: User;
  
}
