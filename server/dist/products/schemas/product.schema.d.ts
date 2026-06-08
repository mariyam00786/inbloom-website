import { Document, Types } from 'mongoose';
import { Category } from '../../categories/schemas/category.schema';
export type ProductDocument = Product & Document;
export declare class Product {
    name: string;
    slug: string;
    description: string;
    price: number;
    originalPrice: number;
    stock: number;
    category: Category;
    images: string[];
    isFeatured: boolean;
    avgRating: number;
    reviewCount: number;
    careGuide: string;
    tags: string[];
    isDeleted: boolean;
}
export declare const ProductSchema: import("mongoose").Schema<Product, import("mongoose").Model<Product, any, any, any, Document<unknown, any, Product, any, {}> & Product & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Product, Document<unknown, {}, import("mongoose").FlatRecord<Product>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Product> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
