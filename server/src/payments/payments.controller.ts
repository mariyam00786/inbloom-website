import {
  Controller,
  Post,
  Body,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // ─── Stripe ────────────────────────────────────────────────────────────────

  /**
   * POST /payments/stripe/create-session
   * Req 20.1, 9.6
   *
   * Accepts { orderId }, builds line_items from order items (name, images,
   * price in paise, quantity), creates a Stripe Checkout Session and returns
   * { sessionId, url }.
   */
  @Post('stripe/create-session')
  @UseGuards(JwtAuthGuard)
  async createStripeSession(
    @Body('orderId') orderId: string,
  ): Promise<{ sessionId: string; url: string }> {
    return this.paymentsService.createStripeSession(orderId);
  }

  /**
   * POST /payments/stripe/webhook
   * Req 20.2, 9.7
   *
   * Public endpoint — no JwtAuthGuard.
   * Receives raw body (configured in main.ts via express.raw middleware).
   * Always returns 200; errors are caught and logged in the service (no throws).
   */
  @Post('stripe/webhook')
  async handleStripeWebhook(@Req() req: any, @Res() res: any) {
    const sig = req.headers['stripe-signature'];
    try {
      const result = await this.paymentsService.handleStripeWebhook(req.body, sig);
      return res.status(200).json(result);
    } catch (err: any) {
      // Safety net — service should never throw, but log if it does
      console.error(`[Stripe Webhook Controller] Unexpected error: ${err.message}`);
      return res.status(400).json({ received: false, error: err.message });
    }
  }

  // ─── Razorpay ──────────────────────────────────────────────────────────────

  /**
   * POST /payments/razorpay/create-order
   * Req 20.3, 9.8
   */
  @Post('razorpay/create-order')
  @UseGuards(JwtAuthGuard)
  async createRazorpayOrder(@Body('amount') amount: number) {
    return this.paymentsService.createRazorpayOrder(amount);
  }

  /**
   * POST /payments/razorpay/verify
   * Req 20.4, 9.8
   */
  @Post('razorpay/verify')
  @UseGuards(JwtAuthGuard)
  async verifyRazorpay(
    @Body('razorpayOrderId') razorpayOrderId: string,
    @Body('razorpayPaymentId') razorpayPaymentId: string,
    @Body('razorpaySignature') razorpaySignature: string,
    @Body('orderId') orderId: string,
  ) {
    return this.paymentsService.verifyRazorpay(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      orderId,
    );
  }

  // ─── Wallet ────────────────────────────────────────────────────────────────

  /**
   * POST /payments/wallet/pay
   * Req 20.5, 9.10, 9.11
   */
  @Post('wallet/pay')
  @UseGuards(JwtAuthGuard)
  async payWithWallet(@Body('orderId') orderId: string, @Req() req: any) {
    return this.paymentsService.payWithWallet(req.user._id, orderId);
  }
}
