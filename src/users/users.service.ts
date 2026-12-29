import 'multer';
import { Injectable, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async getPublicProfile() {
    const profile = await this.userModel
      .findOne()
      .select('-password -__v')
      .lean();

    if (!profile) {
      throw new BadRequestException('User profile not found');
    }

    return profile;
  }

  async onModuleInit() {
    const adminCount = await this.userModel.countDocuments();
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash('AdminPassword123!', 10);
      await this.userModel.create({
        firstName: 'Mohammed',
        lastName: 'Al-hajjar',
        email: 'admin@portfolio.com',
        password: hashedPassword,
        role: 'admin',
        phone: '+970 59-414-9540',
        bio: 'Team Manager',
        socialLinks: {
          x: '',
          facebook: '',
          instagram: '',
          linkedin: '',
          telegram: '',
          whatsapp: '',
        },
        address: {
          cityState: 'Gaza, Palestine',
          country: 'Palestine',
          taxId: 'A54568384',
          postalCode: 'PS 2489',
        },
      });
    }
  }

  async getProfile(): Promise<Omit<User, 'password'>> {
    const user = await this.userModel
      .findOne()
      .select('-password -__v')
      .lean()
      .exec();

    if (!user) {
      throw new BadRequestException('User profile not found');
    }
    return user as Omit<User, 'password'>;
  }

  async updateProfile(
    updateProfileDto: UpdateProfileDto,
    file?: Express.Multer.File,
  ): Promise<Omit<User, 'password'>> {
    try {
      const updateData: Record<string, unknown> = { ...updateProfileDto };

      if (file?.path) {
        updateData.avatar = file.path;
      }

      let user = await this.userModel.findOne().exec();
      if (!user) {
        user = new this.userModel(updateData);
      } else {
        user.set(updateData);
      }

      const updatedUser = await user.save();
      const result = updatedUser.toObject({
        getters: true,
        virtuals: false,
      });

      // إزالة كلمة المرور و __v يدويًا قبل إرجاع الاستجابة
      delete (result as Record<string, any>).password;
      delete (result as Record<string, any>).__v;

      return result as Omit<User, 'password'>;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'فشل في تحديث البروفايل';
      throw new BadRequestException(errorMessage);
    }
  }
}
