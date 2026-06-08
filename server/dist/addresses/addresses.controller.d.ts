import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
export declare class AddressesController {
    private readonly addressesService;
    constructor(addressesService: AddressesService);
    getAddresses(user: any): Promise<import("./schemas/address.schema").Address[]>;
    createAddress(user: any, createAddressDto: CreateAddressDto): Promise<import("./schemas/address.schema").Address>;
    updateAddress(user: any, id: string, updateAddressDto: UpdateAddressDto): Promise<import("./schemas/address.schema").Address>;
    deleteAddress(user: any, id: string): Promise<any>;
    setDefaultAddress(user: any, id: string): Promise<import("./schemas/address.schema").Address>;
}
