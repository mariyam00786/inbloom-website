import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { AuthService } from './auth.service';
import { User } from '../users/schemas/user.schema';

describe('AuthService - Google OAuth', () => {
  let service: AuthService;
  let jwtService: JwtService;

  let savedUser: any = null;

  class MockUserModel {
    _id: string;
    name: string;
    email: string;
    password?: string;
    googleId?: string;
    avatar?: string;
    role: string;
    walletBalance: number;
    
    constructor(doc: any) {
      this._id = 'generated-id-' + Math.random();
      Object.assign(this, doc);
      if (!this.role) this.role = 'user';
      if (this.walletBalance === undefined) this.walletBalance = 0;
    }
    
    save = jest.fn().mockImplementation(async function(this: any) {
      savedUser = this;
      return this;
    });
    
    static findOne = jest.fn();
    static findById = jest.fn();
  }

  const mockUserModel: any = MockUserModel;

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockImplementation((key: string) => {
      if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret';
      if (key === 'JWT_SECRET') return 'test-secret';
      if (key === 'GOOGLE_CLIENT_ID') return 'test-google-client-id';
      if (key === 'GOOGLE_CLIENT_SECRET') return 'test-google-client-secret';
      if (key === 'SERVER_URL') return 'http://localhost:5000';
      return null;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);

    // Reset mocks
    jest.clearAllMocks();
    savedUser = null;
  });

  describe('findOrCreateGoogleUser', () => {
    it('should create a new user when Google user does not exist', async () => {
      const googleProfile = {
        id: 'google-id-12345',
        emails: [{ value: 'newuser@gmail.com' }],
        displayName: 'New Google User',
        photos: [{ value: 'https://example.com/photo.jpg' }],
      };

      MockUserModel.findOne.mockResolvedValue(null);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(MockUserModel.findOne).toHaveBeenCalledWith({
        $or: [
          { googleId: 'google-id-12345' },
          { email: 'newuser@gmail.com' },
        ],
      });
      
      expect(savedUser).toBeTruthy();
      expect(savedUser.googleId).toBe('google-id-12345');
      expect(savedUser.email).toBe('newuser@gmail.com');
      expect(savedUser.name).toBe('New Google User');
      expect(savedUser.avatar).toBe('https://example.com/photo.jpg');
      expect(savedUser.role).toBe('user');
      expect(result).toBe(savedUser);
    });

    it('should return existing user when found by googleId', async () => {
      const googleProfile = {
        id: 'existing-google-id',
        emails: [{ value: 'existing@gmail.com' }],
        displayName: 'Existing User',
        photos: [{ value: 'https://example.com/photo.jpg' }],
      };

      const existingUser = {
        _id: 'user-id-123',
        googleId: 'existing-google-id',
        email: 'existing@gmail.com',
        name: 'Existing User',
        avatar: 'https://example.com/old-photo.jpg',
        role: 'user',
        walletBalance: 100,
        save: jest.fn(),
      };

      MockUserModel.findOne.mockResolvedValue(existingUser);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(result).toBe(existingUser);
      expect(existingUser.save).not.toHaveBeenCalled();
    });

    it('should link Google account to existing email-based user', async () => {
      const googleProfile = {
        id: 'new-google-id',
        emails: [{ value: 'existing@example.com' }],
        displayName: 'Existing User',
        photos: [{ value: 'https://example.com/new-photo.jpg' }],
      };

      const existingUser = {
        _id: 'user-id-456',
        email: 'existing@example.com',
        name: 'Existing User',
        password: '$2a$10$hashedpassword',
        role: 'user',
        walletBalance: 50,
        save: jest.fn().mockResolvedValue(true),
      };

      MockUserModel.findOne.mockResolvedValue(existingUser);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(result.googleId).toBe('new-google-id');
      expect(result.avatar).toBe('https://example.com/new-photo.jpg');
      expect(existingUser.save).toHaveBeenCalled();
    });

    it('should not overwrite existing avatar when linking Google account', async () => {
      const googleProfile = {
        id: 'new-google-id',
        emails: [{ value: 'existing@example.com' }],
        displayName: 'Existing User',
        photos: [{ value: 'https://example.com/new-photo.jpg' }],
      };

      const existingUser = {
        _id: 'user-id-789',
        email: 'existing@example.com',
        name: 'Existing User',
        avatar: 'https://example.com/custom-avatar.jpg',
        password: '$2a$10$hashedpassword',
        role: 'user',
        walletBalance: 75,
        save: jest.fn().mockResolvedValue(true),
      };

      MockUserModel.findOne.mockResolvedValue(existingUser);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(result.googleId).toBe('new-google-id');
      expect(result.avatar).toBe('https://example.com/custom-avatar.jpg');
      expect(existingUser.save).toHaveBeenCalled();
    });

    it('should handle profile without photos', async () => {
      const googleProfile = {
        id: 'google-id-no-photo',
        emails: [{ value: 'nophoto@gmail.com' }],
        displayName: 'No Photo User',
        photos: null,
      };

      MockUserModel.findOne.mockResolvedValue(null);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(savedUser).toBeTruthy();
      expect(savedUser.googleId).toBe('google-id-no-photo');
      expect(savedUser.email).toBe('nophoto@gmail.com');
      expect(savedUser.name).toBe('No Photo User');
      expect(savedUser.avatar).toBeUndefined();
    });

    it('should handle profile with empty photos array', async () => {
      const googleProfile = {
        id: 'google-id-empty-photos',
        emails: [{ value: 'emptyphoto@gmail.com' }],
        displayName: 'Empty Photo User',
        photos: [],
      };

      MockUserModel.findOne.mockResolvedValue(null);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(savedUser).toBeTruthy();
      expect(savedUser.avatar).toBeUndefined();
    });

    it('should extract first email from emails array', async () => {
      const googleProfile = {
        id: 'google-id-multi-email',
        emails: [
          { value: 'primary@gmail.com' },
          { value: 'secondary@gmail.com' },
        ],
        displayName: 'Multi Email User',
        photos: null,
      };

      MockUserModel.findOne.mockResolvedValue(null);

      await service.findOrCreateGoogleUser(googleProfile);

      expect(savedUser.email).toBe('primary@gmail.com');
    });

    it('should set default role as user for new Google OAuth users', async () => {
      const googleProfile = {
        id: 'google-id-role-test',
        emails: [{ value: 'roletest@gmail.com' }],
        displayName: 'Role Test User',
        photos: null,
      };

      MockUserModel.findOne.mockResolvedValue(null);

      await service.findOrCreateGoogleUser(googleProfile);

      expect(savedUser.role).toBe('user');
    });

    it('should preserve existing user role when linking Google account', async () => {
      const googleProfile = {
        id: 'new-google-id-admin',
        emails: [{ value: 'admin@example.com' }],
        displayName: 'Admin User',
        photos: null,
      };

      const existingAdminUser = {
        _id: 'admin-id',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        walletBalance: 0,
        save: jest.fn().mockResolvedValue(true),
      };

      MockUserModel.findOne.mockResolvedValue(existingAdminUser);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(result.role).toBe('admin');
      expect(existingAdminUser.save).toHaveBeenCalled();
    });

    it('should set avatar from Google photo when creating new user', async () => {
      const googleProfile = {
        id: 'google-id-with-photo',
        emails: [{ value: 'withphoto@gmail.com' }],
        displayName: 'With Photo User',
        photos: [{ value: 'https://lh3.googleusercontent.com/photo123' }],
      };

      MockUserModel.findOne.mockResolvedValue(null);

      await service.findOrCreateGoogleUser(googleProfile);

      expect(savedUser.avatar).toBe('https://lh3.googleusercontent.com/photo123');
    });

    it('should update avatar when linking Google account if user has no avatar', async () => {
      const googleProfile = {
        id: 'new-google-id',
        emails: [{ value: 'noavatar@example.com' }],
        displayName: 'No Avatar User',
        photos: [{ value: 'https://example.com/google-photo.jpg' }],
      };

      const existingUser = {
        _id: 'user-no-avatar',
        email: 'noavatar@example.com',
        name: 'No Avatar User',
        role: 'user',
        walletBalance: 0,
        save: jest.fn().mockResolvedValue(true),
      };

      MockUserModel.findOne.mockResolvedValue(existingUser);

      const result = await service.findOrCreateGoogleUser(googleProfile);

      expect(result.avatar).toBe('https://example.com/google-photo.jpg');
      expect(existingUser.save).toHaveBeenCalled();
    });
  });

  describe('generateTokens for Google OAuth users', () => {
    it('should generate tokens for Google OAuth user without password', async () => {
      const googleUser = {
        _id: 'google-user-id',
        name: 'Google User',
        email: 'google@gmail.com',
        googleId: 'google-12345',
        role: 'user',
        walletBalance: 0,
      };

      mockJwtService.sign
        .mockReturnValueOnce('access-token-google')
        .mockReturnValueOnce('refresh-token-google');

      const result = await service.generateTokens(googleUser as any);

      expect(result).toHaveProperty('accessToken', 'access-token-google');
      expect(result).toHaveProperty('refreshToken', 'refresh-token-google');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe('google@gmail.com');
    });
  });
});
