import { Entity, BaseEntity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Auto } from "./auto";

@Entity()
export class ImagenAuto extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string; // nombre interno (ej. uuid.jpg)

  @Column()
  name_original: string; // nombre original del archivo

  @ManyToOne(() => Auto, (auto) => auto.imagenes, { onDelete: "CASCADE" })
  auto: Auto;
}
