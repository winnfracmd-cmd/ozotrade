# Test Credentials for OZO TRADE

## Authentication
**Method**: Google OAuth via Emergent Auth Wrapper
- The app uses Emergent-managed Google authentication
- No static test credentials available
- Authentication requires actual Google OAuth flow

## Notes
- Current implementation uses Emergent Auth (https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data)
- User has requested to remove Emergent auth and implement direct Google OAuth
- Testing requires live OAuth flow or mocking session_id

## Database
- MongoDB connection via MONGO_URL environment variable
- Database: As specified in DB_NAME environment variable
- Collections: users, user_sessions, status_checks
