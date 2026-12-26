# AI Job Offer Analyzer

AI Job Offer Analyzer is an npm workspaces monorepo with a NestJS REST API, a Grammy Telegram bot, a React admin dashboard, and a shared TypeScript contract package. The API owns authentication, MongoDB persistence, and OpenAI analysis. The bot calls the API through a separate API key; the dashboard uses bearer JWTs.

## Setup

Use Node.js 22.22.3 or later to match the NestJS 12 toolchain. From the repository root:

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/bot/.env.example apps/bot/.env
cp apps/admin/.env.example apps/admin/.env
```

Fill in the local environment files. The API needs `MONGODB_URI`, `JWT_SECRET`, `OPENAI_API_KEY`, and `BOT_API_KEY`. Set the same private `BOT_API_KEY` in the API and bot files. The bot also needs `TELEGRAM_BOT_TOKEN`. Keep these files private and never commit their values. `JWT_SECRET` should be a strong random secret; `openssl rand -base64 32` can generate one locally.

Start each process in its own terminal:

```bash
npm run dev:api
npm run dev:bot
npm run dev:admin
```

The API defaults to port 3000 and Vite to port 5173. `VITE_API_BASE_URL` and `ADMIN_ORIGIN` can change those URLs. The root build scripts build `libs/shared` before the app that consumes it.

## API overview

- `POST /auth/register` and `POST /auth/login` return a short-lived access token and public user profile.
- `POST /auth/logout` revokes the current token.
- `GET /users/me` returns the signed-in user's profile; `GET /users/:id` is limited to the same user or an admin.
- Authenticated `GET`, `POST`, `PATCH`, and `DELETE /job-offers` routes manage offers scoped to the signed-in user. Admins can review all offers.
- `POST /job-offers/:id/analyze` saves a structured AI analysis.
- `POST /job-offers/telegram/analyze` is reserved for the bot and requires `x-bot-api-key`.

Analysis is an aid for reviewing an offer. Confirm compensation, employment terms, and other important claims with the employer.

## Verification

```bash
npm run build:api
npm run build:bot
npm run build:admin
npm test --workspace=@job-offer-ai/api
```

The API e2e suite requires a reachable MongoDB test database. Do not point it at production data.
