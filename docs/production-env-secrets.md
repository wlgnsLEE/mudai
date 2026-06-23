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
- `S