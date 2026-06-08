import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coupon, CouponDocument } from './schemas/coupon.schema';

@Injectable()
export class CouponsService {
  constructor(
    @InjectModel(Coupon.name) private couponModel: Model<CouponDocument>,
  ) {}

  async validateCoupon(code: string, subtotal: number): Promise<any> {
    const coupon = await this.couponModel.findOne({ code: code.toUpperCase() });

    if (!coupon) {
      throw new BadRequestException('Invalid coupon code');
    }

    const now = new Date();

    if (!coupon.isActive) {
      throw new BadRequestException('Coupon is no longer active');
    }

    if (coupon.validUntil < now) {
      throw new BadRequestException('Coupon has expired');
    }

    if (coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException('Coupon usage limit has been reached');
    }

    const discountAmount = Math.floor((subtotal * coupon.discountPercent) / 100);

    return {
      discountAmount,
      discountPercent: coupon.discountPercent,
    };
  }

  async incrementUsage(code: string): Promise<void> {
    await this.couponModel.updateOne(
      { code: code.toUpperCase() },
      { $inc: { usedCount: 1 } },
    );
  }
}
