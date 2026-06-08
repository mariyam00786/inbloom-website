import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import { WalletService } from '../wallet/wallet.service';
import Stripe from 'stripe';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;
  private razorpay: any;

  constructor(
    private configService: ConfigService,
    private walletService: WalletService,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY') || 'placeholder_stripe_key',
      { apiVersion: '2023-10-16' as any },
    );

    this.razorpay = new Razorpay({
      key_id: this.configService.get<string>('RAZORPAY_KEY_ID') || 'placeholder_rzp_id',
      key_secret: this.configService.get<string>('RAZORPAY_KEY_SECRET') || 'placeholder_rzp_secret',
    });
  }

  // ─── Stripe ────────────────────────────────────────────────────────────────

  /**
   * POST /payments/stripe/create-session
   * Req 20.1, 9.6
   *
   * Builds Stripe line_items from order.items (name, images, price in paise,
   * quantity), creates a Checkout Session, and returns { sessionId, url }.
   */
  async createStripeSession(orderId: string): Promise<{ sessionId: string; url: string }> {
    const order = await this.orderModel.findById(orderId);
    if (!order) {
      throw new BadRequestException('Order not found');
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((item) => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(item.price * 100), // paise
      },
      quantity: item.quantity,
    }));

    // Include delivery charge as a separate line item if applicable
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

    // Represent coupon discount as a negative line item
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

    const clientUrl =
      this.configService.get<string>('CLIENT_URL') || 'http://localhost:5173';

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${clientUrl}/order-success?orderId=${order._id}`,
      cancel_url: `${clientUrl}/checkout`,
      metadata: { orderId: order._id.toString() },
    });

    return { sessionId: session.id, url: session.url as string };
  }

  /**
   * POST /payments/stripe/webhook
   * Req 20.2, 9.7
   *
   * Verifies the Stripe signature, then processes `checkout.session.completed`
   * events by marking the associated order as paid.
   * Errors are caught and logged only — never thrown — so the endpoint always
   * returns 200 to Stripe (prevents unnecessary retries).
   */
  async handleStripeWebhook(
    rawBody: Buffer,
    sig: string,
  ): Promise<{ received: boolean }> {
    const endpointSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET') || '';

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
    } catch (err: any) {
      console.error(`[Stripe Webhook] Signature verification failed: ${err.message}`);
      return { received: false };
    }

    try {
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId;
        if (orderId) {
          await this.orderModel.findByIdAndUpdate(orderId, {
            paymentStatus: 'paid',
            paymentId: session.payment_intent as string,
          });
        }
      }
    } catch (err: any) {
      console.error(`[Stripe Webhook] Failed to process event ${event.type}: ${err.message}`);
    }

    return { received: true };
  }

  // ─── Razorpay ──────────────────────────────────────────────────────────────

  /**
   * POST /payments/razorpay/create-order
   * Req 20.3, 9.8
   */
  async createRazorpayOrder(
    amount: number,
  ): Promise<{ orderId: string; amount: number; currency: string; keyId: string }> {
    try {
      const options = {
        amount: Math.round(amount * 100), // paise
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      };
      const rzpOrder = await this.razorpay.orders.create(options);
      return {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: this.configService.get<string>('RAZORPAY_KEY_ID') || '',
      };
    } catch (err: any) {
      throw new BadRequestException(`Razorpay Error: ${err.message}`);
    }
  }

  /**
   * POST /payments/razorpay/verify
   * Req 20.4, 9.8
   */
  async verifyRazorpay(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    orderId: string,
  ): Promise<{ success: boolean }> {
    const keySecret = this.configService.get<string>('RAZORPAY_KEY_SECRET') || '';

    const generatedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (generatedSig !== razorpaySignature) {
      throw new BadRequestException('Invalid razorpay signature');
    }

    await this.orderModel.findByIdAndUpdate(orderId, {
      paymentStatus: 'paid',
      paymentId: razorpayPaymentId,
    });

    return { success: true };
  }

  // ─── Wallet ────────────────────────────────────────────────────────────────

  /**
   * POST /payments/wallet/pay
   * Req 20.5, 9.10, 9.11
   *
   * Delegates to WalletService.payWithWallet which:
   * 1. Verifies walletBalance >= order.totalAmount
   * 2. Throws BadRequestException('Insufficient wallet balance') if not enough
   * 3. Atomically via Promise.all: decrements walletBalance, creates debit
   *    WalletTransaction, and updates order paymentStatus = 'paid'
   */
  async payWithWallet(userId: string, orderId: string): Promise<{ success: boolean }> {
    const order = await this.orderModel.findById(orderId);
    if (!order) {
      throw new BadRequestException('Order not found');
    }

    await this.walletService.payWithWallet(userId, orderId, order.totalAmount);

    return { success: true };
  }
}
