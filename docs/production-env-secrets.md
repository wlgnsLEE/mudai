# Mudai Production Environment & Secrets Guide

Mudai production 환경에서 필요한 환경변수와 secret을 정리한 문서입니다.

이 문서에는 실제 secret 값을 적지 않습니다. 실제 값은 Vercel, Fly.io, Supabase, Upstash, Sentry 콘솔에서 관리합니다.

---

## 1. 원칙

- `.env`, `.env.local`, service role key, Redis token, Sentry auth token은 GitHub에 commit하지 않습니다.
- `NEXT_PUBLIC_` prefix가 붙은 값은 브라우저 번들에 노출될 수 있습니다.
- `SUPABASE_SERVICE_ROLE_KEY`, `SENTRY_AUTH_TOKEN`, `UPSTASH_REDIS_REST_TOKEN`은 절대 frontend public env에 넣지 않습니다.
- Production, Preview, Local 환경의 값을 섞지 않습니다.
- Secret을 변경한 뒤에는 반드시 재배포하고, 실제 요청으로 동작을 확인합니다.
- Secret 값을 캡처한 이미지나 로그를 공유하지 않습니다.

---

## 2. Frontend / Vercel

### 필수 환경변수

| Name | Required | Public | Example | Notes |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_BACKEND_URL` | Yes | Yes | `https://mudai-backend.fly.dev` | frontend API client가 호출하는 FastAPI backend URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Yes | `https://xxxx.supabase.co` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Yes | `eyJ...` | Supabase anon/publishable key. Public key이지만 project별로 관리 |
| `NEXT_PUBLIC_SENTRY_DSN` | Recommended | Yes | `https://...@sentry.io/...` | Frontend Sentry DSN. 없으면 frontend Sentry 전송이 비활성화됨 |
| `SENTRY_ORG` | Recommended | No | `your-org` | source map upload용 |
| `SENTRY_PROJECT` | Recommended | No | `mudai-frontend` | source map upload용 |
| `SENTRY_AUTH_TOKEN` | Recommended | No | `sntrys_...` | source map upload용 secret. 절대 public env에 넣지 않음 |

### Vercel 설정 위치

```txt
Vercel Dashboard
→ Project
→ Settings
→ Environment Variables
```

Production에는 production Supabase/Fly/Sentry 값을 넣습니다.
Preview 환경을 사용할 경우, production DB를 직접 바라보게 할지 별도 staging 값을 쓸지 명확히 결정합니다.

### Frontend 검증 방법

```bash
npm run lint
npm run test
npm run build
```

브라우저에서 확인:

```txt
1. /list 접속
2. Network 탭에서 API 요청이 production backend로 가는지 확인
3. /create에서 Supabase Auth session이 정상 동작하는지 확인
4. 의도적으로 frontend error를 만들었을 때 Sentry project에 event가 생성되는지 확인
```

### 주의

- `SENTRY_AUTH_TOKEN`은 build time에만 필요합니다.
- `NEXT_PUBLIC_BACKEND_URL`이 비어 있으면 frontend는 local fallback인 `http://localhost:8000`을 사용할 수 있으므로 production에서 반드시 설정합니다.
- `NEXT_PUBLIC_SUPABASE_URL`은 Next image remote pattern에도 사용되므로, 누락 시 Supabase Storage 이미지 최적화가 깨질 수 있습니다.

---

## 3. Backend / Fly.io

### Supabase

| Name | Required | Secret | Default | Notes |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | No | None | Backend Supabase client 생성에 필요 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | No | None | 사용자 JWT 검증 및 일반 client용 |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Yes | None | admin/delete/storage cleanup 등 service role 작업용 |

### Sentry / Logging

| Name | Required | Secret | Default | Notes |
| --- | --- | --- | --- | --- |
| `SENTRY_DSN` | Recommended | Yes | None | 없으면 backend Sentry 비활성화 |
| `SENTRY_ENVIRONMENT` | Recommended | No | `development` | production에서는 `production` 권장 |
| `SENTRY_TRACES_SAMPLE_RATE` | Optional | No | `0.1` | `0.0` ~ `1.0` 사이 값 |
| `LOG_LEVEL` | Optional | No | `INFO` | production에서는 `INFO` 권장 |

### Upstash Redis

| Name | Required | Secret | Default | Notes |
| --- | --- | --- | --- | --- |
| `REDIS_ENABLED` | Recommended | No | `true` | `false`면 Redis 미사용 |
| `UPSTASH_REDIS_REST_URL` | Recommended | Yes | None | Redis REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | Yes | None | Redis REST token |
| `REDIS_SEARCH_CACHE_PREFIX` | Optional | No | `mudai:search_cache` | search cache key prefix |

Redis credential이 없으면 backend는 memory fallback으로 동작할 수 있습니다. Production에서는 fallback이 아니라 Redis가 실제로 사용되는지 Fly logs로 확인합니다.

### Rate Limit

| Name | Required | Secret | Default | Notes |
| --- | --- | --- | --- | --- |
| `RATE_LIMIT_ENABLED` | Optional | No | `true` | 전체 rate limit on/off |
| `RATE_LIMIT_WINDOW_SECONDS` | Optional | No | `60` | rate limit window |
| `RATE_LIMIT_MAX_KEYS` | Optional | No | `10000` | memory fallback key 상한 |
| `RATE_LIMIT_QUIZ_LIST_PER_MINUTE` | Optional | No | `120` | quiz list |
| `RATE_LIMIT_SEARCH_PER_MINUTE` | Optional | No | `10` | search |
| `RATE_LIMIT_NORMALIZE_PER_MINUTE` | Optional | No | `120` | normalize |
| `RATE_LIMIT_PLAY_PER_MINUTE` | Optional | No | `60` | play count |
| `RATE_LIMIT_MUTATION_PER_MINUTE` | Optional | No | `30` | create/update/delete/report |
| `RATE_LIMIT_CLEANUP_PER_MINUTE` | Optional | No | `20` | storage cleanup |
| `RATE_LIMIT_ADMIN_PER_MINUTE` | Optional | No | `60` | admin APIs |

### Search / Cache tuning

| Name | Required | Secret | Default | Notes |
| --- | --- | --- | --- | --- |
| `SEARCH_CACHE_TTL_SECONDS` | Optional | No | `600` | search cache TTL |
| `SEARCH_CACHE_MAXSIZE` | Optional | No | `200` | memory fallback cache size |
| `SEARCH_TOTAL_TIMEOUT_SECONDS` | Optional | No | `25` | 전체 search timeout |
| `SEARCH_ALBUM_TIMEOUT_SECONDS` | Optional | No | `8` | album fetch timeout |
| `SEARCH_ALBUM_CONCURRENCY` | Optional | No | `5` | album fetch 동시성 |
| `SEARCH_MAX_ALBUMS` | Optional | No | `40` | album fetch 최대 개수 |

### Admin

| Name | Required | Secret | Default | Notes |
| --- | --- | --- | --- | --- |
| `ADMIN_USER_IDS` | Yes | No | Empty | comma-separated Supabase Auth user IDs |

예시 형식:

```txt
ADMIN_USER_IDS=uuid-1,uuid-2
```

`ADMIN_USER_IDS`에는 이메일이 아니라 Supabase Auth의 user id를 넣습니다.

### Backend 설정 명령 예시

```bash
fly secrets set \
  NEXT_PUBLIC_SUPABASE_URL="https://xxxx.supabase.co" \
  NEXT_PUBLIC_SUPABASE_ANON_KEY="..." \
  SUPABASE_SERVICE_ROLE_KEY="..." \
  SENTRY_DSN="..." \
  SENTRY_ENVIRONMENT="production" \
  SENTRY_TRACES_SAMPLE_RATE="0.1" \
  REDIS_ENABLED="true" \
  UPSTASH_REDIS_REST_URL="..." \
  UPSTASH_REDIS_REST_TOKEN="..." \
  ADMIN_USER_IDS="uuid-1,uuid-2" \
  LOG_LEVEL="INFO" \
  -a mudai-backend
```

실제 secret 값은 터미널 history와 화면 공유에 노출되지 않도록 주의합니다.

### Backend 검증 방법

```bash
fly secrets list -a mudai-backend
fly logs -a mudai-backend
```

Production 배포 후 확인:

```txt
1. GET / 정상 응답
2. GET /api/quizzes 정상 응답
3. GET /api/search 정상 응답
4. 관리자 token으로 GET /api/admin/quizzes 정상 응답
5. 관리자 token으로 GET /api/admin/reports 정상 응답
6. Fly logs에 JSON request log가 남는지 확인
7. 응답 header에 X-Request-ID가 있는지 확인
8. Redis credential 누락 로그가 없는지 확인
9. 의도적 500 error가 Sentry backend project에 들어오는지 확인
```

---

## 4. Supabase

### Project URL / API Key

```txt
Supabase Dashboard
→ Project Settings
→ API
```

확인할 값:

```txt
Project URL
anon / publishable key
service_role key
```

주의:

- anon/publishable key는 frontend에 들어갈 수 있습니다.
- service role key는 backend secret으로만 사용합니다.
- service role key는 RLS를 우회할 수 있으므로 절대 브라우저에 노출하지 않습니다.

### Auth URL

```txt
Supabase Dashboard
→ Authentication
→ URL Configuration
```

확인할 값:

```txt
Site URL: production frontend URL
Redirect URLs: production URL, local dev URL, 필요한 preview URL
```

### Database

```bash
supabase migration list
supabase db push --dry-run
```

확인할 것:

```txt
1. local/remote migration history가 어긋나지 않는지
2. baseline migration으로 local reset이 가능한지
3. quiz_reports / admin_actions가 존재하는지
4. RLS policy가 켜져 있는지
5. delete/update/create RPC가 존재하는지
```

---

## 5. Sentry

### Frontend

필요 값:

```txt
NEXT_PUBLIC_SENTRY_DSN
SENTRY_ORG
SENTRY_PROJECT
SENTRY_AUTH_TOKEN
```

검증:

```txt
1. Production build에서 source map upload log 확인
2. Frontend error 발생 시 Sentry event 생성 확인
3. event에 access token, answer text, report message가 포함되지 않는지 확인
```

### Backend

필요 값:

```txt
SENTRY_DSN
SENTRY_ENVIRONMENT
SENTRY_TRACES_SAMPLE_RATE
```

검증:

```txt
1. 500 error 발생 시 Sentry event 생성
2. 401/403/404가 불필요한 issue로 잡히지 않는지 확인
3. request_id tag/context 확인
4. query value가 아니라 query key만 기록되는지 확인
```

---

## 6. Upstash Redis

```txt
Upstash Console
→ Redis Database
→ REST API
```

필요 값:

```txt
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

검증:

```txt
1. Fly logs에 Redis credential missing 로그가 없는지 확인
2. 같은 search 요청 2회 호출 후 cache hit 동작 확인
3. rate limit 초과 시 429와 Retry-After header 확인
4. Upstash dashboard에서 command count 증가 확인
```

---

## 7. Secret rotation 절차

Secret이 노출되었거나 의심되는 경우:

```txt
1. 해당 서비스 콘솔에서 새 key/token 발급
2. Vercel/Fly.io/Supabase/Upstash/Sentry에 새 값 등록
3. production 재배포
4. 이전 key/token revoke
5. Sentry/Fly/Vercel logs에서 오류 확인
6. GitHub에 secret이 commit되었는지 검색
```

검색 예시:

```bash
git grep -n "SUPABASE_SERVICE_ROLE_KEY"
git grep -n "UPSTASH_REDIS_REST_TOKEN"
git grep -n "SENTRY_AUTH_TOKEN"
git grep -n "eyJ"
```

---

## 8. Local `.env.local` 예시

Frontend local:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=replace-with-anon-key
NEXT_PUBLIC_SENTRY_DSN=
```

Backend local:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=replace-with-anon-key
SUPABASE_SERVICE_ROLE_KEY=replace-with-service-role-key
SENTRY_DSN=
SENTRY_ENVIRONMENT=development
SENTRY_TRACES_SAMPLE_RATE=0.1
REDIS_ENABLED=false
ADMIN_USER_IDS=replace-with-your-user-id
LOG_LEVEL=INFO
```

Local에서 Redis까지 확인하고 싶을 때만 `REDIS_ENABLED=true`와 Upstash 값을 넣습니다.

---

## 9. 다음 개선 예정

현재 backend CORS origin은 코드에 직접 들어가 있습니다.

다음 단계에서 아래 환경변수로 분리하는 것을 목표로 합니다.

```env
ALLOWED_ORIGINS=http://localhost:3000,https://mudai-three.vercel.app
```

이 작업은 `4-4. CORS env화`에서 진행합니다.
