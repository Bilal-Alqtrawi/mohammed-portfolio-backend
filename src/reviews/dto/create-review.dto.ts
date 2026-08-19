import {
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateReviewDto {
  @IsMongoId()
  @IsNotEmpty()
  service!: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsBoolean()
  @IsOptional()
  isApproved?: boolean;
}
