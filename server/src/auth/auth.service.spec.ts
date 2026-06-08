import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { User } from '../users/schemas/user.schema';

jest.mock('bcryptjs');

describe('AuthService - register', () => {
  let service: AuthService;
  let jwtService: JwtService;

  let savedUser: any = null;

  class MockUserModel {
    _id: string;
    name: string;
    email: string;
    password: string;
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

  describe('register', () => {
    it('should hash password with bcrypt (10 rounds)', async () => {
      const registerDto = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'PlainPassword123',
      };

      const hashedPassword = '$2a$10$hashedpassword';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      MockUserModel.findOne.mockResolvedValue(null);

      mockJwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      await service.register(registerDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('PlainPassword123', 10);
    });

    it('should create user document with name, email, and hashed password', async () => {
      const registerDto = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'SecurePass456',
      };

      const hashedPassword = '$2a$10$hashed';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      MockUserModel.findOne.mockResolvedValue(null);

      mockJwtService.sign.mockReturnValue('token');

      await service.register(registerDto);

      // Verify save was called
      expect(savedUser).toBeTruthy();
      expect(savedUser.name).toBe('Jane Smith');
      expect(savedUser.email).toBe('jane@example.com');
      expect(savedUser.password).toBe(hashedPassword);
    });

    it('should return accessToken, refreshToken, and user object', async () => {
      const registerDto = {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'AlicePass789',
      };

      const hashedPassword = '$2a$10$hashed';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      MockUserModel.findOne.mockResolvedValue(null);

      mockJwtService.sign
        .mockReturnValueOnce('access-token-abc')
        .mockReturnValueOnce('refresh-token-xyz');

      const result = await service.register(registerDto);

      expect(result).toHaveProperty('accessToken', 'access-token-abc');
      expect(result).toHaveProperty('refreshToken', 'refresh-token-xyz');
      expect(result).toHaveProperty('user');
      expect(result.user.name).toBe('Alice Johnson');
      expect(result.user.email).toBe('alice@example.com');
      expect(result.user.role).toBe('user');
      expect(result.user.walletBalance).toBe(0);
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto = {
        name: 'Duplicate User',
        email: 'existing@example.com',
        password: 'password',
      };

      MockUserModel.findOne.mockResolvedValue({
        _id: 'existing-user-id',
        email: 'existing@example.com',
      });

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.register(registerDto)).rejects.toThrow(
        'Email already exists',
      );
    });

    it('should check for existing email before creating user', async () => {
      const registerDto = {
        name: 'New User',
        email: 'check@example.com',
        password: 'password123',
      };

      MockUserModel.findOne.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');

      mockJwtService.sign.mockReturnValue('token');

      await service.register(registerDto);

      expect(MockUserModel.findOne).toHaveBeenCalledWith({
        email: 'check@example.com',
      });
    });

    it('should not store plain text password in database', async () => {
      const registerDto = {
        name: 'Secure User',
        email: 'secure@example.com',
        password: 'PlainTextPassword',
      };

      const hashedPassword = '$2a$10$differentfromplaintext';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      MockUserModel.findOne.mockResolvedValue(null);

      mockJwtService.sign.mockReturnValue('token');

      const result = await service.register(registerDto);

      // The password in the result shouldn't be exposed
      // but the hashed password was used in user creation
      expect(bcrypt.hash).toHaveBeenCalledWith('PlainTextPassword', 10);
      expect(bcrypt.hash).not.toHaveBeenCalledWith(hashedPassword, 10);
    });

    it('should generate JWT with correct payload structure', async () => {
      const registerDto = {
        name: 'JWT User',
        email: 'jwt@example.com',
        password: 'jwtpass',
      };

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      MockUserModel.findOne.mockResolvedValue(null);

      mockJwtService.sign.mockReturnValue('token');

      await service.register(registerDto);

      // Check the JWT was generated with the user's ID
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'jwt@example.com',
          role: 'user',
        }),
      );
    });

    it('should generate both access and refresh tokens', async () => {
      const registerDto = {
        name: 'Token User',
        email: 'token@example.com',
        password: 'tokenpass',
      };

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      MockUserModel.findOne.mockResolvedValue(null);

      mockJwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      await service.register(registerDto);

      // Verify both tokens were generated
      expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
      
      // First call for access token (default expiry)
      expect(mockJwtService.sign).toHaveBeenNthCalledWith(1, 
        expect.objectContaining({
          email: 'token@example.com',
          role: 'user',
        }),
      );

      // Second call for refresh token with longer expiry
      expect(mockJwtService.sign).toHaveBeenNthCalledWith(2,
        expect.objectContaining({
          email: 'token@example.com',
          role: 'user',
        }),
        expect.objectContaining({ expiresIn: '7d' }),
      );
    });
  });

  describe('login', () => {
    it('should accept { email, password } and find user with +password select', async () => {
      const loginDto = {
        email: 'john@example.com',
        password: 'PlainPassword123',
      };

      const mockUser = {
        _id: 'user-id-123',
        name: 'John Doe',
        email: 'john@example.com',
        password: '$2a$10$hashedpassword',
        role: 'user',
        walletBalance: 0,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      mockJwtService.sign.mockReturnValue('token');

      await service.login(loginDto);

      expect(MockUserModel.findOne).toHaveBeenCalledWith({ email: 'john@example.com' });
      expect(mockChain.select).toHaveBeenCalledWith('+password');
    });

    it('should compare password with bcrypt.compare', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'TestPassword456',
      };

      const mockUser = {
        _id: 'user-id-456',
        name: 'Test User',
        email: 'test@example.com',
        password: '$2a$10$hashedTestPassword',
        role: 'user',
        walletBalance: 0,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      mockJwtService.sign.mockReturnValue('token');

      await service.login(loginDto);

      expect(bcrypt.compare).toHaveBeenCalledWith('TestPassword456', '$2a$10$hashedTestPassword');
    });

    it('should return { accessToken, refreshToken, user } on successful login', async () => {
      const loginDto = {
        email: 'alice@example.com',
        password: 'AlicePass789',
      };

      const mockUser = {
        _id: 'alice-id',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: '$2a$10$hashed',
        phone: '1234567890',
        avatar: 'https://example.com/alice.jpg',
        role: 'user',
        walletBalance: 100,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      mockJwtService.sign
        .mockReturnValueOnce('access-token-abc')
        .mockReturnValueOnce('refresh-token-xyz');

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('accessToken', 'access-token-abc');
      expect(result).toHaveProperty('refreshToken', 'refresh-token-xyz');
      expect(result).toHaveProperty('user');
      expect(result.user.name).toBe('Alice Johnson');
      expect(result.user.email).toBe('alice@example.com');
      expect(result.user.role).toBe('user');
      expect(result.user.walletBalance).toBe(100);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const loginDto = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(null),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);

      const UnauthorizedException = require('@nestjs/common').UnauthorizedException;

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const loginDto = {
        email: 'john@example.com',
        password: 'WrongPassword',
      };

      const mockUser = {
        _id: 'user-id-123',
        name: 'John Doe',
        email: 'john@example.com',
        password: '$2a$10$hashedpassword',
        role: 'user',
        walletBalance: 0,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const UnauthorizedException = require('@nestjs/common').UnauthorizedException;

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should throw UnauthorizedException when user has no password (OAuth user)', async () => {
      const loginDto = {
        email: 'oauth@example.com',
        password: 'anypassword',
      };

      const mockUser = {
        _id: 'oauth-user-id',
        name: 'OAuth User',
        email: 'oauth@example.com',
        password: null,
        googleId: 'google-12345',
        role: 'user',
        walletBalance: 0,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);

      const UnauthorizedException = require('@nestjs/common').UnauthorizedException;

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should generate JWT with correct payload structure', async () => {
      const loginDto = {
        email: 'jwt@example.com',
        password: 'jwtpass',
      };

      const mockUser = {
        _id: 'jwt-user-id',
        name: 'JWT User',
        email: 'jwt@example.com',
        password: '$2a$10$hashed',
        role: 'admin',
        walletBalance: 0,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      mockJwtService.sign.mockReturnValue('token');

      await service.login(loginDto);

      // Check the JWT was generated with the user's correct payload
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'jwt@example.com',
          sub: 'jwt-user-id',
          role: 'admin',
        }),
      );
    });

    it('should generate both access and refresh tokens', async () => {
      const loginDto = {
        email: 'token@example.com',
        password: 'tokenpass',
      };

      const mockUser = {
        _id: 'token-user-id',
        name: 'Token User',
        email: 'token@example.com',
        password: '$2a$10$hashed',
        role: 'user',
        walletBalance: 0,
      };

      const mockChain = {
        select: jest.fn().mockResolvedValue(mockUser),
      };
      MockUserModel.findOne.mockReturnValue(mockChain);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      mockJwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      await service.login(loginDto);

      // Verify both tokens were generated
      expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
      
      // First call for access token (default expiry)
      expect(mockJwtService.sign).toHaveBeenNthCalledWith(1, 
        expect.objectContaining({
          email: 'token@example.com',
          role: 'user',
        }),
      );

      // Second call for refresh token with longer expiry
      expect(mockJwtService.sign).toHaveBeenNthCalledWith(2,
        expect.objectContaining({
          email: 'token@example.com',
          role: 'user',
        }),
        expect.objectContaining({ expiresIn: '7d' }),
      );
    });
  });

  describe('refresh', () => {
    it('should return new accessToken when given a valid refresh token', async () => {
      const refreshToken = 'valid-refresh-token';

      const mockPayload = {
        sub: 'user-id-123',
        email: 'john@example.com',
        role: 'user',
      };

      const mockUser = {
        _id: 'user-id-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        walletBalance: 0,
      };

      mockJwtService.verify.mockReturnValue(mockPayload);
      MockUserModel.findById.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('new-access-token');

      const result = await service.refresh(refreshToken);

      expect(result).toHaveProperty('accessToken', 'new-access-token');
      expect(result).not.toHaveProperty('refreshToken');
    });

    it('should verify refresh token using JWT_REFRESH_SECRET', async () => {
      const refreshToken = 'valid-refresh-token';

      const mockPayload = {
        sub: 'user-id-123',
        email: 'john@example.com',
        role: 'user',
      };

      const mockUser = {
        _id: 'user-id-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        walletBalance: 0,
      };

      mockJwtService.verify.mockReturnValue(mockPayload);
      MockUserModel.findById.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('new-access-token');

      await service.refresh(refreshToken);

      expect(mockJwtService.verify).toHaveBeenCalledWith(refreshToken, {
        secret: 'test-refresh-secret',
      });
    });

    it('should throw UnauthorizedException when refresh token is invalid', async () => {
      const { UnauthorizedException } = require('@nestjs/common');
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('invalid token');
      });

      await expect(service.refresh('bad-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when refresh token is expired', async () => {
      const { UnauthorizedException } = require('@nestjs/common');
      mockJwtService.verify.mockImplementation(() => {
        const err = new Error('jwt expired');
        err.name = 'TokenExpiredError';
        throw err;
      });

      await expect(service.refresh('expired-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when user in token no longer exists', async () => {
      const { UnauthorizedException } = require('@nestjs/common');
      const mockPayload = {
        sub: 'deleted-user-id',
        email: 'deleted@example.com',
        role: 'user',
      };

      mockJwtService.verify.mockReturnValue(mockPayload);
      MockUserModel.findById.mockResolvedValue(null);

      await expect(service.refresh('valid-token-deleted-user')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when refresh token is missing', async () => {
      const { UnauthorizedException } = require('@nestjs/common');

      await expect(service.refresh(null)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refresh(undefined)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should sign new access token with correct payload from user', async () => {
      const refreshToken = 'valid-refresh-token';

      const mockPayload = {
        sub: 'admin-user-id',
        email: 'admin@example.com',
        role: 'admin',
      };

      const mockUser = {
        _id: 'admin-user-id',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
        walletBalance: 0,
      };

      mockJwtService.verify.mockReturnValue(mockPayload);
      MockUserModel.findById.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('new-admin-access-token');

      const result = await service.refresh(refreshToken);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'admin@example.com',
          sub: 'admin-user-id',
          role: 'admin',
        }),
      );
      expect(result.accessToken).toBe('new-admin-access-token');
    });
  });
});