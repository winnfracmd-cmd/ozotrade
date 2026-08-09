# Authentication Testing Playbook for OZO TRADE

## MongoDB Verification

### Check Admin User
```bash
mongosh
use test_database
db.users.find({role: "admin"}).pretty()
db.users.findOne({role: "admin"}, {password_hash: 1})
```

**Expected**: Admin user exists with:
- email: "admin@ozotrade.com"
- password_hash starts with "$2b$" (bcrypt format)
- role: "admin"

### Check Indexes
```bash
db.users.getIndexes()
db.login_attempts.getIndexes()
db.password_reset_tokens.getIndexes()
```

**Expected**:
- users.email (unique)
- login_attempts.identifier
- password_reset_tokens.expires_at (TTL index)

## API Testing

### 1. Registration Test
```bash
API_URL="https://code-rooms.preview.emergentagent.com"
curl -c cookies.txt -X POST "$API_URL/api/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{"email":"testuser@example.com","password":"Test@123","name":"Test User"}'
```

**Expected**: Returns user object with _id, email, name, role. Sets access_token and refresh_token cookies.

### 2. Login Test
```bash
curl -c cookies.txt -X POST "$API_URL/api/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{"email":"admin@ozotrade.com","password":"Admin@123"}'
```

**Expected**: Returns user object and sets httpOnly cookies (access_token, refresh_token)

### 3. Get Current User Test
```bash
curl -b cookies.txt "$API_URL/api/auth/me"
```

**Expected**: Returns authenticated user's data using cookies

### 4. Logout Test
```bash
curl -b cookies.txt -c cookies.txt -X POST "$API_URL/api/auth/logout"
```

**Expected**: Returns success message and deletes cookies

### 5. Brute Force Protection Test
```bash
for i in {1..6}; do
  curl -X POST "$API_URL/api/auth/login" \\
    -H "Content-Type: application/json" \\
    -d '{"email":"test@example.com","password":"wrongpassword"}'
  echo ""
done
```

**Expected**: First 5 attempts return "Invalid email or password". 6th attempt returns "Too many failed attempts. Try again in X minutes."

### 6. Forgot Password Test
```bash
curl -X POST "$API_URL/api/auth/forgot-password" \\
  -H "Content-Type: application/json" \\
  -d '{"email":"admin@ozotrade.com"}'
```

**Expected**: Returns success message. Check backend logs for reset token/link.

### 7. Reset Password Test
```bash
# Get token from backend logs first
TOKEN="<token_from_logs>"
curl -X POST "$API_URL/api/auth/reset-password" \\
  -H "Content-Type: application/json" \\
  -d '{"token":"'$TOKEN'","new_password":"NewPassword@123"}'
```

**Expected**: Returns success message. Login with new password should work.

## Frontend Testing

### Pages to Verify
1. **Sign In** (`/signin`)
   - Email and password inputs
   - "Forgot Password?" link
   - "Sign Up" link
   - Login button

2. **Sign Up** (`/signup`)
   - Name, email, password, confirm password inputs
   - "Sign In" link
   - Sign up button

3. **Forgot Password** (`/forgot-password`)
   - Email input
   - "Back to Sign In" link
   - Send reset link button

4. **Reset Password** (`/reset-password?token=xxx`)
   - New password and confirm password inputs
   - Reset password button

### E2E Flow Test
1. Navigate to `/signup`
2. Register new user with email/password
3. Should redirect to `/dashboard`
4. Logout
5. Navigate to `/signin`
6. Login with same credentials
7. Should redirect to `/dashboard`

## Test Credentials

From `/app/memory/test_credentials.md`:
- **Admin**: admin@ozotrade.com / Admin@123
- **Test User**: Create during testing (e.g., testuser@example.com / Test@123)

## Common Issues

1. **CORS errors from localhost:3000**
   - Use deployed URL in browser instead
   - Or test APIs directly with curl

2. **Cookies not being set**
   - Check `secure: true, samesite: "none"` in cookie settings
   - Requires HTTPS in production

3. **JWT token expired**
   - Access tokens expire in 15 minutes
   - Use refresh token endpoint to get new access token

4. **Password hash not working**
   - Verify bcrypt is installed: `pip list | grep bcrypt`
   - Check password_hash starts with "$2b$"
