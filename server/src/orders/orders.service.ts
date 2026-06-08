import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { ProductsService } from '../products/products.service';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { CouponsService } from '../coupons/coupons.service';
import { EmailService } from '../common/email.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private productsService: ProductsService,
    private couponsService: CouponsService,
    private emailService: EmailService,
  ) {}

  async create(userId: string, orderDto: any, userDetails: any): Promise<Order> {
    const { items, deliveryAddress, paymentMethod, couponCode } = orderDto;

    // 1. Validate stock availability & get fresh prices
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await this.productModel.findById(item.productId);
      if (!product || product.isDeleted) {
        throw new NotFoundException(`Product ${item.name} not found`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(`Product ${product.name} is out of stock`);
      }
      
      validatedItems.push({
        productId: product._id,
        name: product.name,
        image: product.images[0] || '',
        quantity: item.quantity,
        price: product.price,
      });

      subtotal += product.price * item.quantity;
    }

    // 2. Decrement stock levels
    for (const item of validatedItems) {
      await this.productModel.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // 3. Process discount coupon code
    let discount = 0;
    if (couponCode) {
      try {
        const val = await this.couponsService.validateCoupon(couponCode, subtotal);
        discount = val.discountAmount;
        await this.couponsService.incrementUsage(couponCode);
      } catch (err) {
        // Fallback: order keeps processing, coupon is not applied
      }
    }

    // 4. Compute delivery charge (free if subtotal >= ₹999, else ₹99)
    const deliveryCharge = subtotal >= 999 ? 0 : 99;
    const totalAmount = subtotal - discount + deliveryCharge;

    const order = new this.orderModel({
      userId: new Types.ObjectId(userId),
      items: validatedItems,
      subtotal,
      discount,
      deliveryCharge,
      totalAmount,
      deliveryAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      orderStatus: 'Pending',
      couponCode,
    });

    const savedOrder = await order.save();

    // 5. Send order confirmation email asynchronously
    try {
      await this.emailService.sendOrderConfirmation(userDetails.email, savedOrder, userDetails);
    } catch (e) {
      // Don't crash checkout if email sender fails
    }

    return savedOrder;
  }

  async findAll(userId: string): Promise<Order[]> {
    return this.orderModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(userId: string, userRole: string, id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Check ownership unless admin
    if (userRole !== 'admin' && !order.userId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException('Access denied: this order does not belong to you');
    }

    return order;
  }

  async updateStatus(id: string, orderStatus: string): Promise<Order> {
    const order = await this.orderModel.findById(id).populate('userId');
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const current = order.orderStatus;
    const allowedTransitions: any = {
      Pending: ['Processing'],
      Processing: ['Shipped'],
      Shipped: ['Delivered'],
      Delivered: [],
    };

    if (!allowedTransitions[current] || !allowedTransitions[current].includes(orderStatus)) {
      throw new BadRequestException(`Invalid order status transition from ${current} to ${orderStatus}`);
    }

    order.orderStatus = orderStatus;
    const updatedOrder = await order.save();

    // Trigger Nodemailer status update email
    if (orderStatus === 'Shipped') {
      try {
        const user: any = order.userId;
        if (user && user.email) {
          await this.emailService.sendOrderShipped(user.email, updatedOrder);
        }
      } catch (err) {}
    }

    return updatedOrder;
  }
}
