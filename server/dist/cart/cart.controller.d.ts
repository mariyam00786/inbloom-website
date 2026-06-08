import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    getCart(user: any): Promise<import("./schemas/cart-item.schema").CartItemDocument[]>;
    addToCart(user: any, dto: AddToCartDto): Promise<import("./schemas/cart-item.schema").CartItemDocument>;
    updateCartItem(user: any, itemId: string, dto: UpdateCartItemDto): Promise<import("./schemas/cart-item.schema").CartItemDocument>;
    removeCartItem(user: any, itemId: string): Promise<{
        deleted: boolean;
    }>;
    clearCart(user: any): Promise<{
        deleted: boolean;
        count: number;
    }>;
}
