import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { OrderDocument } from '../orders/schemas/order.schema';
import { WalletService } from '../wallet/wallet.service';
export declare class PaymentsService {
    private configService;
    private walletService;
    private orderModel;
    private stripe;
    private razorpay;
    constructor(configService: ConfigService, walletService: WalletService, orderModel: Model<OrderDocument>);
    createStripeSession(orderId: string): Promise<{
        sessionId: string;
        url: string;
    }>;
    handleStripeWebhook(rawBody: Buffer, sig: string): Promise<{
        received: boolean;
    }>;
    createRazorpayOrder(amount: number): Promise<{
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
    }>;
    verifyRazorpay(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string, orderId: string): Promise<{
        success: boolean;
    }>;
    payWithWallet(userId: string, orderId: string): Promise<{
        success: boolean;
    }>;
}
