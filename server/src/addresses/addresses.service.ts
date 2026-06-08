import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Address, AddressDocument } from './schemas/address.schema';

@Injectable()
export class AddressesService {
  constructor(
    @InjectModel(Address.name) private addressModel: Model<AddressDocument>,
  ) {}

  async findAll(userId: string): Promise<Address[]> {
    return this.addressModel.find({ userId: new Types.ObjectId(userId) }).exec();
  }

  async create(userId: string, createAddressDto: any): Promise<Address> {
    const addressCount = await this.addressModel.countDocuments({ userId: new Types.ObjectId(userId) });
    const isDefault = addressCount === 0 ? true : !!createAddressDto.isDefault;

    if (isDefault) {
      await this.addressModel.updateMany(
        { userId: new Types.ObjectId(userId) },
        { $set: { isDefault: false } },
      );
    }

    const newAddress = new this.addressModel({
      ...createAddressDto,
      userId: new Types.ObjectId(userId),
      isDefault,
    });

    return newAddress.save();
  }

  async update(userId: string, id: string, updateAddressDto: any): Promise<Address> {
    const address = await this.addressModel.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    if (updateAddressDto.isDefault) {
      await this.addressModel.updateMany(
        { userId: new Types.ObjectId(userId), _id: { $ne: id } },
        { $set: { isDefault: false } },
      );
    }

    return this.addressModel
      .findByIdAndUpdate(id, { $set: updateAddressDto }, { new: true })
      .exec();
  }

  async delete(userId: string, id: string): Promise<any> {
    const address = await this.addressModel.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    const wasDefault = address.isDefault;
    await this.addressModel.findByIdAndDelete(id).exec();

    // If we deleted the default address, make another address default if available
    if (wasDefault) {
      const remainingAddress = await this.addressModel.findOne({ userId: new Types.ObjectId(userId) });
      if (remainingAddress) {
        remainingAddress.isDefault = true;
        await remainingAddress.save();
      }
    }

    return { success: true };
  }

  async setDefault(userId: string, id: string): Promise<Address> {
    const address = await this.addressModel.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    await this.addressModel.updateMany(
      { userId: new Types.ObjectId(userId) },
      { $set: { isDefault: false } },
    );

    address.isDefault = true;
    return address.save();
  }
}
