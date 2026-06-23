# Mudai Production Readiness Checklist

Mudai를 실제 사용자에게 공개하기 전에 확인해야 하는 운영 체크리스트입니다.

이 문서는 기능 구현 여부보다, 배포/복구/보안/운영 관점에서 빠진 것이 없는지 확인하기 위한 문서입니다.

---

## 1. Repository / CI

### Frontend

- [ ] `npm ci` 성공
- [ ] `npm run lint` 성공
- [ ] `npm run test` 성공
- [ ] `npm run build` 성공
- [ ] GitHub Actions `Frontend CI` 성공
- [ ] Vercel production build 성공
- [ ] Sentry source map upload가 production에서만 정상 동작하는지 확인

### Backend

- [ ] `pip install -r requirements-dev.txt` 성공
- [ ] `pytest` 성공
- [ ] GitHub Actions `Backend Tests` 성공
- [ ] Fly.io deploy 성공
- [ ] Fly.io logs에서 startup error 없음

---

## 2. Environment Variables

### Frontend / Vercel

필수:

- [ ] `NEXT_PUBLIC_BACKEND_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Sentry:

- [ ] `NEXT_PUBLIC_SENTRY_DSN`
- [ ] `SENTRY_ORG`
- [ ] `SENTRY_PROJECT`
- [ ] `SENTRY_AUTH_TOKEN`

확인 사항:

- [ ] `NEXT_PUBLIC_BACKEND_URL`이 production Fly.io backend URL을 가리킴
- [ ] `NEXT_PUBLIC_SUPABASE_URL`이 production Supabase project를 가리킴
- [ ] `SENTRY_AUTH_TOKEN`은 public env가 아님
- [ ] GitHub repository에 secret 값이 commit되어 있지 않음

### Backend / Fly.io

필수:

- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`

Sentry:

- [ ] `SENTRY_DSN`
- [ ] `SENTRY_ENVIRONMENT=production`
- [ ] `SENTRY_TRACES_SAMPLE_RATE`

Redis / Upstash:

- [ ] `REDIS_ENABLED=true`
- [ ] `UPSTASH_REDIS_REST_URL`
- [ ] `UPSTASH_REDIS_REST_TOKEN`

Admin:

- [ ] `ADMIN_USER_IDS`

Rate Limit:

- [ ] `RATE_LIMIT_ENABLED=true`
- [ ] `RATE_LIMIT_WINDOW_SECONDS`
- [ ] `RATE_LIMIT_SEARCH_PER_MINUTE`
- [ ] `RATE_LIMIT_QUIZ_LIST_PER_MINUTE`
- [ ] `RATE_LIMIT_NORMALIZE_PER_MINUTE`
- [ ] `RATE_LIMIT_PLAY_PER_MINUTE`
- [ ] `RATE_LIMIT_MUTATION_PER_MINUTE`
- [ ] `RATE_LIMIT_CLEANUP_PER_MINUTE`
- [ ] `RATE_LIMIT_ADMIN_PER_MINUTE`

Logging:

- [ ] `LOG_LEVEL=INFO`

확인 사항:

- [ ] `SUPABASE_SERVICE_ROLE_KEY`는 Fly.io secret으로만 관리
- [ ] `UPSTASH_REDIS_REST_TOKEN`은 GitHub/Vercel에 노출되지 않음
- [ ] `ADMIN_USER_IDS`에는 실제 Supabase Auth User UID가 들어감
- [ ] Redis credential 누락으로 memory fallback 중인지 Fly logs에서 확인

---

## 3. Database / Supabase

### Migration

- [ ] `supabase db push --dry-run` 성공
- [ ] `supabase db push` 성공
- [ ] `quiz_reports` 테이블 존재
- [ ] `admin_actions` 테이블 존재
- [ ] 기존 `quizzes`, `questions`, RPC 함수, RLS policy가 migration으로 재현 가능한지 확인
- [ ] production DB 구조를 baseline migration으로 정리

### RLS / Security

- [ ] `quizzes` owner만 수정 가능
- [ ] `questions` 접근 정책 확인
- [ ] `quiz_reports`는 로그인 유저만 insert 가능
- [ ] 유저는 자기 신고만 조회 가능
- [ ] `admin_actions`는 일반 유저가 직접 접근할 수 없음
- [ ] storage bucket policy 확인
- [ ] service role key는 frontend에서 절대 사용하지 않음

### Backup / Recovery

- [ ] Supabase backup 설정 확인
- [ ] DB reset 또는 새 project에서 migration 재현 가능 여부 확인
- [ ] storage 파일 삭제 정책 확인
- [ ] delete RPC 함수 동작 확인

---

## 4. Backend Runtime

### Health

- [ ] `/` endpoint 정상 응답
- [ ] `/api/search` 정상 응답
- [ ] `/api/quizzes` 정상 응답
- [ ] `/api/normalize` 정상 응답
- [ ] `/api/admin/quizzes` 관리자 token으로 정상 응답
- [ ] `/api/admin/reports` 관리자 token으로 정상 응답

### Request ID / Logging

- [ ] 모든 응답에 `X-Request-ID` header 포함
- [ ] Fly logs가 JSON 형태로 출력됨
- [ ] request log에 `method`, `path`, `status_code`, `duration_ms` 포함
- [ ] 오류 로그에 traceback 포함
- [ ] query value나 access token이 로그에 찍히지 않음

### Sentry

- [ ] backend Sentry issue 생성 확인
- [ ] 500 error는 Sentry에 기록됨
- [ ] 401/403/404는 불필요하게 issue로 기록되지 않음
- [ ] Sentry event에 `request_id` 포함
- [ ] 민감정보가 Sentry context에 포함되지 않음

### Redis / Cache

- [ ] Upstash Redis 연결 확인
- [ ] `/api/search` 두 번째 호출에서 Redis cache hit 확인
- [ ] Redis 장애 시 memory fallback 확인
- [ ] Redis key TTL 확인
- [ ] Fly machine 재시작 후에도 TTL 동안 cache 유지 확인

### Rate Limit

- [ ] `/api/search` 초과 요청 시 429 반환
- [ ] 429 응답에 `Retry-After` header 포함
- [ ] rate limit 초과 로그가 JSON으로 남음
- [ ] 로그인 mutation API는 user id 기준으로 제한됨
- [ ] public API는 IP 기준으로 제한됨

---

## 5. Frontend Runtime

### Core Flow

- [ ] 홈 접속
- [ ] 로그인
- [ ] 로그아웃
- [ ] 퀴즈 목록 조회
- [ ] 검색 / 필터 / 태그 필터
- [ ] Quick Start
- [ ] 퀴즈 플레이
- [ ] 결과 화면
- [ ] 내 퀴즈 목록
- [ ] 퀴즈 생성
- [ ] 퀴즈 수정
- [ ] 퀴즈 삭제
- [ ] 이미지 업로드
- [ ] YouTube 영상 퀴즈 생성
- [ ] 자동 썸네일 생성

### Policy UX

- [ ] `/terms` 접속
- [ ] `/privacy` 접속
- [ ] `/copyright` 접속
- [ ] footer에서 정책 페이지 이동 가능
- [ ] `/create`에서 권리 확인 체크 전 완료 버튼 비활성화
- [ ] 편집 모드에서 기존 퀴즈 수정이 막히지 않음

### Report / Admin

- [ ] 퀴즈 시작 화면에서 신고 버튼 표시
- [ ] Quick Start에서는 신고 버튼 미표시
- [ ] 비로그인 신고 시 로그인 안내
- [ ] 로그인 유저 신고 성공
- [ ] 같은 퀴즈 중복 신고 시 안내 표시
- [ ] 관리자 `/admin` 접속 가능
- [ ] 비관리자는 `/admin`에서 403 안내
- [ ] 관리자 퀴즈 공개/비공개 전환 가능
- [ ] 관리자 신고 목록 조회 가능
- [ ] 신고 상태 `reviewing`, `resolved`, `dismissed` 변경 가능
- [ ] 관리자 action이 `admin_actions`에 기록됨

---

## 6. External Services

### Supabase

- [ ] Auth production URL 설정 확인
- [ ] Email auth redirect URL 확인
- [ ] Storage bucket public/private 정책 확인
- [ ] RLS enabled 확인
- [ ] Service role key 노출 없음

### Vercel

- [ ] Production env 설정 완료
- [ ] Preview env 설정 여부 결정
- [ ] Build logs 확인
- [ ] Custom domain 사용 시 domain 연결 확인
- [ ] HTTPS 정상

### Fly.io

- [ ] Production secrets 설정 완료
- [ ] `fly deploy` 성공
- [ ] `fly logs` 정상
- [ ] app name 확인
- [ ] machine auto start/stop 정책 확인

### Upstash Redis

- [ ] REST URL 확인
- [ ] REST TOKEN 확인
- [ ] Redis command 정상 작동
- [ ] key TTL 정상
- [ ] 사용량 limit 확인

### Sentry

- [ ] frontend project 연결
- [ ] backend project 연결
- [ ] source map upload 확인
- [ ] frontend user context 확인
- [ ] backend request_id 확인
- [ ] production environment로 event 분리

---

## 7. Security

- [ ] GitHub에 `.env` commit 없음
- [ ] frontend bundle에 service role key 없음
- [ ] API error detail이 내부 에러를 그대로 노출하지 않음
- [ ] 신고 message, 정답, access token이 Sentry/log에 찍히지 않음
- [ ] 관리자 API는 backend에서 최종 권한 검증
- [ ] CORS origin 확인
- [ ] Rate Limit 활성화
- [ ] Storage cleanup API는 로그인 유저 기준으로 제한
- [ ] delete API는 owner/admin 권한 검증 후 실행

---

## 8. Legal / Content Policy

- [ ] 이용약관 페이지 존재
- [ ] 개인정보 처리방침 페이지 존재
- [ ] 저작권/신고 안내 페이지 존재
- [ ] 퀴즈 생성 시 권리 확인 UX 존재
- [ ] 신고 reason에 저작권 항목 존재
- [ ] 권리자 연락 방법 추가 필요 여부 확인
- [ ] 실제 공개 전 법률 문구 검토

---

## 9. SEO / Sharing

- [ ] 기본 metadata title/description 정리
- [ ] Open Graph metadata 추가
- [ ] Twitter card metadata 추가
- [ ] favicon/app icon 확인
- [ ] 기본 공유 이미지 추가
- [ ] `/terms`, `/privacy`, `/copyright` index 여부 결정

---

## 10. Final Manual QA

아래는 실제 production 환경에서 확인한다.

- [ ] 신규 유저 가입/로그인
- [ ] 퀴즈 생성
- [ ] 이미지 포함 퀴즈 생성
- [ ] YouTube 포함 퀴즈 생성
- [ ] 퀴즈 공개
- [ ] 다른 유저가 퀴즈 플레이
- [ ] play count 증가
- [ ] 신고
- [ ] 관리자 신고 확인
- [ ] 관리자 비공개 처리
- [ ] 목록에서 비공개 퀴즈 미노출
- [ ] 작성자는 내 퀴즈에서 확인 가능
- [ ] 삭제 후 storage cleanup 확인
- [ ] Sentry/log/request_id로 오류 추적 가능

---

## 11. Release Decision

아래 항목이 모두 충족되면 공개 가능으로 판단한다.

- [ ] Frontend CI green
- [ ] Backend CI green
- [ ] Production build 성공
- [ ] Production backend deploy 성공
- [ ] DB migration 적용 완료
- [ ] Supabase RLS 확인 완료
- [ ] 필수 env/secrets 설정 완료
- [ ] Sentry frontend/backend 확인 완료
- [ ] Redis cache/rate limit 확인 완료
- [ ] 핵심 수동 QA 완료
- [ ] 정책 페이지 확인 완료

## Database migration rule

- Remote production DB는 Dashboard SQL Editor/Table Editor로 직접 schema 변경하지 않는다.
- 모든 schema 변경은 `supabase/migrations` SQL 파일로 관리한다.
- 변경 전에는 `supabase db push --dry-run`을 실행한다.
- 변경 후에는 `supabase migration list`로 local/remote history를 확인한다.
- 기존 remote schema는 baseline migration으로 고정한다.
- production DB에 `supabase db reset`을 실행하지 않는다.
