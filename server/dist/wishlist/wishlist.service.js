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
exports.WishlistService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const wishlist_schema_1 = require("./schemas/wishlist.schema");
let WishlistService = class WishlistService {
    constructor(wishlistModel) {
        this.wishlistModel = wishlistModel;
    }
    async getWishlist(userId) {
        return this.wishlistModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .populate({
            path: 'productId',
            select: 'name slug price images stock avgRating',
        })
            .exec();
    }
    async toggleWishlist(userId, productId) {
        const query = {
            userId: new mongoose_2.Types.ObjectId(userId),
            productId: new mongoose_2.Types.ObjectId(productId),
        };
        const entry = await this.wishlistModel.findOne(query);
        if (entry) {
            await this.wishlistModel.deleteOne(query).exec();
            return { wishlisted: false };
        }
        else {
            const newEntry = new this.wishlistModel(query);
            await newEntry.save();
            return { wishlisted: true };
        }
    }
};
exports.WishlistService = WishlistService;
exports.WishlistService = WishlistService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(wishlist_schema_1.Wishlist.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], WishlistService);
//# sourceMappingURL=wishlist.service.js.map