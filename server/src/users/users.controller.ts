import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../decorators/get-user.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /users/me
   * Returns the current authenticated user's profile.
   * Requirement: Req 12.3
   */
  @Get('me')
  async getProfile(@GetUser() user: any) {
    return this.usersService.getProfile(user._id);
  }

  /**
   * PATCH /users/me
   * Updates the current user's name and/or phone.
   * Requirement: Req 12.3
   */
  @Patch('me')
  async updateProfile(
    @GetUser() user: any,
    @Body() updateDto: { name?: string; phone?: string },
  ) {
    return this.usersService.updateProfile(user._id, updateDto);
  }

  /**
   * POST /users/me/avatar
   * Uploads a new avatar image to Cloudinary and updates the user record.
   * Requirement: Req 12.3
   */
  @Post('me/avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(
    @GetUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.updateAvatar(user._id, file);
  }
}
