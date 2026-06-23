# Mudai Production Environment & Secrets Guide

Mudai production 환경에서 필요한 환경변수와 secret을 정리한 문서입니다.

이 문서에는 실제 secret 값을 적지 않습니다. 실제 값은 Vercel, Fly.io, Supabase, Upstash, Sentry 콘솔에서 관리합니다.

---

## 1. 원칙

- `.env`, `.env.local`, service role key, Redis token, Sentry auth token은 GitHub에 commit하지 않습니다.
- `NEXT_PUBLIC_` prefix가 붙은 값은 브라우저 번들에 노출될 수 있습니다.
- `SUPABASE_SERVICE_ROLE_KEY`, `SENTRY_AUTH_TOKEN`, `UPSTASH_RE