import { Entity, BaseEntity, PrimaryGeneratedColumn, CreateDateColumn, Column, ManyToOne } from "typeorm";
import { Auto } from "./auto";
import { User } from "./user";

@Entity()
export class SolicitudCompra extends BaseEntity {

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  fecha_solicitud: Date;

  @Column("decimal", { precision: 12, scale: 2 })
  precio_ofrecido: number;

  @Column()
  metodo_pago: string;

  @Column({ default: "Pendiente" })
  estado: string;

  @ManyToOne(() => Auto, { eager: true })
  auto: Auto;

  @ManyToOne(() => User, { eager: true })
  comprador: User;

  @ManyToOne(() => User, { eager: true })
  vendedor: User;
}
