import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async findByProduct(productId: string): Promise<Review[]> {
    return this.reviewModel
      .find({ productId: new Types.ObjectId(productId) })
      .populate('userId', 'name avatar')
      .exec();
  }

  async createReview(userId: string, createReviewDto: CreateReviewDto): Promise<Review> {
    const { productId, rating, comment } = createReviewDto;

    // Check compound unique restriction: user already reviewed this product
    const existing = await this.reviewModel.findOne({
      userId: new Types.ObjectId(userId),
      productId: new Types.ObjectId(productId),
    });
    if (existing) {
      throw new BadRequestException('You have already reviewed this product');
    }

    // Check if user has a delivered order with this product (Verified Purchase check)
    const userOrders = await this.orderModel.find({
      userId: new Types.ObjectId(userId),
      orderStatus: 'Delivered',
      'items.productId': new Types.ObjectId(productId),
    });

    const isVerifiedPurchase = userOrders.length > 0;

    // Reject review if user hasn't bought this item at all
    if (!isVerifiedPurchase) {
      throw new ForbiddenException('You must purchase this product before writing a review');
    }

    const review = new this.reviewModel({
      userId: new Types.ObjectId(userId),
      productId: new Types.ObjectId(productId),
      rating: +rating,
      comment,
      isVerifiedPurchase,
    });

    const savedReview = await review.save();

    // Recalculate Product avgRating & reviewCount
    const allReviews = await this.reviewModel.find({ productId: new Types.ObjectId(productId) });
    const count = allReviews.length;
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / count;

    await this.productModel.findByIdAndUpdate(productId, {
      $set: { avgRating: Math.round(avg * 10) / 10, reviewCount: count },
    });

    return savedReview;
  }
}
