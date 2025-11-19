# QuantumLeap AI Marketing - Backend API

> Node.js + Next.js backend API for QuantumLeap AI Marketing application

## Features

- ✅ Google OAuth 2.0 authentication (mock implementation)
- ✅ JWT token management
- ✅ Rate limiting (in-memory, use Redis in production)
- ✅ Google Gemini AI integration
  - Chat with function calling
  - Image generation (Imagen)
  - Video generation (Veo)
  - Image analysis
  - Campaign review (Opus)
- ✅ CORS configuration
- ✅ Error handling
- ✅ TypeScript
- ✅ Ready for Vercel deployment

## Quick Start

### Prerequisites

- Node.js 18+
- Google Gemini API key ([Get one here](https://aistudio.google.com/apikey))

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Test the API**
   ```bash
   curl http://localhost:3001/api/health
   ```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signin` | Sign in (returns mock tokens) |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/signout` | Sign out |

### AI Features

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/chat` | AI chat with marketing assistant | ✅ |
| POST | `/api/generate-image` | Generate images with Imagen | ✅ |
| POST | `/api/generate-video` | Start video generation with Veo | ✅ |
| GET | `/api/video-status/:id` | Check video generation status | ✅ |
| POST | `/api/analyze-image` | Analyze images | ✅ |
| POST | `/api/campaign-review` | Review campaigns (Opus) | ✅ |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

## Project Structure

```
quantumleap-backend/
├── app/
│   └── api/                    # API routes
│       ├── auth/               # Authentication endpoints
│       │   ├── signin/
│       │   ├── refresh/
│       │   └── signout/
│       ├── chat/               # AI chat
│       ├── generate-image/     # Image generation
│       ├── generate-video/     # Video generation
│       ├── video-status/       # Video status check
│       ├── analyze-image/      # Image analysis
│       ├── campaign-review/    # Campaign review
│       └── health/             # Health check
├── lib/                        # Utilities
│   ├── api-response.ts         # Response helpers
│   ├── auth.ts                 # JWT authentication
│   ├── gemini.ts               # Gemini client
│   └── rate-limit.ts           # Rate limiting
├── .env.example                # Environment template
├── .env.local                  # Local environment (not in git)
├── next.config.ts              # Next.js configuration
├── package.json                # Dependencies
└── tsconfig.json               # TypeScript config
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | ✅ |
| `JWT_SECRET` | Secret for signing JWT tokens | ✅ |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | For production OAuth |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret | For production OAuth |
| `ALLOWED_ORIGINS` | CORS allowed origins | ✅ |
| `NODE_ENV` | Environment (development/production) | ✅ |
| `PORT` | Server port | Optional (default: 3001) |

## Deployment to Vercel

### Option 1: CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 2: GitHub Integration

1. Push code to GitHub
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy

### Environment Variables in Vercel

Set these in Vercel Dashboard → Settings → Environment Variables:

- `GEMINI_API_KEY`
- `JWT_SECRET`
- `ALLOWED_ORIGINS` (your frontend URL)
- `NODE_ENV=production`

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| Chat | 20 requests/minute |
| Image Generation | 10 requests/hour |
| Video Generation | 5 requests/hour |
| Campaign Review | 15 requests/hour |

**Note:** Using in-memory rate limiting. For production, use Redis.

## Security

### Current Implementation

- ✅ JWT token authentication
- ✅ Bearer token validation
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Input validation
- ✅ Error handling

### Production Recommendations

1. **Use Redis for rate limiting**
   ```bash
   npm install ioredis
   ```

2. **Implement real Google OAuth**
   - Use `next-auth` or similar library
   - Set up OAuth credentials in Google Cloud Console

3. **Use database for user/session management**
   - PostgreSQL, MongoDB, etc.

4. **Add request logging**
   - Winston, Pino, or similar

5. **Set up monitoring**
   - Sentry for error tracking
   - New Relic or DataDog for performance

## Testing

### Manual Testing

```bash
# Health check
curl http://localhost:3001/api/health

# Sign in (get tokens)
curl -X POST http://localhost:3001/api/auth/signin

# Chat (with token)
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"contents": {"parts": [{"text": "Hello"}]}}'
```

### Automated Tests

Add test framework:
```bash
npm install -D jest @testing-library/react @testing-library/jest-dom
```

## Troubleshooting

### "GEMINI_API_KEY not found"

Make sure `.env.local` exists with valid API key:
```env
GEMINI_API_KEY=your_key_here
```

### CORS errors

Update `ALLOWED_ORIGINS` in `.env.local`:
```env
ALLOWED_ORIGINS=http://localhost:3000,https://your-frontend.vercel.app
```

### Rate limit errors

Rate limits reset automatically. Wait or adjust limits in `lib/rate-limit.ts`.

## Development

### Add a new endpoint

1. Create route file: `app/api/your-endpoint/route.ts`
2. Export HTTP method handlers (GET, POST, etc.)
3. Use utilities from `lib/` folder
4. Add authentication if needed
5. Test with curl or Postman

### Update rate limits

Edit `lib/rate-limit.ts`:
```typescript
export const RateLimits = {
  YOUR_ENDPOINT: { windowMs: 60000, maxRequests: 20 },
};
```

## Support

- **Documentation**: See `../frontend/docs/BACKEND_API.md`
- **Issues**: Create GitHub issue
- **Frontend**: See `../quantumleap-ai-marketin/`

## License

Proprietary - All rights reserved

---

**Built with ❤️ for QuantumLeap AI Marketing**
