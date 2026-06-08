import { Model } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { ProductsService } from '../products/products.service';
import { ProductDocument } from '../products/schemas/product.schema';
import { CouponsService } from '../coupons/coupons.service';
import { EmailService } from '../common/email.service';
export declare class OrdersService {
    private orderModel;
    private productModel;
    private productsService;
    private couponsService;
    private emailService;
    constructor(orderModel: Model<OrderDocument>, productModel: Model<ProductDocument>, productsService: ProductsService, couponsService: CouponsService, emailService: EmailService);
    create(userId: string, orderDto: any, userDetails: any): Promise<Order>;
    findAll(userId: string): Promise<Order[]>;
    findOne(userId: string, userRole: string, id: string): Promise<Order>;
    updateStatus(id: string, orderStatus: string): Promise<Order>;
}
