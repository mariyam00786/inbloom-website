import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcryptjs';

describe('Users Endpoints (Integration)', () => {
  let app: INestApplication;
  let userModel: Model<UserDocument>;
  let accessToken: string;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    userModel = moduleFixture.get<Model<UserDocument>>(getModelToken(User.name));

    // Create a test user and get a token
    const hashedPassword = await bcrypt.hash('TestPassword123', 10);
    const testUser = await userModel.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: hashedPassword,
      role: 'user',
      walletBalance: 100,
    });
    testUserId = testUser._id.toString();

    // Login to get access token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'TestPassword123',
      });

    accessToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    // Cleanup test user
    await userModel.findByIdAndDelete(testUserId);
    await app.close();
  });

  describe('GET /users/me', () => {
    it('should return the current user profile', async () => {
      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'Test User');
      expect(response.body).toHaveProperty('email', 'testuser@example.com');
      expect(response.body).toHaveProperty('role', 'user');
      expect(response.body).toHaveProperty('walletBalance', 100);
    });

    it('should return 401 when no token is provided', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .expect(401);
    });

    it('should return 401 when invalid token is provided', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('PATCH /users/me', () => {
    it('should update user name and phone', async () => {
      const response = await request(app.getHttpServer())
        .patch('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Updated Name',
          phone: '1234567890',
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Name');
      expect(response.body.phone).toBe('1234567890');
    });

    it('should update only name when phone is not provided', async () => {
      const response = await request(app.getHttpServer())
        .patch('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Name Only Update',
        })
        .expect(200);

      expect(response.body.name).toBe('Name Only Update');
    });

    it('should return 401 when no token is provided', async () => {
      await request(app.getHttpServer())
        .patch('/users/me')
        .send({ name: 'Should Fail' })
        .expect(401);
    });
  });

  describe('POST /users/me/avatar', () => {
    it('should require authentication', async () => {
      await request(app.getHttpServer())
        .post('/users/me/avatar')
        .attach('avatar', Buffer.from('fake-image-data'), 'avatar.jpg')
        .expect(401);
    });

    // Note: Full avatar upload test would require mocking Cloudinary
    // which is beyond the scope of this unit/integration test
  });
});
