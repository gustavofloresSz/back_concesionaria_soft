import { Entity, BaseEntity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { ImagenAuto } from "./imagenAuto";
import { Documento } from "./documento";
import { User } from "./user";

@Entity()
export class Auto extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  marca: string;

  @Column()
  modelo: string;

  @Column()
  anio: number;

  @Column({ nullable: true })
  color: string;

  @Column({ nullable: true })
  kilometraje: number;

  @Column("decimal", { precision: 12, scale: 2 })
  precio: number;

  @Column({ default: "Publicado" })
  estado: string; // Publicado, Reservado, Vendido

  @Column({ unique: true })
  ruat: string;

  @Column({ unique: true })
  placa: string;

  @Column({ nullable: true })
  descripcion: string;

  @CreateDateColumn()
  fecha_publicacion: Date;

  @ManyToOne(() => User, (user) => user.autos, { onDelete: "RESTRICT", eager: true })
  clienteVendedor: User;

  @OneToMany(() => ImagenAuto, (imagen) => imagen.auto, { cascade: true })
  imagenes: ImagenAuto[];

  @OneToMany(() => Documento, (documento) => documento.auto, { cascade: true })
  documentos: Documento[];
}