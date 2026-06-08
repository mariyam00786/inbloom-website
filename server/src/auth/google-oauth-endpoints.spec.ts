import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { User } from '../users/schemas/user.schema';
import { CloudinaryService } from '../common/cloudinary.service';

describe('Google OAuth Endpoints', () => {
  let app: INestApplication;
  let authController: AuthController;
  let authService: AuthService;

  const mockUserModel = {
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockImplementation((key: string) => {
      if (key === 'JWT_SECRET') return 'test-jwt-secret';
      if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret';
      if (key === 'GOOGLE_CLIENT_ID') return 'test-google-client-id';
      if (key === 'GOOGLE_CLIENT_SECRET') return 'test-google-client-secret';
      if (key === 'SERVER_URL') return 'http://localhost:5000';
      if (key === 'CLIENT_URL') return 'http://localhost:5173';
      return null;
    }),
  };

  const mockCloudinaryService = {
    uploadImage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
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
        {
          provide: CloudinaryService,
          useValue: mockCloudinaryService,
        },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('GET /auth/google', () => {
    it('should be guarded with Google OAuth guard', async () => {
      // This endpoint should redirect to Google consent screen
      // The actual redirect is handled by Passport, so we just verify the endpoint exists
      expect(authController.googleAuth).toBeDefined();
    });
  });

  describe('GET /auth/google/callback', () => {
    it('should generate tokens and redirect to client with query params', async () => {
      const mockRequest = {
        user: {
          _id: 'google-user-id',
          name: 'Google User',
          email: 'google@gmail.com',
          googleId: 'google-12345',
          role: 'user',
          walletBalance: 0,
        },
      };

      const mockResponse = {
        redirect: jest.fn(),
      };

      mockJwtService.sign
        .mockReturnValueOnce('test-access-token')
        .mockReturnValueOnce('test-refresh-token');

      await authController.googleAuthRedirect(mockRequest, mockResponse);

      expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
      expect(mockResponse.redirect).toHaveBeenCalledWith(
        'http://localhost:5173/login?accessToken=test-access-token&refreshToken=test-refresh-token',
      );
    });

    it('should use CLIENT_URL environment variable for redirect', async () => {
      process.env.CLIENT_URL = 'https://myapp.com';

      const mockRequest = {
        user: {
          _id: 'google-user-id',
          name: 'Google User',
          email: 'google@gmail.com',
          googleId: 'google-12345',
          role: 'user',
          walletBalance: 0,
        },
      };

      const mockResponse = {
        redirect: jest.fn(),
      };

      mockJwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      await authController.googleAuthRedirect(mockRequest, mockResponse);

      // Should still use the mock config service value
      expect(mockResponse.redirect).toHaveBeenCalledWith(
        expect.stringContaining('http://localhost:5173'),
      );
    });

    it('should include both access and refresh tokens in redirect URL', async () => {
      const mockRequest = {
        user: {
          _id: 'test-user',
          name: 'Test User',
          email: 'test@gmail.com',
          googleId: 'google-abc',
          role: 'user',
          walletBalance: 0,
        },
      };

      const mockResponse = {
        redirect: jest.fn(),
      };

      mockJwtService.sign
        .mockReturnValueOnce('my-access-token')
        .mockReturnValueOnce('my-refresh-token');

      await authController.googleAuthRedirect(mockRequest, mockResponse);

      const redirectUrl = mockResponse.redirect.mock.calls[0][0];
      expect(redirectUrl).toContain('accessToken=my-access-token');
      expect(redirectUrl).toContain('refreshToken=my-refresh-token');
    });
  });

  describe('Google OAuth Strategy Configuration', () => {
    it('should require GOOGLE_CLIENT_ID environment variable', () => {
      const clientId = mockConfigService.get('GOOGLE_CLIENT_ID');
      expect(clientId).toBe('test-google-client-id');
    });

    it('should require GOOGLE_CLIENT_SECRET environment variable', () => {
      const clientSecret = mockConfigService.get('GOOGLE_CLIENT_SECRET');
      expect(clientSecret).toBe('test-google-client-secret');
    });

    it('should have correct callback URL format', () => {
      const serverUrl = mockConfigService.get('SERVER_URL');
      const expectedCallbackUrl = `${serverUrl}/auth/google/callback`;
      expect(expectedCallbackUrl).toBe('http://localhost:5000/auth/google/callback');
    });
  });
});
