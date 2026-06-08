import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { WishlistService } from './wishlist.service';

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  async get(@GetUser() user: any) {
    return this.wishlistService.getWishlist(user._id);
  }

  @Post()
  async toggle(@GetUser() user: any, @Body('productId') productId: string) {
    return this.wishlistService.toggleWishlist(user._id, productId);
  }
}
