import { Model } from 'mongoose';
import { Address, AddressDocument } from './schemas/address.schema';
export declare class AddressesService {
    private addressModel;
    constructor(addressModel: Model<AddressDocument>);
    findAll(userId: string): Promise<Address[]>;
    create(userId: string, createAddressDto: any): Promise<Address>;
    update(userId: string, id: string, updateAddressDto: any): Promise<Address>;
    delete(userId: string, id: string): Promise<any>;
    setDefault(userId: string, id: string): Promise<Address>;
}
