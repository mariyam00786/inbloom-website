# Users Module

## Overview

The Users Module provides endpoints for managing user profiles in the rose&ivy application. It implements the user profile management features required by Task 17 of the implementation plan.

## Architecture

### Files

- **`users.module.ts`** - Module definition, imports User schema and exports UsersService
- **`users.controller.ts`** - REST API endpoints for user profile management
- **`users.service.ts`** - Business logic for user profile operations
- **`schemas/user.schema.ts`** - Mongoose schema definition for User model
- **`users.controller.spec.ts`** - Unit tests for UsersController
- **`users.integration.spec.ts`** - Integration tests for user endpoints

## API Endpoints

All endpoints require JWT authentication via the `JwtAuthGuard`.

### GET /users/me

Returns the current authenticated user's profile.

**Response:**
```json
{
  "id": "user-id",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "avatar": "https://cloudinary.com/avatar.jpg",
  "role": "user",
  "walletBalance": 500
}
```

### PATCH /users/me

Updates the current user's name and/or phone number.

**Request Body:**
```json
{
  "name": "Updated Name",
  "phone": "9876543210"
}
```

**Response:** Updated user profile (same format as GET /users/me)

### POST /users/me/avatar

Uploads a new avatar image to Cloudinary and updates the user record.

**Request:** Multipart form data with `avatar` file field

**Response:** Updated user profile with new avatar URL

## Service Methods

### `getProfile(userId: string)`

Retrieves a user's profile by their ID.

### `updateProfile(userId: string, updateData: { name?: string; phone?: string })`

Updates a user's name and/or phone number.

### `updateAvatar(userId: string, file: Express.Multer.File)`

Uploads an avatar image to Cloudinary and updates the user's avatar URL.

## Requirements Fulfilled

- **Requirement 12.3**: User profile management (view, update name/phone, upload avatar)
- **Requirement 17**: Backend API — Users endpoints with JWT authentication

## Testing

Run unit tests:
```bash
npm test -- users.controller.spec.ts
```

Run integration tests (requires MongoDB connection):
```bash
npm test -- users.integration.spec.ts
```

## Dependencies

- **@nestjs/common** - NestJS decorators and utilities
- **@nestjs/mongoose** - MongoDB integration
- **CloudinaryService** - Image upload functionality (from common module)
- **JwtAuthGuard** - JWT authentication guard (from auth module)
- **GetUser decorator** - Custom parameter decorator for extracting user from request

## Notes

- The User schema is defined with `password` field having `select: false` to prevent accidental exposure
- Avatar uploads are processed through Cloudinary for CDN hosting
- All endpoints are scoped to the authenticated user (users can only access/modify their own profile)
