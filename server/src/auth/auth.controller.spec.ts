import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController - POST /auth/register', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should accept { name, email, password } and return { accessToken, refreshToken, user }', async () => {
      const registerDto = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123',
      };

      const expectedResult = {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        user: {
          id: 'user-id-123',
          name: 'John Doe',
          email: 'john@example.com',
          phone: undefined,
          avatar: undefined,
          role: 'user',
          walletBalance: 0,
        },
      };

      mockAuthService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(registerDto);

      expect(authService.register).toHaveBeenCalledWith(registerDto);
      expect(result).toEqual(expectedResult);
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(result.user).toHaveProperty('id');
      expect(result.user).toHaveProperty('name', 'John Doe');
      expect(result.user).toHaveProperty('email', 'john@example.com');
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto = {
        name: 'Jane Doe',
        email: 'existing@example.com',
        password: 'password123',
      };

      mockAuthService.register.mockRejectedValue(
        new ConflictException('Email already exists'),
      );

      await expect(controller.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(controller.register(registerDto)).rejects.toThrow(
        'Email already exists',
      );
    });

    it('should handle registration with minimum valid data', async () => {
      const registerDto = {
        name: 'A',
        email: 'a@b.c',
        password: 'pass',
      };

      const expectedResult = {
        accessToken: 'token',
        refreshToken: 'refresh',
        user: {
          id: '123',
          name: 'A',
          email: 'a@b.c',
          phone: undefined,
          avatar: undefined,
          role: 'user',
          walletBalance: 0,
        },
      };

      mockAuthService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(registerDto);

      expect(result).toBeDefined();
      expect(result.user.name).toBe('A');
      expect(result.user.email).toBe('a@b.c');
    });

    it('should create user with role defaulting to "user"', async () => {
      const registerDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'testpass',
      };

      const expectedResult = {
        accessToken: 'token',
        refreshToken: 'refresh',
        user: {
          id: '123',
          name: 'Test User',
          email: 'test@example.com',
          phone: undefined,
          avatar: undefined,
          role: 'user',
          walletBalance: 0,
        },
      };

      mockAuthService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(registerDto);

      expect(result.user.role).toBe('user');
    });

    it('should return user with default walletBalance of 0', async () => {
      const registerDto = {
        name: 'Wallet Test',
        email: 'wallet@example.com',
        password: 'pass123',
      };

      const expectedResult = {
        accessToken: 'token',
        refreshToken: 'refresh',
        user: {
          id: '123',
          name: 'Wallet Test',
          email: 'wallet@example.com',
          phone: undefined,
          avatar: undefined,
          role: 'user',
          walletBalance: 0,
        },
      };

      mockAuthService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(registerDto);

      expect(result.user.walletBalance).toBe(0);
    });
  });

  describe('login', () => {
    it('should accept { email, password } and return { accessToken, refreshToken, user }', async () => {
      const loginDto = {
        email: 'john@example.com',
        password: 'SecurePass123',
      };

      const expectedResult = {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        user: {
          id: 'user-id-123',
          name: 'John Doe',
          email: 'john@example.com',
          phone: '1234567890',
          avatar: 'https://example.com/avatar.jpg',
          role: 'user',
          walletBalance: 0,
        },
      };

      mockAuthService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual(expectedResult);
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(result.user).toHaveProperty('id');
      expect(result.user).toHaveProperty('name', 'John Doe');
      expect(result.user).toHaveProperty('email', 'john@example.com');
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      const loginDto = {
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      };

      const UnauthorizedException = require('@nestjs/common').UnauthorizedException;
      mockAuthService.login.mockRejectedValue(
        new UnauthorizedException('Invalid credentials'),
      );

      await expect(controller.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(controller.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
    });

    it('should handle login with valid user credentials', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'TestPass123',
      };

      const expectedResult = {
        accessToken: 'access-token-xyz',
        refreshToken: 'refresh-token-abc',
        user: {
          id: '456',
          name: 'Test User',
          email: 'test@example.com',
          phone: undefined,
          avatar: undefined,
          role: 'user',
          walletBalance: 0,
        },
      };

      mockAuthService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(loginDto);

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('access-token-xyz');
      expect(result.refreshToken).toBe('refresh-token-abc');
      expect(result.user.email).toBe('test@example.com');
    });

    it('should return user with complete profile information', async () => {
      const loginDto = {
        email: 'fullprofile@example.com',
        password: 'password123',
      };

      const expectedResult = {
        accessToken: 'token',
        refreshToken: 'refresh',
        user: {
          id: '789',
          name: 'Full Profile User',
          email: 'fullprofile@example.com',
          phone: '9876543210',
          avatar: 'https://cloudinary.com/avatar.png',
          role: 'user',
          walletBalance: 500,
        },
      };

      mockAuthService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(loginDto);

      expect(result.user).toHaveProperty('name');
      expect(result.user).toHaveProperty('email');
      expect(result.user).toHaveProperty('phone');
      expect(result.user).toHaveProperty('avatar');
      expect(result.user).toHaveProperty('role');
      expect(result.user).toHaveProperty('walletBalance');
    });
  });

  describe('refresh', () => {
    it('should accept { refreshToken } and return { accessToken }', async () => {
      const refreshToken = 'valid-refresh-token';
      const expectedResult = { accessToken: 'new-access-token' };

      mockAuthService.refresh.mockResolvedValue(expectedResult);

      const result = await controller.refresh(refreshToken);

      expect(authService.refresh).toHaveBeenCalledWith(refreshToken);
      expect(result).toEqual(expectedResult);
      expect(result).toHaveProperty('accessToken', 'new-access-token');
      expect(result).not.toHaveProperty('refreshToken');
    });

    it('should throw UnauthorizedException on invalid refresh token', async () => {
      const { UnauthorizedException } = require('@nestjs/common');
      mockAuthService.refresh.mockRejectedValue(
        new UnauthorizedException('Invalid or expired refresh token'),
      );

      await expect(controller.refresh('bad-token')).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(controller.refresh('bad-token')).rejects.toThrow(
        'Invalid or expired refresh token',
      );
    });

    it('should throw UnauthorizedException on expired refresh token', async () => {
      const { UnauthorizedException } = require('@nestjs/common');
      mockAuthService.refresh.mockRejectedValue(
        new UnauthorizedException('Invalid or expired refresh token'),
      );

      await expect(controller.refresh('expired-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should return only accessToken in the response (not full token set)', async () => {
      const refreshToken = 'valid-refresh-token';
      const expectedResult = { accessToken: 'fresh-access-token' };

      mockAuthService.refresh.mockResolvedValue(expectedResult);

      const result = await controller.refresh(refreshToken);

      expect(Object.keys(result)).toEqual(['accessToken']);
    });
  });
});
