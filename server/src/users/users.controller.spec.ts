import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

describe('UsersController - GET /users/me', () => {
  let controller: UsersController;
  let usersService: UsersService;

  const mockUsersService = {
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    updateAvatar: jest.fn(),
  };

  const mockUser = {
    _id: 'user-id-123',
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '9876543210',
    avatar: 'https://cloudinary.com/avatar.jpg',
    role: 'user',
    walletBalance: 250,
  };

  const mockProfileResponse = {
    id: 'user-id-123',
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '9876543210',
    avatar: 'https://cloudinary.com/avatar.jpg',
    role: 'user',
    walletBalance: 250,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getProfile (GET /users/me)', () => {
    it('should return the current user profile', async () => {
      mockUsersService.getProfile.mockResolvedValue(mockProfileResponse);

      const result = await controller.getProfile(mockUser);

      expect(usersService.getProfile).toHaveBeenCalledWith(mockUser._id);
      expect(result).toEqual(mockProfileResponse);
    });

    it('should return profile with all required fields', async () => {
      mockUsersService.getProfile.mockResolvedValue(mockProfileResponse);

      const result = await controller.getProfile(mockUser);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('phone');
      expect(result).toHaveProperty('avatar');
      expect(result).toHaveProperty('role');
      expect(result).toHaveProperty('walletBalance');
    });

    it('should return profile with correct user data', async () => {
      mockUsersService.getProfile.mockResolvedValue(mockProfileResponse);

      const result = await controller.getProfile(mockUser);

      expect(result.id).toBe('user-id-123');
      expect(result.name).toBe('Jane Doe');
      expect(result.email).toBe('jane@example.com');
      expect(result.role).toBe('user');
      expect(result.walletBalance).toBe(250);
    });

    it('should return profile with optional fields as undefined when not set', async () => {
      const minimalProfileResponse = {
        id: 'user-id-456',
        name: 'Minimal User',
        email: 'minimal@example.com',
        phone: undefined,
        avatar: undefined,
        role: 'user',
        walletBalance: 0,
      };

      mockUsersService.getProfile.mockResolvedValue(minimalProfileResponse);

      const result = await controller.getProfile({ _id: 'user-id-456' });

      expect(result.phone).toBeUndefined();
      expect(result.avatar).toBeUndefined();
      expect(result.walletBalance).toBe(0);
    });
  });

  describe('updateProfile (PATCH /users/me)', () => {
    it('should update and return the user profile', async () => {
      const updateDto = { name: 'Updated Name', phone: '1234567890' };
      const updatedProfile = { ...mockProfileResponse, name: 'Updated Name', phone: '1234567890' };

      mockUsersService.updateProfile.mockResolvedValue(updatedProfile);

      const result = await controller.updateProfile(mockUser, updateDto);

      expect(usersService.updateProfile).toHaveBeenCalledWith(mockUser._id, updateDto);
      expect(result.name).toBe('Updated Name');
      expect(result.phone).toBe('1234567890');
    });

    it('should update only name when only name is provided', async () => {
      const updateDto = { name: 'New Name Only' };
      const updatedProfile = { ...mockProfileResponse, name: 'New Name Only' };

      mockUsersService.updateProfile.mockResolvedValue(updatedProfile);

      const result = await controller.updateProfile(mockUser, updateDto);

      expect(usersService.updateProfile).toHaveBeenCalledWith(mockUser._id, { name: 'New Name Only' });
      expect(result.name).toBe('New Name Only');
    });
  });

  describe('uploadAvatar (POST /users/me/avatar)', () => {
    it('should upload avatar and return updated profile', async () => {
      const mockFile = {
        originalname: 'avatar.jpg',
        buffer: Buffer.from('fake-image-data'),
        mimetype: 'image/jpeg',
      } as Express.Multer.File;

      const updatedProfile = {
        ...mockProfileResponse,
        avatar: 'https://cloudinary.com/new-avatar.jpg',
      };

      mockUsersService.updateAvatar.mockResolvedValue(updatedProfile);

      const result = await controller.uploadAvatar(mockUser, mockFile);

      expect(usersService.updateAvatar).toHaveBeenCalledWith(mockUser._id, mockFile);
      expect(result.avatar).toBe('https://cloudinary.com/new-avatar.jpg');
    });
  });
});
