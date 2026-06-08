import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Product' })
  productId: Types.ObjectId;

  @Prop({ type: String })
  name: string;

  @Prop({ type: String })
  image: string;

  @Prop({ type: Number })
  quantity: number;

  @Prop({ type: Number })
  price: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: [OrderItemSchema], required: true, default: [] })
  items: OrderItem[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ default: 0 })
  discount: number;

  @Prop({ default: 0 })
  deliveryCharge: number;

  @Prop({ required: true })
  totalAmount: number;

  @Prop({
    type: {
      fullName: { type: String },
      phone: { type: String },
      street: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: String },
    },
    required: true,
    _id: false,
  })
  deliveryAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
  };

  @Prop({ required: true, enum: ['stripe', 'razorpay', 'cod', 'wallet'] })
  paymentMethod: string;

  @Prop({ enum: ['pending', 'paid', 'failed'], default: 'pending' })
  paymentStatus: string;

  @Prop({ enum: ['Pending', 'Processing', 'Shipped', 'Delivered'], default: 'Pending' })
  orderStatus: string;

  @Prop()
  couponCode?: string;

  @Prop()
  paymentId?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
