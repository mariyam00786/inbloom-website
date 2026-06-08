import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    });
  }

  async sendOrderConfirmation(to: string, order: any, user: any): Promise<void> {
    const itemsHtml = order.items
      .map(
        (item: any) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #EDE8E3;">${item.name} x ${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #EDE8E3; text-align: right;">₹${item.price * item.quantity}</td>
        </tr>`,
      )
      .join('');

    const htmlContent = `
      <div style="font-family: sans-serif; color: #1C1C1E; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #EDE8E3;">
        <h2 style="color: #E75480; text-align: center; font-family: serif;">rose&ivy</h2>
        <p>Dear ${user.name || 'Valued Customer'},</p>
        <p>Thank you for shopping with us. Your order has been successfully placed!</p>
        
        <h3>Order Summary (ID: ${order._id || order.id})</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #FDFAF7;">
              <th style="padding: 8px; text-align: left; border-bottom: 2px solid #EDE8E3;">Item</th>
              <th style="padding: 8px; text-align: right; border-bottom: 2px solid #EDE8E3;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        
        <div style="margin-top: 15px; text-align: right;">
          <p><strong>Subtotal:</strong> ₹${order.subtotal}</p>
          ${order.discount ? `<p><strong>Discount:</strong> -₹${order.discount}</p>` : ''}
          <p><strong>Delivery Charge:</strong> ₹${order.deliveryCharge}</p>
          <h3 style="color: #E75480;"><strong>Total:</strong> ₹${order.totalAmount}</h3>
        </div>

        <div style="background-color: #FDFAF7; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <h4>Delivery Address</h4>
          <p>${order.deliveryAddress.fullName}<br>
          ${order.deliveryAddress.street}<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}<br>
          Phone: ${order.deliveryAddress.phone}</p>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <a href="${this.configService.get<string>('CLIENT_URL') || 'http://localhost:5173'}/orders" 
             style="background-color: #E75480; color: white; padding: 12px 24px; text-decoration: none; border-radius: 9999px; display: inline-block;">
             Track Your Order
          </a>
        </div>
      </div>
    `;

    await this.transporter.sendMail({
      from: `"rose&ivy" <${this.configService.get<string>('EMAIL_USER')}>`,
      to,
      subject: `Order Confirmed - rose&ivy`,
      html: htmlContent,
    });
  }

  async sendOrderShipped(to: string, order: any): Promise<void> {
    const htmlContent = `
      <div style="font-family: sans-serif; color: #1C1C1E; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #EDE8E3;">
        <h2 style="color: #E75480; text-align: center; font-family: serif;">rose&ivy</h2>
        <p>Your order <strong>#${order._id || order.id}</strong> has been shipped!</p>
        <p>It is on its way to your delivery address and will arrive shortly.</p>
        <div style="text-align: center; margin-top: 30px;">
          <a href="${this.configService.get<string>('CLIENT_URL') || 'http://localhost:5173'}/orders" 
             style="background-color: #E75480; color: white; padding: 12px 24px; text-decoration: none; border-radius: 9999px; display: inline-block;">
             View Order Status
          </a>
        </div>
      </div>
    `;

    await this.transporter.sendMail({
      from: `"rose&ivy" <${this.configService.get<string>('EMAIL_USER')}>`,
      to,
      subject: `Order Shipped - rose&ivy`,
      html: htmlContent,
    });
  }
}
