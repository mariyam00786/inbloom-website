"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("../orders/schemas/order.schema");
const wallet_service_1 = require("../wallet/wallet.service");
const stripe_1 = __importDefault(require("stripe"));
const razorpay_1 = __importDefault(require("razorpay"));
const crypto = __importStar(require("crypto"));
let PaymentsService = class PaymentsService {
    constructor(configService, walletService, orderModel) {
        this.configService = configService;
        this.walletService = walletService;
        this.orderModel = orderModel;
        this.stripe = new stripe_1.default(this.configService.get('STRIPE_SECRET_KEY') || 'placeholder_stripe_key', { apiVersion: '2023-10-16' });
        this.razorpay = new razorpay_1.default({
            key_id: this.configService.get('RAZORPAY_KEY_ID') || 'placeholder_rzp_id',
            key_secret: this.configService.get('RAZORPAY_KEY_SECRET') || 'placeholder_rzp_secret',
        });
    }
    async createStripeSession(orderId) {
        const order = await this.orderModel.findById(orderId);
        if (!order) {
            throw new common_1.BadRequestException('Order not found');
        }
        const lineItems = order.items.map((item) => ({
            price_data: {
                currency: 'inr',
                product_data: {
                    name: item.name,
                    images: item.image ? [item.image] : [],
                },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        }));
        if (order.deliveryCharge > 0) {
            lineItems.push({
                price_data: {
                    currency: 'inr',
                    product_data: {
                        name: 'Delivery Charge',
                        images: [],
                    },
                    unit_amount: Math.round(order.deliveryCharge * 100),
                },
                quantity: 1,
            });
        }
        if (order.discount > 0) {
            lineItems.push({
                price_data: {
                    currency: 'inr',
                    product_data: {
                        name: 'Coupon Discount',
                        images: [],
                    },
                    unit_amount: -Math.round(order.discount * 100),
                },
                quantity: 1,
            });
        }
        const clientUrl = this.configService.get('CLIENT_URL') || 'http://localhost:5173';
        const session = await this.stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${clientUrl}/order-success?orderId=${order._id}`,
            cancel_url: `${clientUrl}/checkout`,
            metadata: { orderId: order._id.toString() },
        });
        return { sessionId: session.id, url: session.url };
    }
    async handleStripeWebhook(rawBody, sig) {
        const endpointSecret = this.configService.get('STRIPE_WEBHOOK_SECRET') || '';
        let event;
        try {
            event = this.stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
        }
        catch (err) {
            console.error(`[Stripe Webhook] Signature verification failed: ${err.message}`);
            return { received: false };
        }
        try {
            if (event.type === 'checkout.session.completed') {
                const session = event.data.object;
                const orderId = session.metadata?.orderId;
                if (orderId) {
                    await this.orderModel.findByIdAndUpdate(orderId, {
                        paymentStatus: 'paid',
                        paymentId: session.payment_intent,
                    });
                }
            }
        }
        catch (err) {
            console.error(`[Stripe Webhook] Failed to process event ${event.type}: ${err.message}`);
        }
        return { received: true };
    }
    async createRazorpayOrder(amount) {
        try {
            const options = {
                amount: Math.round(amount * 100),
                currency: 'INR',
                receipt: `receipt_${Date.now()}`,
            };
            const rzpOrder = await this.razorpay.orders.create(options);
            return {
                orderId: rzpOrder.id,
                amount: rzpOrder.amount,
                currency: rzpOrder.currency,
                keyId: this.configService.get('RAZORPAY_KEY_ID') || '',
            };
        }
        catch (err) {
            throw new common_1.BadRequestException(`Razorpay Error: ${err.message}`);
        }
    }
    async verifyRazorpay(razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId) {
        const keySecret = this.configService.get('RAZORPAY_KEY_SECRET') || '';
        const generatedSig = crypto
            .createHmac('sha256', keySecret)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest('hex');
        if (generatedSig !== razorpaySignature) {
            throw new common_1.BadRequestException('Invalid razorpay signature');
        }
        await this.orderModel.findByIdAndUpdate(orderId, {
            paymentStatus: 'paid',
            paymentId: razorpayPaymentId,
        });
        return { success: true };
    }
    async payWithWallet(userId, orderId) {
        const order = await this.orderModel.findById(orderId);
        if (!order) {
            throw new common_1.BadRequestException('Order not found');
        }
        await this.walletService.payWithWallet(userId, orderId, order.totalAmount);
        return { success: true };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        wallet_service_1.WalletService,
        mongoose_2.Model])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map