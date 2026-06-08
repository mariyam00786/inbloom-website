import { Model } from 'mongoose';
import { CouponDocument } from './schemas/coupon.schema';
export declare class CouponsService {
    private couponModel;
    constructor(couponModel: Model<CouponDocument>);
    validateCoupon(code: string, subtotal: number): Promise<any>;
    incrementUsage(code: string): Promise<void>;
}
