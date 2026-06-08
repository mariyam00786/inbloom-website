import { Model } from 'mongoose';
import { CartItemDocument } from './schemas/cart-item.schema';
export declare class CartService {
    private cartItemModel;
    constructor(cartItemModel: Model<CartItemDocument>);
    findAll(userId: string): Promise<CartItemDocument[]>;
    addOrUpdate(userId: string, productId: string, quantity: number): Promise<CartItemDocument>;
    updateQuantity(userId: string, itemId: string, quantity: number): Promise<CartItemDocument>;
    removeItem(userId: string, itemId: string): Promise<{
        deleted: boolean;
    }>;
    clearCart(userId: string): Promise<{
        deleted: boolean;
        count: number;
    }>;
}
