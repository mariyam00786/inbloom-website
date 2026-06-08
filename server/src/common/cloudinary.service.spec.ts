import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CloudinaryService } from './cloudinary.service';
import { v2 as cloudinary } from 'cloudinary';
import { PassThrough } from 'stream';

// Mock cloudinary
jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      upload_stream: jest.fn(),
    },
  },
}));

describe('CloudinaryService', () => {
  let service: CloudinaryService;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config: Record<string, string> = {
        CLOUDINARY_CLOUD_NAME: 'test-cloud-name',
        CLOUDINARY_API_KEY: 'test-api-key',
        CLOUDINARY_API_SECRET: 'test-api-secret',
      };
      return config[key];
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CloudinaryService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<CloudinaryService>(CloudinaryService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should configure cloudinary with credentials from ConfigService', () => {
      expect(cloudinary.config).toHaveBeenCalledWith({
        cloud_name: 'test-cloud-name',
        api_key: 'test-api-key',
        api_secret: 'test-api-secret',
      });
    });

    it('should retrieve CLOUDINARY_CLOUD_NAME from ConfigService', () => {
      expect(configService.get).toHaveBeenCalledWith('CLOUDINARY_CLOUD_NAME');
    });

    it('should retrieve CLOUDINARY_API_KEY from ConfigService', () => {
      expect(configService.get).toHaveBeenCalledWith('CLOUDINARY_API_KEY');
    });

    it('should retrieve CLOUDINARY_API_SECRET from ConfigService', () => {
      expect(configService.get).toHaveBeenCalledWith('CLOUDINARY_API_SECRET');
    });
  });

  describe('uploadImage', () => {
    const createMockFile = (buffer?: Buffer): Express.Multer.File => ({
      fieldname: 'image',
      originalname: 'test-image.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      buffer: buffer ?? Buffer.from('fake-image-data'),
      size: buffer ? buffer.length : 15,
      stream: null,
      destination: '',
      filename: '',
      path: '',
    });

    /**
     * Helper to mock cloudinary.uploader.upload_stream.
     * Returns a PassThrough stream (which is both Readable and Writable)
     * and fires the callback immediately with the given result or error.
     */
    function mockUploadStream(error: Error | null, result: { secure_url: string } | null) {
      (cloudinary.uploader.upload_stream as jest.Mock).mockImplementation(
        (_options: unknown, callback: (err: Error | null, result: any) => void) => {
          const passThrough = new PassThrough();
          // Invoke the callback after the stream is set up
          process.nextTick(() => callback(error, result));
          return passThrough;
        }
      );
    }

    it('should return a Promise<string>', () => {
      mockUploadStream(null, {
        secure_url: 'https://res.cloudinary.com/test/image/upload/v123/rose_ivy_flowers/test.jpg',
      });

      const result = service.uploadImage(createMockFile());
      expect(result).toBeInstanceOf(Promise);
    });

    it('should upload image to cloudinary with folder "rose_ivy_flowers"', async () => {
      const mockSecureUrl = 'https://res.cloudinary.com/test/image/upload/v123/rose_ivy_flowers/test.jpg';
      mockUploadStream(null, { secure_url: mockSecureUrl });

      await service.uploadImage(createMockFile());

      expect(cloudinary.uploader.upload_stream).toHaveBeenCalledWith(
        { folder: 'rose_ivy_flowers' },
        expect.any(Function)
      );
    });

    it('should resolve with secure_url on successful upload', async () => {
      const mockSecureUrl = 'https://res.cloudinary.com/test/image/upload/v123/rose_ivy_flowers/test.jpg';
      mockUploadStream(null, { secure_url: mockSecureUrl });

      const result = await service.uploadImage(createMockFile());
      expect(result).toBe(mockSecureUrl);
    });

    it('should reject with error on failed upload', async () => {
      const mockError = new Error('Cloudinary upload failed');
      mockUploadStream(mockError, null);

      await expect(service.uploadImage(createMockFile())).rejects.toThrow('Cloudinary upload failed');
    });

    it('should handle empty file buffer', async () => {
      const mockSecureUrl = 'https://res.cloudinary.com/test/image/upload/v123/rose_ivy_flowers/empty.jpg';
      mockUploadStream(null, { secure_url: mockSecureUrl });

      const result = await service.uploadImage(createMockFile(Buffer.from('')));
      expect(result).toBe(mockSecureUrl);
    });

    it('should handle large file buffers', async () => {
      const mockSecureUrl = 'https://res.cloudinary.com/test/image/upload/v123/rose_ivy_flowers/large.jpg';
      mockUploadStream(null, { secure_url: mockSecureUrl });

      const result = await service.uploadImage(createMockFile(Buffer.alloc(5 * 1024 * 1024)));
      expect(result).toBe(mockSecureUrl);
    });

    it('should handle network/connection errors from cloudinary', async () => {
      const networkError = new Error('ECONNREFUSED');
      mockUploadStream(networkError, null);

      await expect(service.uploadImage(createMockFile())).rejects.toThrow('ECONNREFUSED');
    });

    it('should call upload_stream exactly once per uploadImage call', async () => {
      const mockSecureUrl = 'https://res.cloudinary.com/test/image/upload/v123/rose_ivy_flowers/test.jpg';
      mockUploadStream(null, { secure_url: mockSecureUrl });

      await service.uploadImage(createMockFile());

      expect(cloudinary.uploader.upload_stream).toHaveBeenCalledTimes(1);
    });
  });
});
