import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    createOrder(user: any, orderDto: CreateOrderDto): Promise<import("./schemas/order.schema").Order>;
    getOrders(user: any): Promise<import("./schemas/order.schema").Order[]>;
    getOrderById(user: any, id: string): Promise<import("./schemas/order.schema").Order>;
    updateOrderStatus(id: string, orderStatus: string): Promise<import("./schemas/order.schema").Order>;
}
