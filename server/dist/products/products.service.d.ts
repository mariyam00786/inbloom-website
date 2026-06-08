import { Model } from 'mongoose';
import { CategoryDocument } from '../categories/schemas/category.schema';
import { Product, ProductDocument } from './schemas/product.schema';
import { CloudinaryService } from '../common/cloudinary.service';
export declare class ProductsService {
    private categoryModel;
    private productModel;
    private cloudinaryService;
    constructor(categoryModel: Model<CategoryDocument>, productModel: Model<ProductDocument>, cloudinaryService: CloudinaryService);
    findAllProducts(query: any): Promise<any>;
    findFeatured(): Promise<Product[]>;
    findBySlug(slug: string): Promise<Product>;
    create(productDto: any, files: Express.Multer.File[]): Promise<Product>;
    update(id: string, productDto: any, files?: Express.Multer.File[]): Promise<Product>;
    delete(id: string): Promise<any>;
}
