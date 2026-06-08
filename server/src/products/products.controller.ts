import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ProductsService } from './products.service';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('products')
  async getProducts(@Query() query: any) {
    return this.productsService.findAllProducts(query);
  }

  @Get('products/featured')
  async getFeatured() {
    return this.productsService.findFeatured();
  }

  @Get('products/:slug')
  async getProductBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Post('products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FilesInterceptor('images', 5))
  async createProduct(
    @Body() productDto: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productsService.create(productDto, files);
  }

  @Put('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FilesInterceptor('images', 5))
  async updateProduct(
    @Param('id') id: string,
    @Body() productDto: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productsService.update(id, productDto, files);
  }

  @Delete('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteProduct(@Param('id') id: string) {
    return this.productsService.delete(id);
  }
}
