# Google OAuth Implementation

## Overview

The Google OAuth 2.0 authentication is implemented using `passport-google-oauth20` strategy. This allows users to sign in using their Google accounts.

## Implementation Details

### Files

1. **`strategies/google.strategy.ts`** - Passport Google OAuth strategy configuration
2. **`auth.controller.ts`** - OAuth endpoints (`/auth/google` and `/auth/google/callback`)
3. **`auth.service.ts`** - `findOrCreateGoogleUser()` method for user creation/linking
4. **`auth.module.ts`** - Module configuration with GoogleStrategy provider

### Flow

```
1. User clicks "Sign in with Google" button on client
   → Client redirects to: GET /auth/google

2. Server redirects user to Google consent screen
   → User authenticates and grants permissions

3. Google redirects back to: GET /auth/google/callback?code=...
   → Passport validates the authorization code
   → GoogleStrategy.validate() is called with user profile

4. findOrCreateGoogleUser() processes the profile:
   → Creates new user if doesn't exist
   → Links Google account to existing email user if found
   → Returns user object

5. Server generates JWT tokens and redirects to client:
   → CLIENT_URL/login?accessToken=xxx&refreshToken=yyy

6. Client extracts tokens from URL and stores them
   → User is authenticated
```

## Environment Variables

Required environment variables in `.env`:

```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
SERVER_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173
```

## Google OAuth Strategy Configuration

```typescript
{
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `${process.env.SERVER_URL}/auth/google/callback`,
  scope: ['email', 'profile']
}
```

## User Creation/Linking Logic

The `findOrCreateGoogleUser()` method handles three scenarios:

### Scenario 1: New Google User
- No user exists with this email or googleId
- Creates new user with:
  - `googleId` from Google profile
  - `email` from Google profile
  - `name` from Google displayName
  - `avatar` from Google photo (if available)
  - `role` defaults to 'user'
  - No password (OAuth-only user)

### Scenario 2: Existing User by Google ID
- User already has a googleId matching the profile
- Returns existing user without modifications

### Scenario 3: Existing User by Email
- User exists with matching email but no googleId
- Links Google account by setting googleId
- Updates avatar if user doesn't have one
- Preserves existing user data (password, role, wallet balance)

## Security Considerations

1. **Password-less OAuth Users**: Users created via Google OAuth have no password. They cannot use email/password login unless they set a password through a "forgot password" flow.

2. **Email Verification**: Google-authenticated emails are considered pre-verified since Google verifies them.

3. **Token Security**: Access and refresh tokens are passed via URL query parameters during the OAuth redirect. The client should:
   - Extract tokens immediately
   - Store in localStorage
   - Clear the URL to prevent token exposure in browser history

4. **HTTPS Required**: In production, both `SERVER_URL` and `CLIENT_URL` must use HTTPS to secure the OAuth flow.

## Testing

Two test files verify the implementation:

1. **`google-oauth.spec.ts`** - Unit tests for `findOrCreateGoogleUser()` logic
2. **`google-oauth-endpoints.spec.ts`** - Integration tests for OAuth endpoints

Run tests with:
```bash
npm test -- google-oauth
```

## Client-Side Integration

The client should handle the OAuth callback by:

1. Checking for `accessToken` and `refreshToken` in URL query params
2. Storing tokens in localStorage
3. Removing query params from URL
4. Redirecting user to dashboard/home page

Example client code:
```javascript
// In Login.jsx or OAuth callback handler
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const accessToken = params.get('accessToken');
  const refreshToken = params.get('refreshToken');
  
  if (accessToken && refreshToken) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    
    // Clean URL
    window.history.replaceState({}, '', '/login');
    
    // Fetch user profile and update context
    // Then redirect to home
  }
}, []);
```

## Obtaining Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Configure consent screen (required first time)
6. Select "Web application" as application type
7. Add authorized redirect URIs:
   - Development: `http://localhost:5000/auth/google/callback`
   - Production: `https://yourdomain.com/auth/google/callback`
8. Copy Client ID and Client Secret to `.env` file

## Troubleshooting

### Common Issues

**"redirect_uri_mismatch" error**
- Ensure the callback URL in Google Console exactly matches the one in your `.env`
- Check for trailing slashes, http vs https

**"invalid_client" error**
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Check that credentials haven't been revoked in Google Console

**User can't log in with email/password after OAuth signup**
- This is expected behavior for OAuth-only users
- Implement a "set password" flow if you want to enable this

**Tokens not appearing on client**
- Check that `CLIENT_URL` is correctly set
- Verify the redirect URL doesn't get intercepted by client-side routing
- Check browser console for CORS errors

## Related Requirements

- **Requirement 13.2**: Auth pages provide Google OAuth social login
- **Requirement 17.4**: Backend exposes Google OAuth endpoints
- **Design Section 3**: Google OAuth 2.0 strategy implementation
