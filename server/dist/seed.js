"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const mongoose_1 = __importStar(require("mongoose"));
const bcrypt = __importStar(require("bcrypt"));
const UserSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String },
    phone: { type: String },
    avatar: { type: String },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    walletBalance: { type: Number, default: 0 },
    googleId: { type: String },
}, { timestamps: true });
const UserModel = (0, mongoose_1.model)('User', UserSchema);
const CategorySchema = new mongoose_1.Schema({
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String },
    productsCount: { type: Number, default: 0 },
}, { timestamps: true });
const CategoryModel = (0, mongoose_1.model)('Category', CategorySchema);
const ProductSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    stock: { type: Number, default: 0 },
    category: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Category' },
    images: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    careGuide: { type: String },
    tags: { type: [String], default: [] },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true });
const ProductModel = (0, mongoose_1.model)('Product', ProductSchema);
const CouponSchema = new mongoose_1.Schema({
    code: { type: String, required: true, unique: true, uppercase: true },
    discountPercent: { type: Number, required: true, min: 1, max: 100 },
    maxUses: { type: Number, default: 100 },
    usedCount: { type: Number, default: 0 },
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });
const CouponModel = (0, mongoose_1.model)('Coupon', CouponSchema);
const ReviewSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Product', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    isVerifiedPurchase: { type: Boolean, default: false },
}, { timestamps: true });
ReviewSchema.index({ userId: 1, productId: 1 }, { unique: true });
const ReviewModel = (0, mongoose_1.model)('Review', ReviewSchema);
async function seed() {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        throw new Error('MONGO_URI is not defined in .env');
    }
    console.log('Connecting to MongoDB…');
    await mongoose_1.default.connect(mongoUri);
    console.log('Connected.');
    console.log('\nClearing existing data…');
    await Promise.all([
        UserModel.deleteMany({}),
        CategoryModel.deleteMany({}),
        ProductModel.deleteMany({}),
        CouponModel.deleteMany({}),
        ReviewModel.deleteMany({}),
    ]);
    console.log('Collections cleared.');
    console.log('\nSeeding categories…');
    const categoryData = [
        {
            name: 'Bouquets',
            slug: 'bouquets',
            image: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800',
            productsCount: 4,
        },
        {
            name: 'Single Flowers',
            slug: 'single-flowers',
            image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=800',
            productsCount: 4,
        },
        {
            name: 'Plants',
            slug: 'plants',
            image: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=800',
            productsCount: 4,
        },
        {
            name: 'Gifts',
            slug: 'gifts',
            image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800',
            productsCount: 4,
        },
    ];
    const createdCategories = await CategoryModel.insertMany(categoryData);
    const catMap = {};
    for (const cat of createdCategories) {
        catMap[cat.slug] = cat._id;
    }
    console.log(`Created ${createdCategories.length} categories.`);
    console.log('\nSeeding products…');
    const productData = [
        {
            name: 'Classic Rose Bouquet',
            slug: 'classic-rose-bouquet',
            description: 'A breathtaking arrangement of two dozen premium red roses, hand-tied with a satin ribbon. Each stem is carefully selected for its deep crimson hue and intoxicating fragrance.',
            price: 1299,
            originalPrice: 1599,
            stock: 15,
            category: catMap['bouquets'],
            images: [
                'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?w=800',
                'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800',
            ],
            isFeatured: true,
            careGuide: 'Re-cut stems at a 45° angle before placing in fresh, cool water. Change water every two days and keep away from direct sunlight and heat vents.',
            tags: ['roses', 'romantic', 'anniversary', 'red'],
        },
        {
            name: 'Pastel Meadow Bouquet',
            slug: 'pastel-meadow-bouquet',
            description: `A rustic mix of pastel carnations, wild hydrangeas, and delicate baby's breath wrapped in kraft paper. Brings the charm of a summer meadow indoors.`,
            price: 1899,
            originalPrice: 2199,
            stock: 8,
            category: catMap['bouquets'],
            images: ['https://images.unsplash.com/photo-1596436889106-be35e843f974?w=800'],
            isFeatured: false,
            careGuide: 'Keep away from direct drafts and sunlight. Mist the leaves lightly every morning to maintain freshness.',
            tags: ['pastel', 'wildflowers', 'rustic', 'carnations'],
        },
        {
            name: 'White Lily Whisper',
            slug: 'white-lily-whisper',
            description: 'Fragrant oriental white lilies nestled alongside fresh eucalyptus sprigs, wrapped in ivory tissue paper. A sophisticated gift for any occasion.',
            price: 1499,
            originalPrice: 1799,
            stock: 12,
            category: catMap['bouquets'],
            images: ['https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=800'],
            isFeatured: false,
            careGuide: 'Lilies prefer bright, indirect light. Remove pollen-bearing stamens to prevent fabric stains. Keep in a clean vase with fresh water.',
            tags: ['lilies', 'elegant', 'white', 'fragrant'],
        },
        {
            name: 'Sunlight Radiance',
            slug: 'sunlight-radiance',
            description: 'A cheerful bundle of golden sunflowers and bright daisy accents that radiates warmth. Perfect for birthdays, get-well wishes, or simply brightening a room.',
            price: 999,
            originalPrice: 1199,
            stock: 20,
            category: catMap['bouquets'],
            images: ['https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=800'],
            isFeatured: false,
            careGuide: 'Sunflowers are thirsty! Keep the vase filled with water and top up daily. Tall, clear vases provide the best support for heavy stems.',
            tags: ['sunflowers', 'daisies', 'cheerful', 'birthday'],
        },
        {
            name: 'Premium Red Rose Stem',
            slug: 'premium-red-rose-stem',
            description: 'A single, extra-large crimson rose with deep velvety petals and a long, sturdy stem. The quintessential romantic gesture — simple, classic, and unforgettable.',
            price: 299,
            originalPrice: 349,
            stock: 50,
            category: catMap['single-flowers'],
            images: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800'],
            isFeatured: true,
            careGuide: 'Recut the stem immediately upon receiving and place in warm water mixed with flower food. Replace water every two days.',
            tags: ['rose', 'single', 'red', 'romantic'],
        },
        {
            name: 'Golden Orchid Stem',
            slug: 'golden-orchid-stem',
            description: 'An elegant long-stem orchid with gold-hued blooms that express refined luxury. Each flower is individually inspected for perfect symmetry and vibrant colouring.',
            price: 699,
            originalPrice: 799,
            stock: 15,
            category: catMap['single-flowers'],
            images: ['https://images.unsplash.com/photo-1533038590840-1cde6e668a91?w=800'],
            isFeatured: false,
            careGuide: 'Mist the flowers lightly every other day. Orchids absorb moisture through ambient humidity. Keep away from cold drafts.',
            tags: ['orchid', 'exotic', 'luxury', 'stem'],
        },
        {
            name: 'Blue Hydrangea Bloom',
            slug: 'blue-hydrangea-bloom',
            description: `One dense, fluffy globe of ocean-blue hydrangea petals showcasing nature's most striking hue. A bold single-stem statement for modern interiors.`,
            price: 499,
            originalPrice: 599,
            stock: 10,
            category: catMap['single-flowers'],
            images: ['https://images.unsplash.com/photo-1508784932217-26c71ab40e69?w=800'],
            isFeatured: false,
            careGuide: 'Hydrangeas love water. If the head begins to droop, submerge the entire flower in a bowl of cool water for 30 minutes to revive it.',
            tags: ['hydrangea', 'blue', 'single', 'statement'],
        },
        {
            name: 'Pink Peony Perfection',
            slug: 'pink-peony-perfection',
            description: 'A luxurious pink peony bud that slowly unfurls into breathtaking layers of petals over several days. A living work of art that transforms as it blooms.',
            price: 599,
            originalPrice: 699,
            stock: 25,
            category: catMap['single-flowers'],
            images: ['https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800'],
            isFeatured: false,
            careGuide: 'Provide warm, indirect light to encourage blooming. Keep out of cold drafts. Peonies have a natural, sweet fragrance — no need for added sprays.',
            tags: ['peony', 'pink', 'spring', 'luxurious'],
        },
        {
            name: 'Fiddle Leaf Fig',
            slug: 'fiddle-leaf-fig',
            description: 'An architectural interior plant with large, glossy, fiddle-shaped leaves presented in a hand-painted ceramic pot. A favourite of interior designers worldwide.',
            price: 2499,
            originalPrice: 2999,
            stock: 5,
            category: catMap['plants'],
            images: ['https://images.unsplash.com/photo-1597055181300-e3633a207518?w=800'],
            isFeatured: true,
            careGuide: 'Water only when the top 2 cm of soil feels dry. Wipe leaves with a damp cloth monthly to remove dust and improve light absorption. Avoid moving the plant once settled.',
            tags: ['fiddle-leaf', 'fig', 'indoor', 'statement-plant'],
        },
        {
            name: 'Monstera Deliciosa',
            slug: 'monstera-deliciosa',
            description: 'The iconic Swiss-cheese plant with dramatic, split tropical leaves. A bold, low-maintenance choice that brings lush jungle vibes to any space.',
            price: 1199,
            originalPrice: 1499,
            stock: 10,
            category: catMap['plants'],
            images: ['https://images.unsplash.com/photo-1545241047-6083a3684587?w=800'],
            isFeatured: false,
            careGuide: 'Place in medium to bright indirect light. Water every 1–2 weeks, allowing soil to partly dry out between waterings. Wipe leaves to keep them glossy.',
            tags: ['monstera', 'tropical', 'indoor', 'statement-plant'],
        },
        {
            name: 'Snake Plant Zeylanica',
            slug: 'snake-plant-zeylanica',
            description: 'The virtually indestructible air-purifying plant with striking vertical sword-like leaves edged in silver. Thrives on neglect — ideal for busy plant parents.',
            price: 699,
            originalPrice: 899,
            stock: 30,
            category: catMap['plants'],
            images: ['https://images.unsplash.com/photo-1496861083958-175bb1bd5702?w=800'],
            isFeatured: false,
            careGuide: 'Water once every 3–4 weeks in winter and once every 2 weeks in summer. Tolerates low light. Avoid overwatering — the most common mistake.',
            tags: ['snake-plant', 'air-purifier', 'beginner-friendly', 'low-maintenance'],
        },
        {
            name: 'Velvet Calathea',
            slug: 'velvet-calathea',
            description: `A stunning prayer plant with deep purple leaf undersides and intricate green patterns on top. The leaves fold upward at night — nature's own sunset ritual.`,
            price: 899,
            originalPrice: 1099,
            stock: 12,
            category: catMap['plants'],
            images: ['https://images.unsplash.com/photo-1604762524889-3e2fcc145683?w=800'],
            isFeatured: false,
            careGuide: 'Likes consistently moist soil and high humidity. Use distilled or filtered water only — tap water minerals can cause leaf browning. Keep in warm, indirect light.',
            tags: ['calathea', 'prayer-plant', 'foliage', 'humidity-loving'],
        },
        {
            name: 'Scented Candle Set',
            slug: 'scented-candle-set',
            description: 'Three hand-poured soy-wax luxury candles in a gift box, infused with rose, vanilla orchid, and fresh sage fragrances. A sensory escape in every flame.',
            price: 1199,
            originalPrice: 1499,
            stock: 18,
            category: catMap['gifts'],
            images: ['https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800'],
            isFeatured: true,
            careGuide: 'Trim the wick to 6 mm before each lighting. Never burn for more than 4 hours at a stretch. Keep away from drafts for an even, clean burn.',
            tags: ['candles', 'aromatherapy', 'soy-wax', 'gift-set'],
        },
        {
            name: 'Artisanal Ceramic Vase',
            slug: 'artisanal-ceramic-vase',
            description: 'An individually hand-thrown ceramic vase with a warm sand-texture matte glaze. Each piece is unique — slight variations in form and colour are a testament to its handcrafted origin.',
            price: 1599,
            originalPrice: 1999,
            stock: 6,
            category: catMap['gifts'],
            images: ['https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800'],
            isFeatured: false,
            careGuide: 'Hand wash only with mild detergent. Wipe dry immediately after washing. Not suitable for dishwashers or microwaves.',
            tags: ['ceramic', 'vase', 'handmade', 'home-decor'],
        },
        {
            name: 'Rosewater Spa Kit',
            slug: 'rosewater-spa-kit',
            description: 'A premium self-care box containing a 100 ml rosewater facial mist, a botanical sugar scrub, and a pure rose essential oil roller. Indulge in a luxurious spa ritual at home.',
            price: 2199,
            originalPrice: 2499,
            stock: 15,
            category: catMap['gifts'],
            images: ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800'],
            isFeatured: false,
            careGuide: 'Store essential oils in a cool, dark place away from direct sunlight. For external use only. Patch test before full application.',
            tags: ['spa', 'rosewater', 'essential-oils', 'self-care'],
        },
        {
            name: 'Gourmet Chocolate Box',
            slug: 'gourmet-chocolate-box',
            description: 'An artisanal collection of 16 handcrafted luxury truffles infused with edible floral nectars — rose, lavender, violet, and jasmine. Presented in a keepsake ribbon-tied box.',
            price: 899,
            originalPrice: 999,
            stock: 20,
            category: catMap['gifts'],
            images: ['https://images.unsplash.com/photo-1549007994-cb92ca813b72?w=800'],
            isFeatured: false,
            careGuide: 'Best enjoyed at 16–18 °C. Store away from strong odours and direct light. Consume within 21 days of delivery for peak flavour.',
            tags: ['chocolate', 'gourmet', 'truffles', 'floral'],
        },
    ];
    const createdProducts = await ProductModel.insertMany(productData);
    console.log(`Created ${createdProducts.length} products.`);
    console.log('\nSeeding users…');
    const [adminPasswordHash, testPasswordHash] = await Promise.all([
        bcrypt.hash('Admin@123', 10),
        bcrypt.hash('Test@123', 10),
    ]);
    const adminUser = await UserModel.create({
        name: 'rose&ivy Admin',
        email: 'admin@antigravity.com',
        password: adminPasswordHash,
        role: 'admin',
        walletBalance: 0,
    });
    const testUser = await UserModel.create({
        name: 'Lily Green',
        email: 'test@example.com',
        password: testPasswordHash,
        role: 'user',
        walletBalance: 500,
    });
    console.log(`Created users: ${adminUser.email} (admin), ${testUser.email} (test)`);
    console.log('\nSeeding coupons…');
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
    await CouponModel.insertMany([
        {
            code: 'BLOOM10',
            discountPercent: 10,
            maxUses: 100,
            usedCount: 0,
            validUntil: oneYearFromNow,
            isActive: true,
        },
        {
            code: 'FLOWERS20',
            discountPercent: 20,
            maxUses: 50,
            usedCount: 0,
            validUntil: oneYearFromNow,
            isActive: true,
        },
    ]);
    console.log('Created coupons: BLOOM10 (10%), FLOWERS20 (20%)');
    console.log('\nSeeding reviews…');
    const firstProduct = createdProducts[0];
    const fakeUserIds = [
        testUser._id,
        new mongoose_1.default.Types.ObjectId(),
        new mongoose_1.default.Types.ObjectId(),
    ];
    await ReviewModel.insertMany([
        {
            userId: fakeUserIds[0],
            productId: firstProduct._id,
            rating: 5,
            comment: 'Absolutely stunning roses! Very fragrant and fresh — they lasted over a week in the vase. Will definitely order again.',
            isVerifiedPurchase: false,
        },
        {
            userId: fakeUserIds[1],
            productId: firstProduct._id,
            rating: 4,
            comment: 'Lovely packaging and presentation. The roses are a deep, velvety red and were beautifully arranged.',
            isVerifiedPurchase: false,
        },
        {
            userId: fakeUserIds[2],
            productId: firstProduct._id,
            rating: 5,
            comment: 'Wonderful arrangement — the silk ribbon tie adds a truly luxurious touch. Perfect anniversary gift!',
            isVerifiedPurchase: false,
        },
    ]);
    await ProductModel.findByIdAndUpdate(firstProduct._id, {
        $set: { avgRating: 4.7, reviewCount: 3 },
    });
    console.log('Created 3 reviews on "Classic Rose Bouquet".');
    console.log('\n✅ Seeding complete!');
    console.log('   Admin:  admin@antigravity.com / Admin@123');
    console.log('   User:   test@example.com / Test@123');
    console.log('   Coupons: BLOOM10, FLOWERS20');
    await mongoose_1.default.disconnect();
}
seed().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map