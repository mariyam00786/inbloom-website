import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Wishlist, WishlistDocument } from './schemas/wishlist.schema';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private wishlistModel: Model<WishlistDocument>,
  ) {}

  async getWishlist(userId: string): Promise<Wishlist[]> {
    return this.wishlistModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate({
        path: 'productId',
        select: 'name slug price images stock avgRating',
      })
      .exec();
  }

  async toggleWishlist(userId: string, productId: string): Promise<{ wishlisted: boolean }> {
    const query = {
      userId: new Types.ObjectId(userId),
      productId: new Types.ObjectId(productId),
    };

    const entry = await this.wishlistModel.findOne(query);

    if (entry) {
      await this.wishlistModel.deleteOne(query).exec();
      return { wishlisted: false };
    } else {
      const newEntry = new this.wishlistModel(query);
      await newEntry.save();
      return { wishlisted: true };
    }
  }
}
