import { Entity, BaseEntity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { Auto } from "./auto";
import { User } from "./user";


@Entity()
export class Reserva extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Auto, { onDelete: "CASCADE", eager: true })
  auto: Auto;

  @ManyToOne(() => User, (user) => user.reservas, { onDelete: "CASCADE", eager: true })
  cliente: User;

  @CreateDateColumn()
  fecha_reserva: Date;

  @Column({ type: "timestamp", nullable: true })
  fecha_expiracion: Date;

  @Column({ default: "Activa" })
  estado: string;
}
