# Frontend Integration Guide

## Quick Setup

### 1. Update Frontend Environment

Create or edit `g:\vscode\QUantume marketing\quantumleap-ai-marketin\.env.local`:

```env
# Backend API URL
VITE_API_BASE_URL=http://localhost:3001/api

# Google OAuth (Optional - using mock auth for now)
VITE_GOOGLE_CLIENT_ID=your_client_id_here
```

### 2. Start Both Servers

**Terminal 1 - Backend:**
```bash
cd "g:\vscode\QUantume marketing\quantumleap-backend"
npm run dev
```
Server runs on: http://localhost:3001

**Terminal 2 - Frontend:**
```bash
cd "g:\vscode\QUantume marketing\quantumleap-ai-marketin"
npm run dev
```
Server runs on: http://localhost:3000

### 3. Test Authentication Flow

1. Open frontend: http://localhost:3000
2. Click "Connect with Google"
3. Frontend calls: `POST http://localhost:3001/api/auth/signin`
4. Backend returns: `{ accessToken, refreshToken }`
5. Frontend stores tokens and makes authenticated requests

### 4. Test API Calls

All requests from frontend should include:
```typescript
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

## API Base URL Configuration

The frontend's `apiClient.ts` should use:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
```

## CORS Configuration

Backend is configured to allow requests from:
- `http://localhost:3000` (frontend dev)
- Add production frontend URL in backend `.env.local`:
  ```env
  ALLOWED_ORIGINS=http://localhost:3000,https://your-frontend.vercel.app
  ```

## Testing Checklist

- [ ] Frontend loads at http://localhost:3000
- [ ] Backend health check works: http://localhost:3001/api/health
- [ ] Sign in returns tokens
- [ ] Chat endpoint works with token
- [ ] Image generation works
- [ ] Rate limiting triggers after exceeding limits
- [ ] Token refresh works when access token expires

## Common Issues

### Issue: "Network Error" or CORS Error
**Solution**: 
1. Check backend is running on port 3001
2. Verify `ALLOWED_ORIGINS` in backend `.env.local`
3. Check frontend `VITE_API_BASE_URL` is correct

### Issue: "401 Unauthorized"
**Solution**:
1. Check token is being sent in Authorization header
2. Verify token hasn't expired
3. Use refresh token to get new access token

### Issue: "429 Rate Limit Exceeded"
**Solution**:
1. Wait for rate limit window to reset
2. Check `Retry-After` header for wait time
3. Adjust rate limits in backend `lib/rate-limit.ts` for testing

## Production Deployment

### Backend (Vercel)
1. Deploy backend first
2. Note the Vercel URL: `https://your-backend.vercel.app`
3. Set environment variables in Vercel dashboard

### Frontend (Vercel)
1. Update environment variable:
   ```env
   VITE_API_BASE_URL=https://your-backend.vercel.app/api
   ```
2. Deploy frontend
3. Update backend `ALLOWED_ORIGINS` to include frontend URL

---

**Ready to test!** Start both servers and open http://localhost:3000
