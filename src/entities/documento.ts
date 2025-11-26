import { Entity, BaseEntity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Auto } from "./auto";

@Entity()
export class Documento extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tipo_documento: string;

  @Column()
  numero_doc: string;

  @Column({ type: "date", nullable: true })
  fecha_emision: Date | null;

  @Column({ type: "date", nullable: true })
  fecha_vencimiento: Date | null;

  @ManyToOne(() => Auto, (auto) => auto.documentos, { onDelete: "CASCADE" })
  auto: Auto;
}
