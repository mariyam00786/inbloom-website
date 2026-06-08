import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getStats(): Promise<{
    totalOrders: number;
    totalRevenue: number;
    totalProducts: number;
    totalUsers: number;
  }> {
    const [totalOrders, revenueResult, totalProducts, totalUsers] =
      await Promise.all([
        this.orderModel.countDocuments(),
        this.orderModel.aggregate([
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
        this.productModel.countDocuments({ isDeleted: false }),
        this.userModel.countDocuments({ role: 'user' }),
      ]);

    const totalRevenue = revenueResult[0]?.total ?? 0;

    return { totalOrders, totalRevenue, totalProducts, totalUsers };
  }
}
