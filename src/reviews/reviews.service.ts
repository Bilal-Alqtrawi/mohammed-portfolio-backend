import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { Service, ServiceDocument } from '../services/schemas/service.schema';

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
    return this.reviewModel.find().populate('service').exec();
  }

  async findByService(serviceId: string): Promise<Review[]> {
    return this.reviewModel
      .find({ service: new Types.ObjectId(serviceId), isApproved: true })
      .exec();
  }

  private async updateServiceAverageRating(
    serviceId: Types.ObjectId,
  ): Promise<void> {
    const reviews = await this.reviewModel.find({ service: serviceId });

    if (reviews.length === 0) return;

    const totalRating = reviews.reduce(
      (acc, curr) => acc + (curr.rating || 0),
      0,
    );
    const avgRating = Number((totalRating / reviews.length).toFixed(1));

    await this.serviceModel.findByIdAndUpdate(serviceId, { rating: avgRating });
  }
}
