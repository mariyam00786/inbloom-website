import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WishlistDocument = Wishlist & Document;

@Schema({ timestamps: true })
export class Wishlist {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;
}

export const WishlistSchema = SchemaFactory.createForClass(Wishlist);
// Apply compound unique index to prevent duplicate user-product pairs
WishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });
