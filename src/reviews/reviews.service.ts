import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Service, ServiceDocument } from '../services/schemas/service\.schema';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name)
    private readonly reviewModel: Model<ReviewDocument>,
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,
  ) {}

  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    const serviceId = new Types.ObjectId(createReviewDto.service);

    // التأكد من أن الخدمة موجودة
    const serviceExists = await this.serviceModel.findById(serviceId);
    if (!serviceExists) {
      throw new NotFoundException(
        `Service with ID ${createReviewDto.service} not found`,
      );
    }

    // إنشاء التقييم وحفظه
    const review = new this.reviewModel({
      ...createReviewDto,
      service: serviceId,
    });
    const savedReview = await review.save();

    // حساب متوسط التقييمات الجديد لهذه الخدمة وتحديثها تلقائياً
    await this.updateServiceAverageRating(serviceId);

    return savedReview;
  }

  async findAll(): Promise<Review[]> {
    return this.reviewModel
      .find()
      .sort({ createdAt: -1 })
      .populate('service', 'title')
      .exec();
  }

  async findByService(serviceId: string): Promise<Review[]> {
    return this.reviewModel
      .find({ service: new Types.ObjectId(serviceId), isApproved: true })
      .exec();
  }

  async update(id: string, updateReviewDto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviewModel.findById(id);
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    if (updateReviewDto.service) {
      updateReviewDto.service = new Types.ObjectId(
        updateReviewDto.service,
      ) as unknown as string;
    }

    Object.assign(review, updateReviewDto);
    const updatedReview = await review.save();

    await this.updateServiceAverageRating(review.service as Types.ObjectId);

    return updatedReview;
  }

  async remove(id: string): Promise<{ message: string }> {
    const review = await this.reviewModel.findById(id);
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    const serviceId = review.service as Types.ObjectId;
    await this.reviewModel.findByIdAndDelete(id);
    await this.updateServiceAverageRating(serviceId);

    return { message: 'Review deleted successfully' };
  }

  private async updateServiceAverageRating(
    serviceId: Types.ObjectId,
  ): Promise<void> {
    const reviews = await this.reviewModel.find({ service: serviceId });

    if (reviews.length === 0) {
      await this.serviceModel.findByIdAndUpdate(serviceId, { rating: 5 });
      return;
    }

    const totalRating = reviews.reduce(
      (acc, curr) => acc + (curr.rating || 0),
      0,
    );
    const avgRating = Number((totalRating / reviews.length).toFixed(1));

    await this.serviceModel.findByIdAndUpdate(serviceId, { rating: avgRating });
  }
}
