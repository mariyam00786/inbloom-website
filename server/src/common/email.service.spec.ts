import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';
import * as nodemailer from 'nodemailer';

// Mock nodemailer
jest.mock('nodemailer');

describe('EmailService', () => {
  let service: EmailService;
  let configService: ConfigService;
  let mockSendMail: jest.Mock;

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config: Record<string, string> = {
        EMAIL_USER: 'test@gmail.com',
        EMAIL_PASS: 'test-app-password',
        CLIENT_URL: 'http://localhost:5173',
      };
      return config[key];
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    mockSendMail = jest.fn().mockResolvedValue({ messageId: 'test-message-id' });

    (nodemailer.createTransport as jest.Mock).mockReturnValue({
      sendMail: mockSendMail,
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should create nodemailer transporter with Gmail SMTP configuration', () => {
      expect(nodemailer.createTransport).toHaveBeenCalledWith({
        service: 'gmail',
        auth: {
          user: 'test@gmail.com',
          pass: 'test-app-password',
        },
      });
    });

    it('should retrieve EMAIL_USER from ConfigService', () => {
      expect(configService.get).toHaveBeenCalledWith('EMAIL_USER');
    });

    it('should retrieve EMAIL_PASS from ConfigService', () => {
      expect(configService.get).toHaveBeenCalledWith('EMAIL_PASS');
    });
  });

  describe('sendOrderConfirmation', () => {
    const mockUser = {
      name: 'John Doe',
      email: 'john@example.com',
    };

    const mockOrder = {
      _id: '507f1f77bcf86cd799439011',
      items: [
        { name: 'Red Rose Bouquet', quantity: 2, price: 1499 },
        { name: 'Tulip Arrangement', quantity: 1, price: 999 },
      ],
      subtotal: 3997,
      discount: 400,
      deliveryCharge: 0,
      totalAmount: 3597,
      deliveryAddress: {
        fullName: 'John Doe',
        street: '123 Main St',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        phone: '+91-9876543210',
      },
    };

    it('should return a Promise<void>', () => {
      const result = service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);
      expect(result).toBeInstanceOf(Promise);
    });

    it('should send email with correct sender, recipient, and subject', async () => {
      await service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);

      expect(mockSendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: '"rose&ivy" <test@gmail.com>',
          to: 'john@example.com',
          subject: 'Order Confirmed - rose&ivy',
        }),
      );
    });

    it('should include HTML content with order summary', async () => {
      await service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('rose&ivy');
      expect(callArgs.html).toContain('John Doe');
      expect(callArgs.html).toContain('Red Rose Bouquet x 2');
      expect(callArgs.html).toContain('507f1f77bcf86cd799439011');
    });

    it('should include subtotal, discount, delivery charge, and total in email', async () => {
      await service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('₹3997');
      expect(callArgs.html).toContain('₹400');
      expect(callArgs.html).toContain('₹0');
      expect(callArgs.html).toContain('₹3597');
    });

    it('should include delivery address in email', async () => {
      await service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('123 Main St');
      expect(callArgs.html).toContain('Mumbai');
      expect(callArgs.html).toContain('Maharashtra');
      expect(callArgs.html).toContain('400001');
      expect(callArgs.html).toContain('+91-9876543210');
    });

    it('should include Track Your Order button linking to CLIENT_URL/orders', async () => {
      await service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('http://localhost:5173/orders');
      expect(callArgs.html).toContain('Track Your Order');
    });

    it('should handle orders without discount', async () => {
      const orderWithoutDiscount = { ...mockOrder, discount: 0 };
      await service.sendOrderConfirmation('john@example.com', orderWithoutDiscount, mockUser);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toBeDefined();
    });

    it('should handle user without name', async () => {
      const userWithoutName = { ...mockUser, name: '' };
      await service.sendOrderConfirmation('john@example.com', mockOrder, userWithoutName);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('Valued Customer');
    });

    it('should call sendMail exactly once', async () => {
      await service.sendOrderConfirmation('john@example.com', mockOrder, mockUser);
      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });

    it('should propagate sendMail errors', async () => {
      const mockError = new Error('Failed to send email');
      mockSendMail.mockRejectedValueOnce(mockError);

      await expect(service.sendOrderConfirmation('john@example.com', mockOrder, mockUser)).rejects.toThrow(
        'Failed to send email',
      );
    });
  });

  describe('sendOrderShipped', () => {
    const mockOrder = {
      _id: '507f1f77bcf86cd799439011',
      id: '507f1f77bcf86cd799439011',
    };

    it('should return a Promise<void>', () => {
      const result = service.sendOrderShipped('john@example.com', mockOrder);
      expect(result).toBeInstanceOf(Promise);
    });

    it('should send email with correct sender, recipient, and subject', async () => {
      await service.sendOrderShipped('john@example.com', mockOrder);

      expect(mockSendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: '"rose&ivy" <test@gmail.com>',
          to: 'john@example.com',
          subject: 'Order Shipped - rose&ivy',
        }),
      );
    });

    it('should include HTML content with order ID', async () => {
      await service.sendOrderShipped('john@example.com', mockOrder);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('rose&ivy');
      expect(callArgs.html).toContain('507f1f77bcf86cd799439011');
      expect(callArgs.html).toContain('shipped');
    });

    it('should include View Order Status button linking to CLIENT_URL/orders', async () => {
      await service.sendOrderShipped('john@example.com', mockOrder);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('http://localhost:5173/orders');
      expect(callArgs.html).toContain('View Order Status');
    });

    it('should call sendMail exactly once', async () => {
      await service.sendOrderShipped('john@example.com', mockOrder);
      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });

    it('should propagate sendMail errors', async () => {
      const mockError = new Error('Failed to send email');
      mockSendMail.mockRejectedValueOnce(mockError);

      await expect(service.sendOrderShipped('john@example.com', mockOrder)).rejects.toThrow('Failed to send email');
    });

    it('should handle order with id property instead of _id', async () => {
      const orderWithIdProp = { id: '507f1f77bcf86cd799439011' };
      await service.sendOrderShipped('john@example.com', orderWithIdProp);

      const callArgs = mockSendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('507f1f77bcf86cd799439011');
    });
  });
});
