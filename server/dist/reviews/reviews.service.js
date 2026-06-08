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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const review_schema_1 = require("./schemas/review.schema");
const product_schema_1 = require("../products/schemas/product.schema");
const order_schema_1 = require("../orders/schemas/order.schema");
let ReviewsService = class ReviewsService {
    constructor(reviewModel, productModel, orderModel) {
        this.reviewModel = reviewModel;
        this.productModel = productModel;
        this.orderModel = orderModel;
    }
    async findByProduct(productId) {
        return this.reviewModel
            .find({ productId: new mongoose_2.Types.ObjectId(productId) })
            .populate('userId', 'name avatar')
            .exec();
    }
    async createReview(userId, createReviewDto) {
        const { productId, rating, comment } = createReviewDto;
        const existing = await this.reviewModel.findOne({
            userId: new mongoose_2.Types.ObjectId(userId),
            productId: new mongoose_2.Types.ObjectId(productId),
        });
        if (existing) {
            throw new common_1.BadRequestException('You have already reviewed this product');
        }
        const userOrders = await this.orderModel.find({
            userId: new mongoose_2.Types.ObjectId(userId),
            orderStatus: 'Delivered',
            'items.productId': new mongoose_2.Types.ObjectId(productId),
        });
        const isVerifiedPurchase = userOrders.length > 0;
        if (!isVerifiedPurchase) {
            throw new common_1.ForbiddenException('You must purchase this product before writing a review');
        }
        const review = new this.reviewModel({
            userId: new mongoose_2.Types.ObjectId(userId),
            productId: new mongoose_2.Types.ObjectId(productId),
            rating: +rating,
            comment,
            isVerifiedPurchase,
        });
        const savedReview = await review.save();
        const allReviews = await this.reviewModel.find({ productId: new mongoose_2.Types.ObjectId(productId) });
        const count = allReviews.length;
        const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / count;
        await this.productModel.findByIdAndUpdate(productId, {
            $set: { avgRating: Math.round(avg * 10) / 10, reviewCount: count },
        });
        return savedReview;
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(review_schema_1.Review.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map