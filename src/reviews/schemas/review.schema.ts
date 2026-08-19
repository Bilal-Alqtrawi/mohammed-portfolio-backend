import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Service } from '../../services/schemas/service.schema';

export type ReviewDocument = Review & Document;

@Schema({ timestamps: true })
export class Review {
  @Prop({ type: Types.ObjectId, ref: Service.name, required: true })
  service!: Types.ObjectId;

  @Prop({ trim: true, default: 'زائر', required: false })
  name!: string;

  @Prop({ required: true, min: 1, max: 5, default: 5 })
  rating!: number;

  @Prop({ default: true })
  isApproved!: boolean;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
