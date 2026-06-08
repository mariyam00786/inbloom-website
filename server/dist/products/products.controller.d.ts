import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    getProducts(query: any): Promise<any>;
    getFeatured(): Promise<import("./schemas/product.schema").Product[]>;
    getProductBySlug(slug: string): Promise<import("./schemas/product.schema").Product>;
    createProduct(productDto: any, files: Express.Multer.File[]): Promise<import("./schemas/product.schema").Product>;
    updateProduct(id: string, productDto: any, files: Express.Multer.File[]): Promise<import("./schemas/product.schema").Product>;
    deleteProduct(id: string): Promise<any>;
}
