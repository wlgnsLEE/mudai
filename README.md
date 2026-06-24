# Mudai Frontend

Mudai는 사용자가 직접 퀴즈를 만들고, 공개된 퀴즈를 검색/플레이할 수 있는 퀴즈 플랫폼입니다.

이 repository는 Mudai의 frontend와 Supabase migration/운영 문서를 관리합니다.

## Stack

- Next.js App Router
- React 19
- TypeScript
- Tailwind CSS
- SWR
- Supabase Auth / Database / Storage
- Sentry
- Vitest

## Related repositories

- Frontend: `wlgnsLEE/mudai`
- Backend: `wlgnsLEE/mudai_backend`

## Local development

```bash
npm ci
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## Quality checks

배포 전에는 아래 명령을 실행합니다.

```bash
npm run lint
npm run test
npm run build
```

## Supabase commands

이 repo는 Supabase CLI script를 포함합니다.

```bash
npm run db:start
npm run db:stop
npm run db:reset
npm run db:lint
npm run db:pull
npm run db:push:dry
npm run db:push
```

운영 DB에는 `db reset`을 실행하지 않습니다. Production schema 변경은 반드시 `supabase/migrations`의 migration 파일로 관리합니다.

## Environment variables

실제 secret 값은 repository에 commit하지 않습니다.

Frontend production에서 주로 확인해야 하는 값:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_BACKEND_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SENTRY_DSN`
- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `SENTRY_AUTH_TOKEN`

자세한 운영 env/secrets 기준은 [Production Environment & Secrets Guide](./docs/production-env-secrets.md)를 확인합니다.

## Operations docs

- [Operations documentation index](./docs/README.md)
- [Production readiness checklist](./docs/production-readiness-checklist.md)
- [Production environment & secrets guide](./docs/production-env-secrets.md)

## Release checklist

출시 전 최소 확인 항목:

- Frontend CI 통과
- Backend CI 통과
- Supabase migration 상태 확인
- Vercel production env 확인
- Fly.io backend secrets 확인
- Sentry frontend/backend event 확인
- Redis/Upstash cache와 rate limit 확인
- 핵심 수동 QA 완료

세부 항목은 [Production readiness checklist](./docs/production-readiness-checklist.md)를 기준으로 확인합니다.
