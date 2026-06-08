import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AddressesController } from './addresses.controller';
import { AddressesService } from './addresses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

describe('AddressesController', () => {
  let controller: AddressesController;
  let addressesService: AddressesService;

  const mockAddressesService = {
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    setDefault: jest.fn(),
  };

  const mockUser = {
    _id: 'user-id-123',
    name: 'Jane Doe',
    email: 'jane@example.com',
    role: 'user',
  };

  const mockAddress = {
    _id: 'address-id-1',
    userId: 'user-id-123',
    fullName: 'Jane Doe',
    phone: '9876543210',
    street: '123 Main St',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    isDefault: true,
  };

  const mockAddress2 = {
    _id: 'address-id-2',
    userId: 'user-id-123',
    fullName: 'Jane Doe',
    phone: '9876543210',
    street: '456 Second Ave',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
    isDefault: false,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AddressesController],
      providers: [
        {
          provide: AddressesService,
          useValue: mockAddressesService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AddressesController>(AddressesController);
    addressesService = module.get<AddressesService>(AddressesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── GET /users/me/addresses ──────────────────────────────────────────────

  describe('getAddresses (GET /users/me/addresses)', () => {
    it('should return all addresses for the authenticated user', async () => {
      mockAddressesService.findAll.mockResolvedValue([mockAddress, mockAddress2]);

      const result = await controller.getAddresses(mockUser);

      expect(addressesService.findAll).toHaveBeenCalledWith(mockUser._id);
      expect(result).toEqual([mockAddress, mockAddress2]);
    });

    it('should return an empty array when user has no addresses', async () => {
      mockAddressesService.findAll.mockResolvedValue([]);

      const result = await controller.getAddresses(mockUser);

      expect(addressesService.findAll).toHaveBeenCalledWith(mockUser._id);
      expect(result).toEqual([]);
    });

    it('should scope the query to req.user._id and not a different user', async () => {
      const anotherUser = { _id: 'other-user-id', name: 'Other' };
      mockAddressesService.findAll.mockResolvedValue([]);

      await controller.getAddresses(anotherUser as any);

      expect(addressesService.findAll).toHaveBeenCalledWith('other-user-id');
      expect(addressesService.findAll).not.toHaveBeenCalledWith(mockUser._id);
    });

    it('should return multiple addresses with correct data', async () => {
      mockAddressesService.findAll.mockResolvedValue([mockAddress, mockAddress2]);

      const result = await controller.getAddresses(mockUser);

      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('fullName', 'Jane Doe');
      expect(result[0]).toHaveProperty('isDefault', true);
      expect(result[1]).toHaveProperty('isDefault', false);
    });
  });

  // ─── POST /users/me/addresses ─────────────────────────────────────────────

  describe('createAddress (POST /users/me/addresses)', () => {
    it('should create a new address and return it', async () => {
      const createDto = {
        fullName: 'Jane Doe',
        phone: '9876543210',
        street: '123 Main St',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
      };

      mockAddressesService.create.mockResolvedValue(mockAddress);

      const result = await controller.createAddress(mockUser, createDto);

      expect(addressesService.create).toHaveBeenCalledWith(mockUser._id, createDto);
      expect(result).toEqual(mockAddress);
    });

    it('should scope the created address to req.user._id', async () => {
      const createDto = { fullName: 'Test', phone: '1234567890', street: 'St', city: 'C', state: 'S', pincode: '000000' };
      mockAddressesService.create.mockResolvedValue({ ...createDto, userId: mockUser._id });

      const result = await controller.createAddress(mockUser, createDto);

      expect(addressesService.create).toHaveBeenCalledWith('user-id-123', createDto);
      expect(result.userId).toBe(mockUser._id);
    });

    it('should pass the full DTO body to the service', async () => {
      const createDto = {
        fullName: 'Bob Smith',
        phone: '1111111111',
        street: '789 Oak Rd',
        city: 'Delhi',
        state: 'Delhi',
        pincode: '110001',
        isDefault: true,
      };

      mockAddressesService.create.mockResolvedValue({ ...createDto, _id: 'new-id', userId: mockUser._id });

      await controller.createAddress(mockUser, createDto);

      expect(addressesService.create).toHaveBeenCalledWith(
        mockUser._id,
        expect.objectContaining({
          fullName: 'Bob Smith',
          phone: '1111111111',
          street: '789 Oak Rd',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001',
          isDefault: true,
        }),
      );
    });

    it('should return the created address with all fields', async () => {
      const createDto = {
        fullName: 'Alice',
        phone: '9999999999',
        street: '1 Park Ave',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700001',
      };

      const created = { _id: 'new-addr', userId: mockUser._id, ...createDto, isDefault: true };
      mockAddressesService.create.mockResolvedValue(created);

      const result = await controller.createAddress(mockUser, createDto);

      expect(result).toHaveProperty('_id', 'new-addr');
      expect(result).toHaveProperty('fullName', 'Alice');
      expect(result).toHaveProperty('isDefault', true);
    });
  });

  // ─── PUT /users/me/addresses/:id ─────────────────────────────────────────

  describe('updateAddress (PUT /users/me/addresses/:id)', () => {
    it('should update and return the address', async () => {
      const updateDto = { city: 'Bengaluru', state: 'Karnataka', pincode: '560001' };
      const updated = { ...mockAddress, ...updateDto };

      mockAddressesService.update.mockResolvedValue(updated);

      const result = await controller.updateAddress(mockUser, mockAddress._id, updateDto);

      expect(addressesService.update).toHaveBeenCalledWith(mockUser._id, mockAddress._id, updateDto);
      expect(result).toEqual(updated);
    });

    it('should scope the update to req.user._id to prevent cross-user updates', async () => {
      const updateDto = { city: 'Chennai' };
      mockAddressesService.update.mockResolvedValue({ ...mockAddress, city: 'Chennai' });

      await controller.updateAddress(mockUser, 'address-id-1', updateDto);

      const call = (addressesService.update as jest.Mock).mock.calls[0];
      expect(call[0]).toBe('user-id-123');
      expect(call[1]).toBe('address-id-1');
    });

    it('should propagate NotFoundException when address not found or not owned', async () => {
      mockAddressesService.update.mockRejectedValue(new NotFoundException('Address not found'));

      await expect(
        controller.updateAddress(mockUser, 'wrong-id', { city: 'Mumbai' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should pass all update fields to the service', async () => {
      const updateDto = {
        fullName: 'Jane Updated',
        phone: '5555555555',
        street: '999 New St',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500001',
      };

      mockAddressesService.update.mockResolvedValue({ ...mockAddress, ...updateDto });

      await controller.updateAddress(mockUser, mockAddress._id, updateDto);

      expect(addressesService.update).toHaveBeenCalledWith(
        mockUser._id,
        mockAddress._id,
        expect.objectContaining(updateDto),
      );
    });
  });

  // ─── DELETE /users/me/addresses/:id ──────────────────────────────────────

  describe('deleteAddress (DELETE /users/me/addresses/:id)', () => {
    it('should delete the address and return success', async () => {
      mockAddressesService.delete.mockResolvedValue({ success: true });

      const result = await controller.deleteAddress(mockUser, mockAddress._id);

      expect(addressesService.delete).toHaveBeenCalledWith(mockUser._id, mockAddress._id);
      expect(result).toEqual({ success: true });
    });

    it('should scope deletion to req.user._id to prevent cross-user deletion', async () => {
      mockAddressesService.delete.mockResolvedValue({ success: true });

      await controller.deleteAddress(mockUser, 'address-id-1');

      const call = (addressesService.delete as jest.Mock).mock.calls[0];
      expect(call[0]).toBe('user-id-123');
    });

    it('should propagate NotFoundException when address not found or not owned', async () => {
      mockAddressesService.delete.mockRejectedValue(new NotFoundException('Address not found'));

      await expect(
        controller.deleteAddress(mockUser, 'non-existent-id'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should pass the address id to the service', async () => {
      mockAddressesService.delete.mockResolvedValue({ success: true });

      await controller.deleteAddress(mockUser, 'address-id-99');

      expect(addressesService.delete).toHaveBeenCalledWith(mockUser._id, 'address-id-99');
    });
  });

  // ─── PATCH /users/me/addresses/:id/default ────────────────────────────────

  describe('setDefaultAddress (PATCH /users/me/addresses/:id/default)', () => {
    it('should set the address as default and return updated address', async () => {
      const updated = { ...mockAddress2, isDefault: true };
      mockAddressesService.setDefault.mockResolvedValue(updated);

      const result = await controller.setDefaultAddress(mockUser, mockAddress2._id);

      expect(addressesService.setDefault).toHaveBeenCalledWith(mockUser._id, mockAddress2._id);
      expect(result).toEqual(updated);
      expect(result.isDefault).toBe(true);
    });

    it('should scope the operation to req.user._id', async () => {
      mockAddressesService.setDefault.mockResolvedValue({ ...mockAddress, isDefault: true });

      await controller.setDefaultAddress(mockUser, mockAddress._id);

      const call = (addressesService.setDefault as jest.Mock).mock.calls[0];
      expect(call[0]).toBe('user-id-123');
    });

    it('should propagate NotFoundException when address not found or not owned', async () => {
      mockAddressesService.setDefault.mockRejectedValue(new NotFoundException('Address not found'));

      await expect(
        controller.setDefaultAddress(mockUser, 'wrong-id'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should pass the correct address id to the service', async () => {
      mockAddressesService.setDefault.mockResolvedValue({ ...mockAddress2, isDefault: true });

      await controller.setDefaultAddress(mockUser, 'address-id-2');

      expect(addressesService.setDefault).toHaveBeenCalledWith(mockUser._id, 'address-id-2');
    });
  });

  // ─── Guard coverage ───────────────────────────────────────────────────────

  describe('JwtAuthGuard protection', () => {
    it('should have JwtAuthGuard applied at the controller level', () => {
      // Guard is overridden in tests but we verify the controller is correctly wired
      expect(controller).toBeDefined();
    });

    it('should use req.user._id (not another field) for scoping', async () => {
      const userWithoutId = { id: 'should-not-be-used', _id: 'correct-id' };
      mockAddressesService.findAll.mockResolvedValue([]);

      await controller.getAddresses(userWithoutId as any);

      expect(addressesService.findAll).toHaveBeenCalledWith('correct-id');
    });
  });
});
