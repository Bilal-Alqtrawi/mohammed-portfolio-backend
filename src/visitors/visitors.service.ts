import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateVisitorDto } from './dto/create-visitor.dto';
import { Visitor, VisitorDocument } from './schemas/visitor.schema';

@Injectable()
export class VisitorsService {
  constructor(
    @InjectModel(Visitor.name)
    private readonly visitorModel: Model<VisitorDocument>,
  ) {}

  async create(createVisitorDto: CreateVisitorDto): Promise<Visitor> {
    const created = new this.visitorModel(createVisitorDto);
    return created.save();
  }

  async findAll(): Promise<Visitor[]> {
    return this.visitorModel.find().sort({ createdAt: -1 }).exec();
  }

  // دالة مخصصة لتجهيز البيانات لـ ApexCharts
  async getAnalyticsForChart(days = 7) {
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    const stats = await this.visitorModel.aggregate([
      { $match: { createdAt: { $gte: dateLimit } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // تحويل البيانات لتناسب ApexCharts (Series & Categories)
    const categories = stats.map((item) => item._id);
    const seriesData = stats.map((item) => item.count);

    return {
      categories, // الأيام على محور X
      series: [
        {
          name: 'الزيارات اليومية',
          data: seriesData, // الأعداد على محور Y
        },
      ],
    };
  }

  async remove(id: string): Promise<{ message: string }> {
    const res = await this.visitorModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException('Visitor record not found');
    return { message: 'Deleted successfully' };
  }
}
