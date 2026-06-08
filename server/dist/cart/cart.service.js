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
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const cart_item_schema_1 = require("./schemas/cart-item.schema");
let CartService = class CartService {
    constructor(cartItemModel) {
        this.cartItemModel = cartItemModel;
    }
    async findAll(userId) {
        return this.cartItemModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .populate({
            path: 'productId',
            select: 'name slug price images stock',
        })
            .exec();
    }
    async addOrUpdate(userId, productId, quantity) {
        return this.cartItemModel
            .findOneAndUpdate({
            userId: new mongoose_2.Types.ObjectId(userId),
            productId: new mongoose_2.Types.ObjectId(productId),
        }, { $set: { quantity } }, { upsert: true, new: true })
            .populate({
            path: 'productId',
            select: 'name slug price images stock',
        })
            .exec();
    }
    async updateQuantity(userId, itemId, quantity) {
        const item = await this.cartItemModel
            .findOneAndUpdate({ _id: new mongoose_2.Types.ObjectId(itemId), userId: new mongoose_2.Types.ObjectId(userId) }, { $set: { quantity } }, { new: true })
            .populate({
            path: 'productId',
            select: 'name slug price images stock',
        })
            .exec();
        if (!item) {
            throw new common_1.NotFoundException('Cart item not found');
        }
        return item;
    }
    async removeItem(userId, itemId) {
        const result = await this.cartItemModel
            .deleteOne({ _id: new mongoose_2.Types.ObjectId(itemId), userId: new mongoose_2.Types.ObjectId(userId) })
            .exec();
        if (result.deletedCount === 0) {
            throw new common_1.NotFoundException('Cart item not found');
        }
        return { deleted: true };
    }
    async clearCart(userId) {
        const result = await this.cartItemModel
            .deleteMany({ userId: new mongoose_2.Types.ObjectId(userId) })
            .exec();
        return { deleted: true, count: result.deletedCount };
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(cart_item_schema_1.CartItem.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], CartService);
//# sourceMappingURL=cart.service.js.map