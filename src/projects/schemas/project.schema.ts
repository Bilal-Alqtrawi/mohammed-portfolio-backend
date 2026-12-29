import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProjectDocument = Project & Document;

export enum ProjectCategory {
  SALLA = 'salla',
  ZID = 'zid',
  MARKETING = 'marketing',
  WEB = 'web',
}

@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true, trim: true, maxLength: 150 })
  shortDescription!: string;

  @Prop({ required: true, trim: true })
  fullDescription!: string;

  @Prop({ required: true })
  image!: string;

  @Prop({ type: [String], default: [] })
  gallery!: string[];

  @Prop({ required: true, enum: ProjectCategory, type: String })
  category!: ProjectCategory;

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop()
  link?: string;

  @Prop({ default: true })
  isActive!: boolean;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
