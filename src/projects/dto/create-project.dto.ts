import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { ProjectCategory } from '../schemas/project.schema';

export class CreateProjectDto {
  @IsNotEmpty({ message: 'عنوان المشروع مطلوب' })
  @IsString({ message: 'عنوان المشروع يجب أن يكون نصاً' })
  title!: string;

  @IsNotEmpty({ message: 'وصف المشروع المُختصر مطلوب' })
  @MaxLength(150, { message: 'الوصف المختصر يجب ألا يتجاوز 150 حرفاً' })
  @IsString({ message: 'وصف المشروع يجب أن يكون نصاً' })
  shortDescription!: string;

  @IsNotEmpty({ message: 'وصف المشروع التفصيلي مطلوب' })
  @IsString({ message: 'وصف المشروع يجب أن يكون نصاً' })
  fullDescription!: string;

  @IsNotEmpty({ message: 'التصنيف مطلوب' })
  @IsEnum(ProjectCategory, { message: 'التصنيف غير صالح' })
  category!: ProjectCategory;

  // Optional field
  @IsOptional()
  @IsUrl({}, { message: 'رابط المشروع يجب أن يكون رابطاً صحبحاً (URL)' })
  @IsString({ message: 'رابط المشروع يجب أن يكون نصاً' })
  link?: string;

  @IsOptional()
  @IsString({ message: 'الصورة يجب أن تكون رابطاً نصياً' })
  image?: string;

  @IsOptional()
  @IsString()
  galleryOrder?: string;

  @IsOptional()
  tags?: string | string[];

  // For toggle active
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;

    return value as any; // eslint-disable-line
  })
  @IsBoolean({ message: 'حالة المشروع يجب أن تكون boolean' })
  isActive?: boolean;
}
