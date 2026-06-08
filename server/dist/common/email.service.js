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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = class EmailService {
    constructor(configService) {
        this.configService = configService;
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.configService.get('EMAIL_USER'),
                pass: this.configService.get('EMAIL_PASS'),
            },
        });
    }
    async sendOrderConfirmation(to, order, user) {
        const itemsHtml = order.items
            .map((item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #EDE8E3;">${item.name} x ${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #EDE8E3; text-align: right;">₹${item.price * item.quantity}</td>
        </tr>`)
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
          <a href="${this.configService.get('CLIENT_URL') || 'http://localhost:5173'}/orders" 
             style="background-color: #E75480; color: white; padding: 12px 24px; text-decoration: none; border-radius: 9999px; display: inline-block;">
             Track Your Order
          </a>
        </div>
      </div>
    `;
        await this.transporter.sendMail({
            from: `"rose&ivy" <${this.configService.get('EMAIL_USER')}>`,
            to,
            subject: `Order Confirmed - rose&ivy`,
            html: htmlContent,
        });
    }
    async sendOrderShipped(to, order) {
        const htmlContent = `
      <div style="font-family: sans-serif; color: #1C1C1E; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #EDE8E3;">
        <h2 style="color: #E75480; text-align: center; font-family: serif;">rose&ivy</h2>
        <p>Your order <strong>#${order._id || order.id}</strong> has been shipped!</p>
        <p>It is on its way to your delivery address and will arrive shortly.</p>
        <div style="text-align: center; margin-top: 30px;">
          <a href="${this.configService.get('CLIENT_URL') || 'http://localhost:5173'}/orders" 
             style="background-color: #E75480; color: white; padding: 12px 24px; text-decoration: none; border-radius: 9999px; display: inline-block;">
             View Order Status
          </a>
        </div>
      </div>
    `;
        await this.transporter.sendMail({
            from: `"rose&ivy" <${this.configService.get('EMAIL_USER')}>`,
            to,
            subject: `Order Shipped - rose&ivy`,
            html: htmlContent,
        });
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map