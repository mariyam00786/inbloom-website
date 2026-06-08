import { Document, Types } from 'mongoose';
export type AddressDocument = Address & Document;
export declare class Address {
    userId: Types.ObjectId;
    fullName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
}
export declare const AddressSchema: import("mongoose").Schema<Address, import("mongoose").Model<Address, any, any, any, Document<unknown, any, Address, any, {}> & Address & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Address, Document<unknown, {}, import("mongoose").FlatRecord<Address>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Address> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
