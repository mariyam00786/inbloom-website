import { Model } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { ProductDocument } from '../products/schemas/product.schema';
import { OrderDocument } from '../orders/schemas/order.schema';
import { CreateReviewDto } from './dto/create-review.dto';
export declare class ReviewsService {
    private reviewModel;
    private productModel;
    private orderModel;
    constructor(reviewModel: Model<ReviewDocument>, productModel: Model<ProductDocument>, orderModel: Model<OrderDocument>);
    findByProduct(productId: string): Promise<Review[]>;
    createReview(userId: string, createReviewDto: CreateReviewDto): Promise<Review>;
}
