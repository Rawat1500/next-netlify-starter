# Auth-Gated App Testing Playbook (Case Pilot - Emergent Google Auth)

## Step 1: Create Test User & Session
```
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.user.' + Date.now() + '@example.com',
  name: 'Test User',
  picture: 'https://via.placeholder.com/150',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Step 2: Backend API Testing
```
curl -X GET "<BACKEND_URL>/api/auth/me" -H "Authorization: Bearer YOUR_SESSION_TOKEN"
curl -X GET "<BACKEND_URL>/api/cases" -H "Authorization: Bearer YOUR_SESSION_TOKEN"
```

## Step 3: Browser Playwright
Set cookie `session_token` then navigate to `/dashboard`.

## Checklist
- users collection has `user_id`, `email`, `name`, `picture`, `created_at`
- user_sessions has `user_id`, `session_token`, `expires_at`
- All MongoDB queries exclude `_id` via `{"_id": 0}`
- `/api/auth/me` returns 200 with valid token
- Protected routes redirect to login if no session
