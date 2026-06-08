import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CloudinaryService } from '../common/cloudinary.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private cloudinaryService: CloudinaryService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId);
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      walletBalance: user.walletBalance,
    };
  }

  async updateProfile(userId: string, updateData: { name?: string; phone?: string }) {
    const { name, phone } = updateData;
    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { $set: { name, phone } },
      { new: true },
    );
    return {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      avatar: updatedUser.avatar,
      role: updatedUser.role,
      walletBalance: updatedUser.walletBalance,
    };
  }

  async updateAvatar(userId: string, file: Express.Multer.File) {
    const avatarUrl = await this.cloudinaryService.uploadImage(file);
    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { $set: { avatar: avatarUrl } },
      { new: true },
    );
    return {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      avatar: updatedUser.avatar,
      role: updatedUser.role,
      walletBalance: updatedUser.walletBalance,
    };
  }
}
