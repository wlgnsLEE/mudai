# Mudai Production Environment & Secrets Guide

Production 환경변수와 secret 점검 문서입니다. 실제 secret 값은 이 문서나 GitHub에 적지 않습니다.

## Rules

- `.env*` 파일과 실제 secret 값은 commit하지 않습니다.
- `NEXT_PUBLIC_` 값은 브라우저에 노출될 수 있습니다.
- service role key, Sentry upload credential, Redis credential은 frontend public env에 넣지 않습니다.
- CORS origin은 backend code에 직접 추가하지 않고 `ALLOWED_ORIGINS`로 관리합니다.
- canonical URL, sitemap, Open Graph metadata는 `NEXT_PUBLIC_SITE_URL` 기준으로 생성합니다.

## Frontend / Vercel

설정 범위:

- Site URL: `NEXT_PUBLIC_SITE_URL`
- Backend URL
- Supabase URL
- Supabase anon key
- Frontend Sentry DSN
- Sentry source map upload 설정

권장 Site URL 예시:

```bash
NEXT_PUBLIC_SITE_URL="https://mudai-three.vercel.app"
```

custom domain을 연결했다면 custom domain을 사용합니다.

```bash
NEXT_PUBLIC_SITE_URL="https://your-custom-domain.example"
```

검증:

```bash
npm run lint
npm run test
npm run build
```

브라우저 Network 탭에서 API 요청이 production backend로 가는지 확인합니다.

SEO 검증:

```bash
curl -I "$NEXT_PUBLIC_SITE_URL/sitemap.xml"
curl -I "$NEXT_PUBLIC_SITE_URL/robots.txt"
curl -I "$NEXT_PUBLIC_SITE_URL/opengraph-image"
```

## Backend / Fly.io

설정 범위:

- Supabase URL / anon key
- Supabase service role key
- Backend Sentry DSN / environment
- Redis or Upstash REST credential
- Admin user id allowlist
- Rate limit 설정
- Logging level
- CORS allowed origins

필수 CORS 설정 예시:

```bash
fly secrets set \
  ALLOWED_ORIGINS="https://mudai-three.vercel.app,https://your-custom-domain.example" \
  -a mudai-backend
```

검증:

```bash
pytest
fly secrets list -a mudai-backend
fly logs -a mudai-backend
```

Fly logs에서 Redis fallback, Sentry 초기화 실패, Supabase credential 오류가 없는지 확인합니다.

CORS 검증은 브라우저 production URL에서 실제 API 요청을 보내고, Network 탭에 CORS error가 없는지 확인합니다.

## Supabase

확인 범위:

- Production project URL
- Auth redirect URL
- Storage bucket policy
- RLS policy
- Migration 적용 상태

검증:

```bash
supabase migration list
supabase db push --dry-run
```

## Release Check

- Vercel production env가 설정되어 있습니다.
- `NEXT_PUBLIC_SITE_URL`이 실제 production frontend origin과 일치합니다.
- Fly.io production secrets가 설정되어 있습니다.
- Backend `ALLOWED_ORIGINS`에 production frontend origin이 들어 있습니다.
- Supabase production project와 연결되어 있습니다.
- GitHub에는 실제 secret 값이 없습니다.
- Frontend build와 backend tests가 통과합니다.
