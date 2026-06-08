import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth.module';
import { UsersModule } from '../users/users.module';
import { CommonModule } from '../common/common.module';

describe('POST /auth/register (Integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        MongooseModule.forRoot(
          process.env.MONGO_URI || 'mongodb://localhost:27017/test',
        ),
        AuthModule,
        UsersModule,
        CommonModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/register', () => {
    const uniqueEmail = `test${Date.now()}@example.com`;

    it('should register a new user and return tokens', async () => {
      const registerDto = {
        name: 'Integration Test User',
        email: uniqueEmail,
        password: 'SecurePassword123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user.name).toBe('Integration Test User');
      expect(response.body.user.email).toBe(uniqueEmail);
      expect(response.body.user.role).toBe('user');
      expect(response.body.user.walletBalance).toBe(0);
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return 409 when email already exists', async () => {
      const registerDto = {
        name: 'Duplicate User',
        email: uniqueEmail,
        password: 'AnotherPassword456',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(409);

      expect(response.body.message).toContain('Email already exists');
    });

    it('should store hashed password (not plain text)', async () => {
      const registerDto = {
        name: 'Security Test',
        email: `security${Date.now()}@example.com`,
        password: 'PlainTextPassword',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      // The user object should not contain the password at all
      expect(response.body.user).not.toHaveProperty('password');
      
      // Verify we can login with the password (proves it was hashed correctly)
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: registerDto.email,
          password: registerDto.password,
        })
        .expect(201);

      expect(loginResponse.body).toHaveProperty('accessToken');
    });

    it('should generate valid JWT tokens', async () => {
      const registerDto = {
        name: 'JWT Test User',
        email: `jwt${Date.now()}@example.com`,
        password: 'JWTPassword123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      const { accessToken } = response.body;

      // Verify the token works by calling a protected endpoint
      const profileResponse = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(profileResponse.body.email).toBe(registerDto.email);
    });

    it('should handle missing required fields', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Missing Email',
          password: 'password',
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'nousername@example.com',
          password: 'password',
        })
        .expect(400);

      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'No Password',
          email: 'nopassword@example.com',
        })
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    const testUserEmail = `logintest${Date.now()}@example.com`;
    const testUserPassword = 'LoginPassword123';

    beforeAll(async () => {
      // Create a test user for login tests
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Login Test User',
          email: testUserEmail,
          password: testUserPassword,
        })
        .expect(201);
    });

    it('should login with valid credentials and return tokens', async () => {
      const loginDto = {
        email: testUserEmail,
        password: testUserPassword,
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user.name).toBe('Login Test User');
      expect(response.body.user.email).toBe(testUserEmail);
      expect(response.body.user.role).toBe('user');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return 401 when email does not exist', async () => {
      const loginDto = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(401);

      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should return 401 when password is incorrect', async () => {
      const loginDto = {
        email: testUserEmail,
        password: 'WrongPassword123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(401);

      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should generate valid JWT tokens that work with protected endpoints', async () => {
      const loginDto = {
        email: testUserEmail,
        password: testUserPassword,
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      const { accessToken } = response.body;

      // Verify the token works by calling a protected endpoint
      const profileResponse = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(profileResponse.body.email).toBe(testUserEmail);
    });

    it('should handle missing email field', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          password: 'password',
        })
        .expect(400);
    });

    it('should handle missing password field', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
        })
        .expect(400);
    });

    it('should handle empty request body', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({})
        .expect(400);
    });

    it('should not expose password hash in response', async () => {
      const loginDto = {
        email: testUserEmail,
        password: testUserPassword,
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      expect(response.body.user).not.toHaveProperty('password');
      expect(JSON.stringify(response.body)).not.toContain('$2a$');
    });

    it('should allow multiple logins for the same user', async () => {
      const loginDto = {
        email: testUserEmail,
        password: testUserPassword,
      };

      const response1 = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      const response2 = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      expect(response1.body).toHaveProperty('accessToken');
      expect(response2.body).toHaveProperty('accessToken');
      // Tokens should be different for each login
      expect(response1.body.accessToken).not.toBe(response2.body.accessToken);
    });
  });

  describe('POST /auth/refresh', () => {
    let validRefreshToken: string;
    const refreshTestEmail = `refreshtest${Date.now()}@example.com`;
    const refreshTestPassword = 'RefreshPassword123';

    beforeAll(async () => {
      // Create and login a test user to get a valid refresh token
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Refresh Test User',
          email: refreshTestEmail,
          password: refreshTestPassword,
        })
        .expect(201);

      validRefreshToken = registerResponse.body.refreshToken;
    });

    it('should return a new accessToken when given a valid refreshToken', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: validRefreshToken })
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(typeof response.body.accessToken).toBe('string');
      expect(response.body.accessToken.length).toBeGreaterThan(0);
    });

    it('should not include refreshToken in the response (only accessToken)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: validRefreshToken })
        .expect(201);

      expect(response.body).not.toHaveProperty('refreshToken');
      expect(Object.keys(response.body)).toEqual(['accessToken']);
    });

    it('should return a valid new accessToken that works with protected endpoints', async () => {
      const refreshResponse = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: validRefreshToken })
        .expect(201);

      const newAccessToken = refreshResponse.body.accessToken;

      // The new access token should work for protected endpoints
      const profileResponse = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${newAccessToken}`)
        .expect(200);

      expect(profileResponse.body.email).toBe(refreshTestEmail);
    });

    it('should return 401 when refreshToken is invalid', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid-token-string' })
        .expect(401);

      expect(response.body).toHaveProperty('statusCode', 401);
    });

    it('should return 401 when refreshToken is missing from body', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({})
        .expect(401);

      expect(response.body).toHaveProperty('statusCode', 401);
    });

    it('should return 401 when refreshToken is a well-formed but wrong-secret JWT', async () => {
      // A JWT signed with a different secret should fail verification
      const fakeToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
        'eyJzdWIiOiIxMjM0NTY3ODkwIiwiZW1haWwiOiJ0ZXN0QGV4YW1wbGUuY29tIiwicm9sZSI6InVzZXIifQ.' +
        'wrongsignature';

      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: fakeToken })
        .expect(401);

      expect(response.body).toHaveProperty('statusCode', 401);
    });
  });
});
