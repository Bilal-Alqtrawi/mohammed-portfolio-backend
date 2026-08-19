import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, default: 'Mohammed' })
  firstName!: string;

  @Prop({ required: true, default: 'Alhajjar' })
  lastName!: string;

  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true })
  password!: string; // كلمة المرور المشفرة للأدمن

  @Prop({ default: 'admin' })
  role!: string; // الصلاحية

  @Prop()
  phone?: string;

  @Prop()
  bio?: string;

  @Prop()
  avatar?: string;

  @Prop({
    type: {
      x: { type: String, default: '' },
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      telegram: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
    },
    default: {},
  })
  socialLinks!: {
    x: string;
    facebook: string;
    instagram: string;
    linkedin: string;
    telegram: string;
    whatsapp: string;
  };

  @Prop({
    type: {
      cityState: { type: String, default: '' },
      country: { type: String, default: '' },
      taxId: { type: String, default: '' },
      postalCode: { type: String, default: '' },
    },
    default: {},
  })
  address!: {
    cityState: string;
    country: string;
    taxId: string;
    postalCode: string;
  };
}

export const UserSchema = SchemaFactory.createForClass(User);
