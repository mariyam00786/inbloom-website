import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Product } from './schemas/product.schema';
import { Category } from '../categories/schemas/category.schema';
import { CloudinaryService } from '../common/cloudinary.service';

// Minimal mock model factory
const mockProductModel = () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  countDocuments: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
});

const mockCategoryModel = () => ({
  findOne: jest.fn(),
  findByIdAndUpdate: jest.fn(),
});

const mockCloudinaryService = {
  uploadImage: jest.fn(),
};

describe('ProductsService — findFeatured & findBySlug', () => {
  let service: ProductsService;
  let productModel: ReturnType<typeof mockProductModel>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getModelToken(Product.name), useFactory: mockProductModel },
        { provide: getModelToken(Category.name), useFactory: mockCategoryModel },
        { provide: CloudinaryService, useValue: mockCloudinaryService },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productModel = module.get(getModelToken(Product.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── findFeatured ──────────────────────────────────────────────────────────

  describe('findFeatured()', () => {
    it('queries with isFeatured: true and isDeleted: false', async () => {
      const featuredProducts = [
        { _id: '1', name: 'Rose Bouquet', isFeatured: true, isDeleted: false },
        { _id: '2', name: 'Lily Bunch', isFeatured: true, isDeleted: false },
      ];

      const execMock = jest.fn().mockResolvedValue(featuredProducts);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.find.mockReturnValue({ populate: populateMock });

      const result = await service.findFeatured();

      expect(productModel.find).toHaveBeenCalledWith({ isFeatured: true, isDeleted: false });
      expect(populateMock).toHaveBeenCalledWith('category');
      expect(result).toEqual(featuredProducts);
    });

    it('returns an empty array when no featured products exist', async () => {
      const execMock = jest.fn().mockResolvedValue([]);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.find.mockReturnValue({ populate: populateMock });

      const result = await service.findFeatured();

      expect(result).toEqual([]);
    });

    it('does not return soft-deleted products', async () => {
      // Even if a product has isFeatured: true, if isDeleted: true it should not appear.
      // The query filter { isFeatured: true, isDeleted: false } enforces this at DB level.
      // We verify the correct filter is always passed.
      const execMock = jest.fn().mockResolvedValue([]);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.find.mockReturnValue({ populate: populateMock });

      await service.findFeatured();

      const callArg = productModel.find.mock.calls[0][0];
      expect(callArg.isDeleted).toBe(false);
      expect(callArg.isFeatured).toBe(true);
    });
  });

  // ─── findBySlug ───────────────────────────────────────────────────────────

  describe('findBySlug()', () => {
    it('returns the product when found by slug', async () => {
      const product = { _id: '1', name: 'Rose Bouquet', slug: 'rose-bouquet', isDeleted: false };

      const execMock = jest.fn().mockResolvedValue(product);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findOne.mockReturnValue({ populate: populateMock });

      const result = await service.findBySlug('rose-bouquet');

      expect(productModel.findOne).toHaveBeenCalledWith({ slug: 'rose-bouquet', isDeleted: false });
      expect(populateMock).toHaveBeenCalledWith('category');
      expect(result).toEqual(product);
    });

    it('throws NotFoundException when product is not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findOne.mockReturnValue({ populate: populateMock });

      await expect(service.findBySlug('non-existent-slug')).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException with descriptive message', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findOne.mockReturnValue({ populate: populateMock });

      await expect(service.findBySlug('ghost-product')).rejects.toThrow('Product not found');
    });

    it('does not return soft-deleted products when querying by slug', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findOne.mockReturnValue({ populate: populateMock });

      await expect(service.findBySlug('deleted-product')).rejects.toThrow(NotFoundException);

      const callArg = productModel.findOne.mock.calls[0][0];
      expect(callArg.isDeleted).toBe(false);
    });

    it('populates the category field', async () => {
      const product = {
        _id: '1',
        slug: 'rose-bouquet',
        category: { _id: 'cat1', name: 'Bouquets', slug: 'bouquets' },
      };

      const execMock = jest.fn().mockResolvedValue(product);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findOne.mockReturnValue({ populate: populateMock });

      const result = await service.findBySlug('rose-bouquet');

      expect(populateMock).toHaveBeenCalledWith('category');
      expect(result.category).toEqual({ _id: 'cat1', name: 'Bouquets', slug: 'bouquets' });
    });
  });
});

// ─── update() & delete() ──────────────────────────────────────────────────

describe('ProductsService — update & delete (Req 18.4, 18.5)', () => {
  let service: ProductsService;
  let productModel: ReturnType<typeof mockProductModel>;
  let categoryModel: ReturnType<typeof mockCategoryModel>;

  // Helper to build a fake ObjectId-like object that supports .equals()
  const makeObjectId = (hexStr: string) => ({
    toString: () => hexStr,
    equals: (other: any) => other?.toString() === hexStr,
    toHexString: () => hexStr,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getModelToken(Product.name), useFactory: mockProductModel },
        { provide: getModelToken(Category.name), useFactory: mockCategoryModel },
        { provide: CloudinaryService, useValue: mockCloudinaryService },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productModel = module.get(getModelToken(Product.name));
    categoryModel = module.get(getModelToken(Category.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ── update() ────────────────────────────────────────────────────────────

  describe('update()', () => {
    it('throws NotFoundException when product does not exist', async () => {
      productModel.findById.mockResolvedValue(null);

      await expect(service.update('nonexistent-id', { name: 'New Name' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('updates the product and returns the updated document', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = { _id: 'prod1', name: 'Old Name', category: catId };
      const updatedProduct = { _id: 'prod1', name: 'New Name', slug: 'new-name', category: catId };

      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue(updatedProduct);
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });

      const result = await service.update('prod1', { name: 'New Name' });

      expect(productModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'prod1',
        expect.objectContaining({ $set: expect.objectContaining({ slug: 'new-name' }) }),
        { new: true },
      );
      expect(result).toEqual(updatedProduct);
    });

    it('auto-generates slug from the updated name', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = { _id: 'prod1', name: 'Old', category: catId };

      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue({ name: 'Fancy Rose Bouquet', slug: 'fancy-rose-bouquet' });
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });

      await service.update('prod1', { name: 'Fancy Rose Bouquet' });

      const callArg = productModel.findByIdAndUpdate.mock.calls[0][1];
      expect(callArg.$set.slug).toBe('fancy-rose-bouquet');
    });

    it('does NOT regenerate slug when name is not provided', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = { _id: 'prod1', name: 'Existing', category: catId };

      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue({ price: 999 });
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });

      await service.update('prod1', { price: 999 });

      const callArg = productModel.findByIdAndUpdate.mock.calls[0][1];
      expect(callArg.$set.slug).toBeUndefined();
    });

    it('uploads new images to Cloudinary when files are provided', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = { _id: 'prod1', name: 'Rose', category: catId };
      const fakeFile = { originalname: 'rose.jpg', buffer: Buffer.from('img') } as Express.Multer.File;

      mockCloudinaryService.uploadImage.mockResolvedValue('https://cloudinary.com/rose.jpg');
      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue({ images: ['https://cloudinary.com/rose.jpg'] });
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });

      await service.update('prod1', {}, [fakeFile]);

      expect(mockCloudinaryService.uploadImage).toHaveBeenCalledWith(fakeFile);
      const callArg = productModel.findByIdAndUpdate.mock.calls[0][1];
      expect(callArg.$set.images).toEqual(['https://cloudinary.com/rose.jpg']);
    });

    it('does NOT touch images when no files are provided', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = { _id: 'prod1', name: 'Rose', category: catId };

      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue({ name: 'Rose' });
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });

      await service.update('prod1', { price: 500 });

      const callArg = productModel.findByIdAndUpdate.mock.calls[0][1];
      expect(callArg.$set.images).toBeUndefined();
      expect(mockCloudinaryService.uploadImage).not.toHaveBeenCalled();
    });

    it('updates productsCount on old and new category when category changes', async () => {
      const oldCatId = makeObjectId('aaaa00000000000000000001');
      const newCatHex = 'bbbb00000000000000000002';
      const existingProduct = { _id: 'prod1', name: 'Rose', category: oldCatId };

      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue({ category: newCatHex });
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });
      categoryModel.findByIdAndUpdate.mockResolvedValue({});

      await service.update('prod1', { category: newCatHex });

      expect(categoryModel.findByIdAndUpdate).toHaveBeenCalledTimes(2);
      // Decrement old category
      expect(categoryModel.findByIdAndUpdate).toHaveBeenCalledWith(
        oldCatId,
        { $inc: { productsCount: -1 } },
      );
    });

    it('does NOT touch category counts when category is unchanged', async () => {
      const catHex = 'aaaa00000000000000000001';
      const catId = makeObjectId(catHex);
      const existingProduct = { _id: 'prod1', name: 'Rose', category: catId };

      productModel.findById.mockResolvedValue(existingProduct);
      const execMock = jest.fn().mockResolvedValue({ price: 999 });
      const populateMock = jest.fn().mockReturnValue({ exec: execMock });
      productModel.findByIdAndUpdate.mockReturnValue({ populate: populateMock });

      // No category in dto
      await service.update('prod1', { price: 999 });

      expect(categoryModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });

  // ── delete() ────────────────────────────────────────────────────────────

  describe('delete()', () => {
    it('throws NotFoundException when product does not exist', async () => {
      productModel.findById.mockResolvedValue(null);

      await expect(service.delete('nonexistent-id')).rejects.toThrow(NotFoundException);
    });

    it('soft-deletes by setting isDeleted = true (does not remove document)', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      let savedData: any = null;
      const existingProduct = {
        _id: 'prod1',
        name: 'Rose',
        category: catId,
        isDeleted: false,
        save: jest.fn().mockImplementation(function () {
          savedData = { ...this };
          return Promise.resolve(this);
        }),
      };

      productModel.findById.mockResolvedValue(existingProduct);
      categoryModel.findByIdAndUpdate.mockResolvedValue({});

      await service.delete('prod1');

      expect(existingProduct.isDeleted).toBe(true);
      expect(existingProduct.save).toHaveBeenCalled();
    });

    it('decrements category productsCount on soft-delete', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = {
        _id: 'prod1',
        name: 'Rose',
        category: catId,
        isDeleted: false,
        save: jest.fn().mockResolvedValue({}),
      };

      productModel.findById.mockResolvedValue(existingProduct);
      categoryModel.findByIdAndUpdate.mockResolvedValue({});

      await service.delete('prod1');

      expect(categoryModel.findByIdAndUpdate).toHaveBeenCalledWith(catId, {
        $inc: { productsCount: -1 },
      });
    });

    it('returns { success: true } on successful soft-delete', async () => {
      const catId = makeObjectId('aaaa00000000000000000001');
      const existingProduct = {
        _id: 'prod1',
        name: 'Rose',
        category: catId,
        isDeleted: false,
        save: jest.fn().mockResolvedValue({}),
      };

      productModel.findById.mockResolvedValue(existingProduct);
      categoryModel.findByIdAndUpdate.mockResolvedValue({});

      const result = await service.delete('prod1');

      expect(result).toEqual({ success: true });
    });
  });
});
