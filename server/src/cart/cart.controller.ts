import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  /**
   * GET /cart
   * Returns all CartItems for the authenticated user,
   * populated with product details (name, slug, price, images, stock).
   * Requirement: 21.1
   */
  @Get()
  getCart(@GetUser() user: any) {
    return this.cartService.findAll(user._id);
  }

  /**
   * POST /cart
   * Upserts a CartItem using findOneAndUpdate with upsert:true.
   * Requirement: 21.2
   */
  @Post()
  addToCart(@GetUser() user: any, @Body() dto: AddToCartDto) {
    return this.cartService.addOrUpdate(user._id, dto.productId, dto.quantity);
  }

  /**
   * PATCH /cart/:itemId
   * Updates the quantity of a specific CartItem owned by the user.
   * Requirement: 21.3
   */
  @Patch(':itemId')
  updateCartItem(
    @GetUser() user: any,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateQuantity(user._id, itemId, dto.quantity);
  }

  /**
   * DELETE /cart/:itemId
   * Removes a single CartItem owned by the user.
   * Requirement: 21.4
   * NOTE: must be declared before @Delete() to avoid route conflict.
   */
  @Delete(':itemId')
  removeCartItem(@GetUser() user: any, @Param('itemId') itemId: string) {
    return this.cartService.removeItem(user._id, itemId);
  }

  /**
   * DELETE /cart
   * Clears all CartItems for the authenticated user.
   * Requirement: 21.5
   */
  @Delete()
  clearCart(@GetUser() user: any) {
    return this.cartService.clearCart(user._id);
  }
}
