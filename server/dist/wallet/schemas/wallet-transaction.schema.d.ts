import { Document, Types } from 'mongoose';
export type WalletTransactionDocument = WalletTransaction & Document;
export declare class WalletTransaction {
    userId: Types.ObjectId;
    amount: number;
    type: string;
    description: string;
    orderId?: Types.ObjectId;
}
export declare const WalletTransactionSchema: import("mongoose").Schema<WalletTransaction, import("mongoose").Model<WalletTransaction, any, any, any, Document<unknown, any, WalletTransaction, any, {}> & WalletTransaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WalletTransaction, Document<unknown, {}, import("mongoose").FlatRecord<WalletTransaction>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<WalletTransaction> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
