# Repository Guidelines

## Project Structure & Module Organization

This repository is an npm-workspaces monorepo. Product code lives under `apps/`: `api/` is the NestJS service, `bot/` is the Grammy Telegram bot, and `admin/` is the React + Vite dashboard. Shared TypeScript interfaces are in `libs/shared/src/`. API unit tests sit beside source files as `*.spec.ts`; API end-to-end tests are under `apps/api/test/`. Frontend static assets are in `apps/admin/public/` and `apps/admin/src/assets/`.

## Build, Test, and Development Commands

Run `npm install` at the repository root to install workspace dependencies. Use `npm run dev:api`, `npm run dev:bot`, or `npm run dev:admin` to start an app in watch or Vite development mode. These commands build `libs/shared` first. Build individual apps with `npm run build:api`, `npm run build:bot`, or `npm run build:admin`.

API tests use Vitest: `npm test --workspace=@job-offer-ai/api` runs unit tests, and `npm run test:e2e --workspace=@job-offer-ai/api` runs the API e2e suite. No root-wide test or lint command is currently configured.

## Coding Style & Naming Conventions

Use TypeScript and follow the existing strict compiler settings in each app. Keep Nest code organized by feature module (for example, `users/` and `job-offers/`); use PascalCase for classes and schemas, camelCase for functions and properties, and descriptive kebab-case directory names. The API uses ESM imports with `.js` extensions in TypeScript source. Run `npm run format --workspace=@job-offer-ai/api` for API Prettier formatting; the API and admin packages also provide Oxlint scripts.

## Testing Guidelines

Name Nest unit tests `*.spec.ts` beside the implementation and e2e tests `*.e2e-spec.ts` under `apps/api/test/`. Add focused tests for new behavior and run the relevant workspace test command before submitting. No coverage threshold is configured.

## Commit & Pull Request Guidelines

Recent history uses short imperative subjects with a type prefix, such as `feat: add database schemas and MongoDB setup`. Keep commits focused and use prefixes such as `feat:`, `fix:`, or `docs:`. Pull requests should explain the change, list verification commands and results, and include screenshots for visible dashboard changes. Link related issues when available.

## Security & Configuration

Keep credentials out of version control. The API requires `MONGODB_URI`; the bot requires `TELEGRAM_BOT_TOKEN` and currently loads it from `apps/bot/.env`. Use local environment files and share required variable names, never secret values, in setup documentation.
