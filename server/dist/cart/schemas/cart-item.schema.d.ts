import { Document, Types } from 'mongoose';
export type CartItemDocument = CartItem & Document;
export declare class CartItem {
    userId?: Types.ObjectId;
    sessionId?: string;
    productId: Types.ObjectId;
    quantity: number;
}
export declare const CartItemSchema: import("mongoose").Schema<CartItem, import("mongoose").Model<CartItem, any, any, any, Document<unknown, any, CartItem, any, {}> & CartItem & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CartItem, Document<unknown, {}, import("mongoose").FlatRecord<CartItem>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<CartItem> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
