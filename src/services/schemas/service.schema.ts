import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ServiceDocument = Service & Document;

@Schema({ timestamps: true })
export class Service {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true })
  desc!: string;

  @Prop({ required: true })
  fullDesc!: string;

  @Prop({
    required: true,
    enum: ['Store', 'Globe', 'Megaphone', 'Palette', 'TabletSmartphone'],
  })
  icon!: string;

  @Prop({ type: [String], default: [] })
  features!: string[];

  @Prop({ default: 5, min: 1, max: 5 })
  rating!: number;

  @Prop({ default: true })
  isActive!: boolean;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);
