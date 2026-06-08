import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import { Product, ProductDocument } from './schemas/product.schema';
import { CloudinaryService } from '../common/cloudinary.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private cloudinaryService: CloudinaryService,
  ) {}

  // Product methods
  async findAllProducts(query: any): Promise<any> {
    const { category, minPrice, maxPrice, inStock, sort, page = 1, limit = 12 } = query;
    const filter: any = { isDeleted: false };

    if (category) {
      // Find category ID by slug or ID
      const cat = await this.categoryModel.findOne({
        $or: [
          { slug: category },
          { _id: Types.ObjectId.isValid(category) ? new Types.ObjectId(category) : null },
        ].filter(Boolean),
      });
      if (cat) {
        filter.category = cat._id;
      } else {
        return { products: [], total: 0, page: +page, totalPages: 0 };
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = +minPrice;
      if (maxPrice !== undefined) filter.price.$lte = +maxPrice;
    }

    if (inStock === 'true' || inStock === true) {
      filter.stock = { $gt: 0 };
    }

    let sortObj: any = { isFeatured: -1 }; // default featured first
    if (sort) {
      switch (sort) {
        case 'price_asc':
          sortObj = { price: 1 };
          break;
        case 'price_desc':
          sortObj = { price: -1 };
          break;
        case 'newest':
          sortObj = { createdAt: -1 };
          break;
        case 'top_rated':
          sortObj = { avgRating: -1 };
          break;
        case 'featured':
        default:
          sortObj = { isFeatured: -1 };
          break;
      }
    }

    const skip = (+page - 1) * +limit;
    const products = await this.productModel
      .find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(+limit)
      .populate('category')
      .exec();

    const total = await this.productModel.countDocuments(filter);
    const totalPages = Math.ceil(total / +limit);

    return {
      products,
      total,
      page: +page,
      totalPages,
    };
  }

  async findFeatured(): Promise<Product[]> {
    return this.productModel.find({ isFeatured: true, isDeleted: false }).populate('category').exec();
  }

  async findBySlug(slug: string): Promise<Product> {
    const findQuery: any = {
      isDeleted: false,
      $or: [
        { slug },
      ]
    };
    if (Types.ObjectId.isValid(slug)) {
      findQuery.$or.push({ _id: new Types.ObjectId(slug) });
    }
    const product = await this.productModel.findOne(findQuery).populate('category').exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }


  async create(productDto: any, files: Express.Multer.File[]): Promise<Product> {
    const { name, category } = productDto;
    
    // Auto-generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // Upload files to Cloudinary
    const imageUrls: string[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const url = await this.cloudinaryService.uploadImage(file);
        imageUrls.push(url);
      }
    }

    const product = new this.productModel({
      ...productDto,
      slug,
      images: imageUrls,
      category: new Types.ObjectId(category),
    });

    const savedProduct = await product.save();

    // Increment category productsCount
    await this.categoryModel.findByIdAndUpdate(category, { $inc: { productsCount: 1 } });

    return savedProduct;
  }

  async update(id: string, productDto: any, files?: Express.Multer.File[]): Promise<Product> {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const updates: any = { ...productDto };

    // Slug generation on name change
    if (productDto.name) {
      updates.slug = productDto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    // Convert category string to ObjectId explicitly
    if (productDto.category) {
      updates.category = new Types.ObjectId(productDto.category);
    }

    // Handle image updates — new uploads replace existing images
    if (files && files.length > 0) {
      const imageUrls: string[] = [];
      for (const file of files) {
        const url = await this.cloudinaryService.uploadImage(file);
        imageUrls.push(url);
      }
      updates.images = imageUrls;
    }

    const oldCategory = product.category as unknown as Types.ObjectId;
    const newCategory = updates.category as Types.ObjectId | undefined;

    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, { $set: updates }, { new: true })
      .populate('category')
      .exec();

    // If category changed, update productsCount on both old and new category
    if (newCategory && !oldCategory.equals(newCategory)) {
      await this.categoryModel.findByIdAndUpdate(oldCategory, { $inc: { productsCount: -1 } });
      await this.categoryModel.findByIdAndUpdate(newCategory, { $inc: { productsCount: 1 } });
    }

    return updatedProduct;
  }

  async delete(id: string): Promise<any> {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    product.isDeleted = true;
    await product.save();

    // Decrement category productsCount
    await this.categoryModel.findByIdAndUpdate(product.category, { $inc: { productsCount: -1 } });

    return { success: true };
  }
}
