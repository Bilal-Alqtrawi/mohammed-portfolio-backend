import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VisitorDocument = Visitor & Document;

@Schema({ timestamps: true })
export class Visitor {
  @Prop({ required: true })
  ip!: string;

  @Prop()
  userAgent?: string;

  @Prop()
  pageVisited?: string;

  @Prop()
  country?: string;

  @Prop()
  name?: string;

  @Prop()
  email?: string;

  @Prop()
  message?: string;
}

export const VisitorSchema = SchemaFactory.createForClass(Visitor);
