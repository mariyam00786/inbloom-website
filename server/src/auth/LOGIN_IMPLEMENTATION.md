# POST /auth/login Implementation

## Overview

The `POST /auth/login` endpoint allows users to authenticate with their email and password credentials and receive JWT access and refresh tokens.

## Task Requirements ✅

Task 14 from the implementation plan:

- ✅ Accept `{ email, password }`
- ✅ Find user with `+password` select
- ✅ Compare with `bcrypt.compare`
- ✅ Return `{ accessToken, refreshToken, user }`
- ✅ Throw `UnauthorizedException` on invalid credentials
- ✅ Requirement: Req 17.2, 13.6

## Implementation Details

### Endpoint

- **Method**: `POST`
- **Path**: `/auth/login`
- **Authentication**: Public (no auth required)
- **Content-Type**: `application/json`

### Request Body

```typescript
{
  email: string;    // Valid email address
  password: string; // User's password
}
```

### Response (Success - 201)

```typescript
{
  accessToken: string;    // JWT access token (default expiry)
  refreshToken: string;   // JWT refresh token (7 days expiry)
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    role: 'user' | 'admin';
    walletBalance: number;
  }
}
```

### Error Responses

#### 401 Unauthorized

Returned when:
- Email does not exist in the database
- Password is incorrect
- User exists but has no password (OAuth-only user)

```typescript
{
  statusCode: 401,
  message: 'Invalid credentials',
  error: 'Unauthorized'
}
```

#### 400 Bad Request

Returned when request validation fails:
- Missing email or password
- Invalid email format

```typescript
{
  statusCode: 400,
  message: ['Email is required', 'Please provide a valid email address'],
  error: 'Bad Request'
}
```

## Code Flow

### 1. Controller Layer (`auth.controller.ts`)

```typescript
@Post('auth/login')
async login(@Body() loginDto: LoginDto) {
  return this.authService.login(loginDto);
}
```

The controller:
- Receives the request
- Validates the DTO using class-validator
- Delegates to the service layer

### 2. DTO Validation (`dto/login.dto.ts`)

```typescript
export class LoginDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}
```

Validation ensures:
- Email is present and valid
- Password is present and is a string

### 3. Service Layer (`auth.service.ts`)

```typescript
async login(loginDto: LoginDto) {
  const { email, password } = loginDto;

  // Find user with password field (normally excluded)
  const user = await this.userModel.findOne({ email }).select('+password');
  
  // Check if user exists and has a password
  if (!user || !user.password) {
    throw new UnauthorizedException('Invalid credentials');
  }

  // Verify password using bcrypt
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedException('Invalid credentials');
  }

  // Generate and return tokens
  return this.generateTokens(user);
}
```

The service:
1. Queries the database for a user with the provided email
2. Uses `.select('+password')` to include the password field (which is excluded by default for security)
3. Validates the user exists and has a password
4. Compares the provided password with the hashed password using bcrypt
5. On success, generates access and refresh tokens
6. Returns the tokens and user information

### 4. Token Generation

```typescript
async generateTokens(user: UserDocument) {
  const payload = { email: user.email, sub: user._id, role: user.role };
  
  const accessToken = this.jwtService.sign(payload);
  const refreshToken = this.jwtService.sign(payload, {
    expiresIn: '7d',
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      walletBalance: user.walletBalance,
    },
  };
}
```

Tokens include:
- `email`: User's email address
- `sub`: User ID (standard JWT claim)
- `role`: User's role (for authorization)

## Security Considerations

1. **Password Hashing**: Passwords are hashed using bcrypt with 10 salt rounds
2. **Password Selection**: The password field is excluded from queries by default and only selected when needed
3. **Consistent Error Messages**: Same error message for non-existent users and invalid passwords (prevents email enumeration)
4. **No Password in Response**: The password hash is never included in the response
5. **JWT Security**: Tokens are signed with secret keys from environment variables

## Testing

### Unit Tests

Location: `src/auth/auth.controller.spec.ts` and `src/auth/auth.service.spec.ts`

Tests cover:
- ✅ Successful login with valid credentials
- ✅ Returns accessToken, refreshToken, and user object
- ✅ Throws UnauthorizedException for non-existent users
- ✅ Throws UnauthorizedException for invalid passwords
- ✅ Handles OAuth users (users without passwords)
- ✅ Generates JWT with correct payload structure
- ✅ Generates both access and refresh tokens

### Integration Tests

Location: `src/auth/auth.integration.spec.ts`

Tests cover:
- ✅ End-to-end login flow with real database
- ✅ Token validation with protected endpoints
- ✅ Missing field validation
- ✅ Password security (not exposed in responses)
- ✅ Multiple logins generate different tokens

### Verification Script

Run the verification script to manually test the endpoint:

```bash
node verify-login.js
```

This script:
1. Creates a test user
2. Tests successful login
3. Tests login with invalid password
4. Tests login with non-existent user

## Usage Example

### Using cURL

```bash
# Successful login
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123"
  }'

# Response:
# {
#   "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
#   "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
#   "user": {
#     "id": "507f1f77bcf86cd799439011",
#     "name": "Test User",
#     "email": "test@example.com",
#     "role": "user",
#     "walletBalance": 0
#   }
# }
```

### Using JavaScript (Frontend)

```javascript
const response = await fetch('http://localhost:5000/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'TestPassword123',
  }),
});

const data = await response.json();

if (response.ok) {
  // Store tokens
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  
  // Use user data
  console.log('Logged in as:', data.user.name);
} else {
  console.error('Login failed:', data.message);
}
```

### Using Axios

```javascript
try {
  const { data } = await axios.post('/auth/login', {
    email: 'test@example.com',
    password: 'TestPassword123',
  });
  
  // Store tokens
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  
  return data.user;
} catch (error) {
  if (error.response?.status === 401) {
    throw new Error('Invalid email or password');
  }
  throw error;
}
```

## Related Endpoints

- `POST /auth/register` - Create a new user account
- `POST /auth/refresh` - Refresh an expired access token
- `GET /auth/google` - OAuth login with Google
- `GET /users/me` - Get current user profile (requires authentication)

## Environment Variables

Required environment variables for JWT functionality:

```env
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here
```

## Status

✅ **COMPLETED** - All requirements implemented and tested

- Implementation matches design document
- All acceptance criteria met
- Comprehensive test coverage
- Security best practices followed
- Proper error handling
- Input validation with DTOs
