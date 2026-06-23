# Mudai Production Environment & Secrets Guide

Production 환경변수와 secret 점검 문서입니다. 실제 secret 값은 이 파일에 적지 않습니다.

## Rules

- `.env*`, service role key, Redis token, Sentry auth token은 commit하지 않습니다.
- `NEXT_PUBLIC_` 값은 브라우저에 노출될 수 있습니다.
- `SUPABASE_SERVICE_ROLE_KEY`, `SENTRY_AUTH_TOKEN`, `UPSTASH_REDIS_REST_TOKEN`은 frontend public env에 넣지 않습니다.

## Frontend / Vercel

필수:

- `NEXT_PUBLIC_BACKEND_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Sentry:

- `NEXT_PUBLIC_SENTRY_DSN`
- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `SENTRY_AUTH_TOKEN`

검증:

```bash
npm run lint
npm run test
npm run build
```

브라우저 Network 탭에서 API 요청이 production backend로 가는지 확인합니다.

## Backend / Fly.io

Supabase:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Sentry:

- `SENTRY_DSN`
- `SENTRY_ENVIRONMENT=production`
- `SENTRY_TRACES_SAMPLE_RATE`

Redis / Upstash:

- `REDIS_ENABLED=true`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `SEARCH_CACHE_TTL_SECONDS`
- `SEARCH_CACHE_MAX_SIZE`

Rate limit:

- `RATE_LIMIT_ENABLED=true`
- `RATE_LIMIT_WINDOW_SECONDS`
- `RATE_LIMIT_SEARCH_PER_MINUTE`
- `RATE_LIMIT_QUIZ_LIST_PER_MINUTE`
- `RATE_LIMIT_NORMALIZE_PER