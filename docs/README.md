# Mudai Operations Docs

Mudai 운영/출시 준비 문서의 시작점입니다.

## Documents

- [Production readiness checklist](./production-readiness-checklist.md)
  - 출시 전 CI, 배포, DB, RLS, Sentry, Redis, Rate Limit, 수동 QA를 확인합니다.
- [Production environment & secrets guide](./production-env-secrets.md)
  - Vercel, Fly.io, Supabase에 설정해야 하는 env/secrets 범위와 검증 방법을 확인합니다.

## Release flow

1. Frontend에서 `npm run lint`, `npm run test`, `npm run build`를 실행합니다.
2. Backend에서 `pytest`를 실행합니다.
3. Supabase migration 상태를 확인합니다.
4. Vercel production env를 확인합니다.
5. Fly.io production secrets를 확인합니다.
6. Sentry frontend/backend event를 확인합니다.
7. Redis/Upstash cache와 rate limit 동작을 확인합니다.
8. Production readiness checklist를 기준으로 수동 QA를 완료합니다.

## Database migration rule

- Production DB schema는 Dashboard에서 직접 변경하지 않습니다.
- Schema 변경은 `supabase/migrations` SQL 파일로 관리합니다.
- 변경 전 `npm run db:push:dry` 또는 `supabase db push --dry-run`을 실행합니다.
- 변경 후 `supabase migration list`로 local/remote migration 상태를 확인합니다.
- Production DB에는 `supabase db reset`을 실행하지 않습니다.

## Secret rule

- 실제 secret 값은 README, docs, issue, PR comment에 적지 않습니다.
- `NEXT_PUBLIC_` 값은 브라우저에 노출될 수 있습니다.
- Service role key, Redis token, Sentry upload token은 frontend public env에 넣지 않습니다.
