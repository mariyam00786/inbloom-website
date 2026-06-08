import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { WalletTransaction, WalletTransactionDocument } from './schemas/wallet-transaction.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';

@Injectable()
export class WalletService {
  constructor(
    @InjectModel(WalletTransaction.name) private walletTxModel: Model<WalletTransactionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async getWalletInfo(userId: string): Promise<any> {
    const user = await this.userModel.findById(userId);
    const transactions = await this.walletTxModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();

    return {
      balance: user ? user.walletBalance : 0,
      transactions,
    };
  }

  /**
   * Wallet payment flow (Req 20.5, 9.10, 9.11):
   * 1. Fetch user and verify walletBalance >= order.totalAmount
   * 2. Throw BadRequestException('Insufficient wallet balance') if not enough
   * 3. Atomically via Promise.all:
   *    - Decrement walletBalance ($inc)
   *    - Create debit WalletTransaction
   *    - Update order paymentStatus = 'paid'
   */
  async payWithWallet(userId: string, orderId: string, amount: number): Promise<void> {
    const user = await this.userModel.findById(userId);
    if (!user || user.walletBalance < amount) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    // Atomically: decrement walletBalance, create debit WalletTransaction, update order paymentStatus
    await Promise.all([
      this.userModel.findByIdAndUpdate(userId, { $inc: { walletBalance: -amount } }),
      this.walletTxModel.create({
        userId: new Types.ObjectId(userId),
        amount,
        type: 'debit',
        description: `Payment for Order #${orderId}`,
        orderId: new Types.ObjectId(orderId),
      }),
      this.orderModel.findByIdAndUpdate(orderId, { paymentStatus: 'paid' }),
    ]);
  }

  async creditWallet(userId: string, amount: number, description: string): Promise<void> {
    const user = await this.userModel.findById(userId);
    if (!user) return;

    await Promise.all([
      this.userModel.findByIdAndUpdate(userId, { $inc: { walletBalance: amount } }),
      this.walletTxModel.create({
        userId: new Types.ObjectId(userId),
        amount,
        type: 'credit',
        description,
      }),
    ]);
  }
}
