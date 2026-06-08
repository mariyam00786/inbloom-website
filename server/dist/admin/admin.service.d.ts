import { Model } from 'mongoose';
import { OrderDocument } from '../orders/schemas/order.schema';
import { ProductDocument } from '../products/schemas/product.schema';
import { UserDocument } from '../users/schemas/user.schema';
export declare class AdminService {
    private orderModel;
    private productModel;
    private userModel;
    constructor(orderModel: Model<OrderDocument>, productModel: Model<ProductDocument>, userModel: Model<UserDocument>);
    getStats(): Promise<{
        totalOrders: number;
        totalRevenue: number;
        totalProducts: number;
        totalUsers: number;
    }>;
}
