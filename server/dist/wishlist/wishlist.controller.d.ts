import { WishlistService } from './wishlist.service';
export declare class WishlistController {
    private readonly wishlistService;
    constructor(wishlistService: WishlistService);
    get(user: any): Promise<import("./schemas/wishlist.schema").Wishlist[]>;
    toggle(user: any, productId: string): Promise<{
        wishlisted: boolean;
    }>;
}
