"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const category_schema_1 = require("../categories/schemas/category.schema");
const product_schema_1 = require("./schemas/product.schema");
const cloudinary_service_1 = require("../common/cloudinary.service");
let ProductsService = class ProductsService {
    constructor(categoryModel, productModel, cloudinaryService) {
        this.categoryModel = categoryModel;
        this.productModel = productModel;
        this.cloudinaryService = cloudinaryService;
    }
    async findAllProducts(query) {
        const { category, minPrice, maxPrice, inStock, sort, page = 1, limit = 12 } = query;
        const filter = { isDeleted: false };
        if (category) {
            const cat = await this.categoryModel.findOne({
                $or: [
                    { slug: category },
                    { _id: mongoose_2.Types.ObjectId.isValid(category) ? new mongoose_2.Types.ObjectId(category) : null },
                ].filter(Boolean),
            });
            if (cat) {
                filter.category = cat._id;
            }
            else {
                return { products: [], total: 0, page: +page, totalPages: 0 };
            }
        }
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};
            if (minPrice !== undefined)
                filter.price.$gte = +minPrice;
            if (maxPrice !== undefined)
                filter.price.$lte = +maxPrice;
        }
        if (inStock === 'true' || inStock === true) {
            filter.stock = { $gt: 0 };
        }
        let sortObj = { isFeatured: -1 };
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
    async findFeatured() {
        return this.productModel.find({ isFeatured: true, isDeleted: false }).populate('category').exec();
    }
    async findBySlug(slug) {
        const findQuery = {
            isDeleted: false,
            $or: [
                { slug },
            ]
        };
        if (mongoose_2.Types.ObjectId.isValid(slug)) {
            findQuery.$or.push({ _id: new mongoose_2.Types.ObjectId(slug) });
        }
        const product = await this.productModel.findOne(findQuery).populate('category').exec();
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return product;
    }
    async create(productDto, files) {
        const { name, category } = productDto;
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const imageUrls = [];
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
            category: new mongoose_2.Types.ObjectId(category),
        });
        const savedProduct = await product.save();
        await this.categoryModel.findByIdAndUpdate(category, { $inc: { productsCount: 1 } });
        return savedProduct;
    }
    async update(id, productDto, files) {
        const product = await this.productModel.findById(id);
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        const updates = { ...productDto };
        if (productDto.name) {
            updates.slug = productDto.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
        }
        if (productDto.category) {
            updates.category = new mongoose_2.Types.ObjectId(productDto.category);
        }
        if (files && files.length > 0) {
            const imageUrls = [];
            for (const file of files) {
                const url = await this.cloudinaryService.uploadImage(file);
                imageUrls.push(url);
            }
            updates.images = imageUrls;
        }
        const oldCategory = product.category;
        const newCategory = updates.category;
        const updatedProduct = await this.productModel
            .findByIdAndUpdate(id, { $set: updates }, { new: true })
            .populate('category')
            .exec();
        if (newCategory && !oldCategory.equals(newCategory)) {
            await this.categoryModel.findByIdAndUpdate(oldCategory, { $inc: { productsCount: -1 } });
            await this.categoryModel.findByIdAndUpdate(newCategory, { $inc: { productsCount: 1 } });
        }
        return updatedProduct;
    }
    async delete(id) {
        const product = await this.productModel.findById(id);
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        product.isDeleted = true;
        await product.save();
        await this.categoryModel.findByIdAndUpdate(product.category, { $inc: { productsCount: -1 } });
        return { success: true };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        cloudinary_service_1.CloudinaryService])
], ProductsService);
//# sourceMappingURL=products.service.js.map