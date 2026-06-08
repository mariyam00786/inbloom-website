import { Controller, Get, Post, Put, Delete, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

/**
 * Handles all address CRUD operations for authenticated users.
 * All endpoints are scoped to the requesting user's _id (req.user._id).
 * Requirement: Req 12.4
 */
@Controller('users/me/addresses')
@UseGuards(JwtAuthGuard)
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  /**
   * GET /users/me/addresses
   * Returns all addresses belonging to the authenticated user.
   */
  @Get()
  async getAddresses(@GetUser() user: any) {
    return this.addressesService.findAll(user._id);
  }

  /**
   * POST /users/me/addresses
   * Creates a new address for the authenticated user.
   * If this is the first address, it is automatically set as default.
   */
  @Post()
  async createAddress(@GetUser() user: any, @Body() createAddressDto: CreateAddressDto) {
    return this.addressesService.create(user._id, createAddressDto);
  }

  /**
   * PUT /users/me/addresses/:id
   * Updates an existing address owned by the authenticated user.
   * Throws 404 if the address doesn't exist or belongs to another user.
   */
  @Put(':id')
  async updateAddress(
    @GetUser() user: any,
    @Param('id') id: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.addressesService.update(user._id, id, updateAddressDto);
  }

  /**
   * DELETE /users/me/addresses/:id
   * Deletes an address owned by the authenticated user.
   * If the deleted address was the default, another address is promoted to default.
   * Throws 404 if the address doesn't exist or belongs to another user.
   */
  @Delete(':id')
  async deleteAddress(@GetUser() user: any, @Param('id') id: string) {
    return this.addressesService.delete(user._id, id);
  }

  /**
   * PATCH /users/me/addresses/:id/default
   * Sets the specified address as the default, unsetting the previous default first.
   * Throws 404 if the address doesn't exist or belongs to another user.
   */
  @Patch(':id/default')
  async setDefaultAddress(@GetUser() user: any, @Param('id') id: string) {
    return this.addressesService.setDefault(user._id, id);
  }
}
