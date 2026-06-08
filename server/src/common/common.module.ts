import { Module, Global } from '@nestjs/common';
import { CloudinaryService } from './cloudinary.service';
import { EmailService } from './email.service';

@Global()
@Module({
  providers: [CloudinaryService, EmailService],
  exports: [CloudinaryService, EmailService],
})
export class CommonModule {}
