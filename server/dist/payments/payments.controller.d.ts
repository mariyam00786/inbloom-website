import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    createStripeSession(orderId: string): Promise<{
        sessionId: string;
        url: string;
    }>;
    handleStripeWebhook(req: any, res: any): Promise<any>;
    createRazorpayOrder(amount: number): Promise<{
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
    }>;
    verifyRazorpay(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string, orderId: string): Promise<{
        success: boolean;
    }>;
    payWithWallet(orderId: string, req: any): Promise<{
        success: boolean;
    }>;
}
