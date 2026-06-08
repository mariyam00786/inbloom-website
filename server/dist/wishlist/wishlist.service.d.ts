import { Model } from 'mongoose';
import { Wishlist, WishlistDocument } from './schemas/wishlist.schema';
export declare class WishlistService {
    private wishlistModel;
    constructor(wishlistModel: Model<WishlistDocument>);
    getWishlist(userId: string): Promise<Wishlist[]>;
    toggleWishlist(userId: string, productId: string): Promise<{
        wishlisted: boolean;
    }>;
}
