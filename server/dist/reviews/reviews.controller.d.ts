import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    getReviews(productId: string): Promise<import("./schemas/review.schema").Review[]>;
    createReview(user: any, createReviewDto: CreateReviewDto): Promise<import("./schemas/review.schema").Review>;
}
