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
exports.AddressesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const address_schema_1 = require("./schemas/address.schema");
let AddressesService = class AddressesService {
    constructor(addressModel) {
        this.addressModel = addressModel;
    }
    async findAll(userId) {
        return this.addressModel.find({ userId: new mongoose_2.Types.ObjectId(userId) }).exec();
    }
    async create(userId, createAddressDto) {
        const addressCount = await this.addressModel.countDocuments({ userId: new mongoose_2.Types.ObjectId(userId) });
        const isDefault = addressCount === 0 ? true : !!createAddressDto.isDefault;
        if (isDefault) {
            await this.addressModel.updateMany({ userId: new mongoose_2.Types.ObjectId(userId) }, { $set: { isDefault: false } });
        }
        const newAddress = new this.addressModel({
            ...createAddressDto,
            userId: new mongoose_2.Types.ObjectId(userId),
            isDefault,
        });
        return newAddress.save();
    }
    async update(userId, id, updateAddressDto) {
        const address = await this.addressModel.findOne({
            _id: id,
            userId: new mongoose_2.Types.ObjectId(userId),
        });
        if (!address) {
            throw new common_1.NotFoundException('Address not found');
        }
        if (updateAddressDto.isDefault) {
            await this.addressModel.updateMany({ userId: new mongoose_2.Types.ObjectId(userId), _id: { $ne: id } }, { $set: { isDefault: false } });
        }
        return this.addressModel
            .findByIdAndUpdate(id, { $set: updateAddressDto }, { new: true })
            .exec();
    }
    async delete(userId, id) {
        const address = await this.addressModel.findOne({
            _id: id,
            userId: new mongoose_2.Types.ObjectId(userId),
        });
        if (!address) {
            throw new common_1.NotFoundException('Address not found');
        }
        const wasDefault = address.isDefault;
        await this.addressModel.findByIdAndDelete(id).exec();
        if (wasDefault) {
            const remainingAddress = await this.addressModel.findOne({ userId: new mongoose_2.Types.ObjectId(userId) });
            if (remainingAddress) {
                remainingAddress.isDefault = true;
                await remainingAddress.save();
            }
        }
        return { success: true };
    }
    async setDefault(userId, id) {
        const address = await this.addressModel.findOne({
            _id: id,
            userId: new mongoose_2.Types.ObjectId(userId),
        });
        if (!address) {
            throw new common_1.NotFoundException('Address not found');
        }
        await this.addressModel.updateMany({ userId: new mongoose_2.Types.ObjectId(userId) }, { $set: { isDefault: false } });
        address.isDefault = true;
        return address.save();
    }
};
exports.AddressesService = AddressesService;
exports.AddressesService = AddressesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(address_schema_1.Address.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], AddressesService);
//# sourceMappingURL=addresses.service.js.map