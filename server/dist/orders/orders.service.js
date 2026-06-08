"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("./schemas/order.schema");
const products_service_1 = require("../products/products.service");
const product_schema_1 = require("../products/schemas/product.schema");
const coupons_service_1 = require("../coupons/coupons.service");
const email_service_1 = require("../common/email.service");
let OrdersService = class OrdersService {
    constructor(orderModel, productModel, productsService, couponsService, emailService) {
        this.orderModel = orderModel;
        this.productModel = productModel;
        this.productsService = productsService;
        this.couponsService = couponsService;
        this.emailService = emailService;
    }
    async create(userId, orderDto, userDetails) {
        const { items, deliveryAddress, paymentMethod, couponCode } = orderDto;
        const validatedItems = [];
        let subtotal = 0;
        for (const item of items) {
            const product = await this.productModel.findById(item.productId);
            if (!product || product.isDeleted) {
                throw new common_1.NotFoundException(`Product ${item.name} not found`);
            }
            if (product.stock < item.quantity) {
                throw new common_1.BadRequestException(`Product ${product.name} is out of stock`);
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
        for (const item of validatedItems) {
            await this.productModel.findByIdAndUpdate(item.productId, {
                $inc: { stock: -item.quantity },
            });
        }
        let discount = 0;
        if (couponCode) {
            try {
                const val = await this.couponsService.validateCoupon(couponCode, subtotal);
                discount = val.discountAmount;
                await this.couponsService.incrementUsage(couponCode);
            }
            catch (err) {
            }
        }
        const deliveryCharge = subtotal >= 999 ? 0 : 99;
        const totalAmount = subtotal - discount + deliveryCharge;
        const order = new this.orderModel({
            userId: new mongoose_2.Types.ObjectId(userId),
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
        try {
            await this.emailService.sendOrderConfirmation(userDetails.email, savedOrder, userDetails);
        }
        catch (e) {
        }
        return savedOrder;
    }
    async findAll(userId) {
        return this.orderModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .exec();
    }
    async findOne(userId, userRole, id) {
        const order = await this.orderModel.findById(id).exec();
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (userRole !== 'admin' && !order.userId.equals(new mongoose_2.Types.ObjectId(userId))) {
            throw new common_1.ForbiddenException('Access denied: this order does not belong to you');
        }
        return order;
    }
    async updateStatus(id, orderStatus) {
        const order = await this.orderModel.findById(id).populate('userId');
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        const current = order.orderStatus;
        const allowedTransitions = {
            Pending: ['Processing'],
            Processing: ['Shipped'],
            Shipped: ['Delivered'],
            Delivered: [],
        };
        if (!allowedTransitions[current] || !allowedTransitions[current].includes(orderStatus)) {
            throw new common_1.BadRequestException(`Invalid order status transition from ${current} to ${orderStatus}`);
        }
        order.orderStatus = orderStatus;
        const updatedOrder = await order.save();
        if (orderStatus === 'Shipped') {
            try {
                const user = order.userId;
                if (user && user.email) {
                    await this.emailService.sendOrderShipped(user.email, updatedOrder);
                }
            }
            catch (err) { }
        }
        return updatedOrder;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        products_service_1.ProductsService,
        coupons_service_1.CouponsService,
        email_service_1.EmailService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map