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
exports.WalletService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const wallet_transaction_schema_1 = require("./schemas/wallet-transaction.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const order_schema_1 = require("../orders/schemas/order.schema");
let WalletService = class WalletService {
    constructor(walletTxModel, userModel, orderModel) {
        this.walletTxModel = walletTxModel;
        this.userModel = userModel;
        this.orderModel = orderModel;
    }
    async getWalletInfo(userId) {
        const user = await this.userModel.findById(userId);
        const transactions = await this.walletTxModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .exec();
        return {
            balance: user ? user.walletBalance : 0,
            transactions,
        };
    }
    async payWithWallet(userId, orderId, amount) {
        const user = await this.userModel.findById(userId);
        if (!user || user.walletBalance < amount) {
            throw new common_1.BadRequestException('Insufficient wallet balance');
        }
        await Promise.all([
            this.userModel.findByIdAndUpdate(userId, { $inc: { walletBalance: -amount } }),
            this.walletTxModel.create({
                userId: new mongoose_2.Types.ObjectId(userId),
                amount,
                type: 'debit',
                description: `Payment for Order #${orderId}`,
                orderId: new mongoose_2.Types.ObjectId(orderId),
            }),
            this.orderModel.findByIdAndUpdate(orderId, { paymentStatus: 'paid' }),
        ]);
    }
    async creditWallet(userId, amount, description) {
        const user = await this.userModel.findById(userId);
        if (!user)
            return;
        await Promise.all([
            this.userModel.findByIdAndUpdate(userId, { $inc: { walletBalance: amount } }),
            this.walletTxModel.create({
                userId: new mongoose_2.Types.ObjectId(userId),
                amount,
                type: 'credit',
                description,
            }),
        ]);
    }
};
exports.WalletService = WalletService;
exports.WalletService = WalletService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(wallet_transaction_schema_1.WalletTransaction.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], WalletService);
//# sourceMappingURL=wallet.service.js.map