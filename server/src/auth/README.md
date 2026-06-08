# Auth Module - POST /auth/register Implementation

## Overview
The `POST /auth/register` endpoint has been implemented and tested according to Task 13 requirements.

## Implementation Details

### Endpoint
- **URL**: `POST /auth/register`
- **Controller**: `AuthController.register()`
- **Service**: `AuthService.register()`

### Request Body
```json
{
  "name": "string",
  "email": "string",
  "password": "string"
}
```

### Response
```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "phone": "string | undefined",
    "avatar": "string | undefined",
    "role": "user",
    "walletBalance": 0
  }
}
```

### Behavior
1. Accepts `{ name, email, password }` in request body
2. Checks if email already exists in database
3. If email exists, throws `ConflictException` with message "Email already exists"
4. Hashes password using bcrypt with 10 rounds
5. Creates new user document with:
   - Provided name, email
   - Hashed password
   - Default role: 'user'
   - Default walletBalance: 0
6. Generates JWT access token (1h expiry)
7. Generates JWT refresh token (7d expiry)
8. Returns both tokens and user object (without password)

### Security Features
- Password is hashed using bcrypt with 10 rounds (salt rounds)
- Plain text password is never stored in database
- Password is excluded from response (not sent back to client)
- JWT tokens include user ID, email, and role in payload

### Error Handling
- **409 Conflict**: Email already exists
- **400 Bad Request**: Missing or invalid required fields

## Test Coverage

### Unit Tests
1. **Controller Tests** (`auth.controller.spec.ts`):
   - ✓ Accepts { name, email, password } and returns { accessToken, refreshToken, user }
   - ✓ Throws ConflictException if email already exists
   - ✓ Handles registration with minimum valid data
   - ✓ Creates user with role defaulting to "user"
   - ✓ Returns user with default walletBalance of 0

2. **Service Tests** (`auth.service.spec.ts`):
   - ✓ Hashes password with bcrypt (10 rounds)
   - ✓ Creates user document with name, email, and hashed password
   - ✓ Returns accessToken, refreshToken, and user object
   - ✓ Throws ConflictException if email already exists
   - ✓ Checks for existing email before creating user
   - ✓ Does not store plain text password in database
   - ✓ Generates JWT with correct payload structure
   - ✓ Generates both access and refresh tokens

Total: **13 tests passing**

### Running Tests
```bash
# Run all auth tests
npm test -- auth.*.spec.ts

# Run controller tests only
npm test -- auth.controller.spec.ts

# Run service tests only
npm test -- auth.service.spec.ts
```

Note: Due to the `&` character in the workspace path, use the following command:
```bash
node --loader ts-node/esm node_modules/jest/bin/jest.js auth.*.spec.ts
```

## Requirements Validation

### Task 13 Requirements
- ✅ Accept `{ name, email, password }`
- ✅ Hash password with bcrypt (10 rounds)
- ✅ Create user document
- ✅ Return `{ accessToken, refreshToken, user }`
- ✅ Throw `ConflictException` if email already exists

### Acceptance Criteria from Requirements (Req 17.1, 13.5)
- ✅ Server exposes `POST /auth/register`
- ✅ Accepts `{ name, email, password }`
- ✅ Returns `{ accessToken, refreshToken, user }`
- ✅ Password is hashed with bcrypt before storage
- ✅ JWT secrets are read from environment variables
- ✅ User is created with default role 'user'
- ✅ User is created with default walletBalance 0

## Integration with Other Modules

### Dependencies
- `UsersModule`: Provides User schema and model
- `JwtModule`: Provides JWT token generation
- `ConfigModule`: Provides environment variables
- `CommonModule`: Provides CloudinaryService (used by other auth endpoints)

### Used By
- Frontend auth pages (`/login`, `/register`)
- Authentication flow for new users
- OAuth fallback for manual registration

## Notes
- The implementation follows NestJS best practices
- All business logic is in the service layer
- Controller is thin and delegates to service
- Proper separation of concerns maintained
- Tests cover all edge cases and requirements
