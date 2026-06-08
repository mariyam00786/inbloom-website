import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CartItem, CartItemDocument } from './schemas/cart-item.schema';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(CartItem.name) private cartItemModel: Model<CartItemDocument>,
  ) {}

  async findAll(userId: string): Promise<CartItemDocument[]> {
    return this.cartItemModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate({
        path: 'productId',
        select: 'name slug price images stock',
      })
      .exec();
  }

  async addOrUpdate(userId: string, productId: string, quantity: number): Promise<CartItemDocument> {
    return this.cartItemModel
      .findOneAndUpdate(
        {
          userId: new Types.ObjectId(userId),
          productId: new Types.ObjectId(productId),
        },
        { $set: { quantity } },
        { upsert: true, new: true },
      )
      .populate({
        path: 'productId',
        select: 'name slug price images stock',
      })
      .exec();
  }

  async updateQuantity(userId: string, itemId: string, quantity: number): Promise<CartItemDocument> {
    const item = await this.cartItemModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(itemId), userId: new Types.ObjectId(userId) },
        { $set: { quantity } },
        { new: true },
      )
      .populate({
        path: 'productId',
        select: 'name slug price images stock',
      })
      .exec();

    if (!item) {
      throw new NotFoundException('Cart item not found');
    }

    return item;
  }

  async removeItem(userId: string, itemId: string): Promise<{ deleted: boolean }> {
    const result = await this.cartItemModel
      .deleteOne({ _id: new Types.ObjectId(itemId), userId: new Types.ObjectId(userId) })
      .exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Cart item not found');
    }

    return { deleted: true };
  }

  async clearCart(userId: string): Promise<{ deleted: boolean; count: number }> {
    const result = await this.cartItemModel
      .deleteMany({ userId: new Types.ObjectId(userId) })
      .exec();

    return { deleted: true, count: result.deletedCount };
  }
}
