# Phase 4 — Launch Prep

## 목적
앱스토어 심사 통과 요건, 프로덕션 안정성, 베타 피드백 루프, 법무·마케팅 아티팩트를 모두 갖춘다. Phase 4 종료 시 사용자 일괄 세팅만 남기고, EAS 빌드 → TestFlight/Internal Testing 제출 가능.

## 선행 조건
- Phase 3 완료 (30단원 + 온보딩 + 알림 + 분석 스캐폴딩)
- 추가 패키지: `expo-updates`, `expo-file-system`, `expo-sharing`, `expo-mail-composer`, `@anthropic-ai/sdk` (dev)

## 구현 내역

### 컴플라이언스
- **Age gate** (`app/age-gate.tsx`) — 첫 실행 시 13+ 자기선언. 미선언 시 COPPA/GDPR-K 안내 후 차단. `settings-store`의 `ageVerified`/`ageBlocked` 플래그로 영속화
- **Account deletion** (Profile → Delete all my data) — 로컬 DB 전체 리셋 + 알림 취소 + settings 초기화 → age-gate로 재시작
- **Data export** (Profile → Export my data) — SQLite → JSON → 공유 시트 (`expo-sharing`)
- **법무 문서 초안** (`docs/legal/`) — Privacy Policy, Terms of Service, COPPA Notice. **모두 변호사 검토 전 초안 표시 유지**

### 안정성
- **Error boundary** (`components/error-boundary.tsx`) — React 트리 전역 catch, `captureError` analytics 전송, "Try again" 복구
- **Push permission re-request** (`services/permissions.ts`) — 이전 거부 시 iOS `app-settings:` / Android `openSettings()` 유도 Alert

### 심사 블로커 해결
- **Restore purchases** — 페이월 하단 링크 + `services/revenuecat.ts#restorePurchases`
- **Microphone usage description** — `app.json` infoPlist (Phase 2에서 추가됨)

### 분석 퍼널
`track()` 이벤트 확장: `lesson_opened`, `lesson_completed`, `review_session_started`, `review_card_graded`, `pronunciation_scored`, `paywall_viewed`, `paywall_purchase_attempt`, `paywall_purchased`, `paywall_restored`, `account_deleted`, `data_exported`, `feedback_submitted`, `age_gate_blocked`. 현재 콘솔 로그 only; Mixpanel SDK 연결은 사용자 세팅 단계

### 베타 피드백
- **In-app feedback** (`app/feedback.tsx`) — 4 카테고리 + 본문 → `expo-mail-composer` → `support@hangulstep.app` 메일 드래프트 (플랫폼/버전 자동 첨부)
- Mail 미설정 시 이메일 주소 복사 안내

### 마케팅 아티팩트
- **Store listing** (`docs/store/app-store-listing.md`) — 앱 이름, 서브타이틀, 프로모 텍스트, description (4000자), ASO 키워드, 카테고리, 심사 메모, What's New, 스크린샷 6장 촬영 가이드
- **Landing page** (`landing/`) — Next.js 15 + Tailwind. 히어로 + 3-feature + 이메일 waitlist. `/api/waitlist` 엔드포인트 (`WAITLIST_WEBHOOK_URL` 환경변수로 Resend/Mailchimp 등 연결)

### 인프라
- **eas.json** (Phase 3 설정 유지) — dev/preview/production 프로필
- **OTA**: `expo-updates` 설치됨 → `eas update` 명령어로 JS-only 업데이트 배포 가능

## 검증 방법
- **타입:** `npx tsc --noEmit` — 0 에러 (landing/ scripts/ 제외)
- **번들:** iOS 4.41 MB, Android 4.41 MB 성공
- **심사 필수 UX (수동):**
  - [ ] 첫 실행 → age gate → 13+ 확인 → 온보딩 → Home
  - [ ] age gate 13- 선언 → 영구 차단 화면
  - [ ] Profile → Export → JSON 파일 공유 시트 표시
  - [ ] Profile → Delete → 확인 alert → age gate 리디렉트 + 모든 데이터 삭제
  - [ ] Paywall → Restore purchases 링크 작동
  - [ ] Feedback → 4 카테고리 선택 → 메일 드래프트 오픈
  - [ ] Review session 중 강제 크래시 (개발자 도구) → Error boundary UI 표시

## 주의사항
- **법무 문서는 초안 전용** — `{LEGAL_ENTITY}`, `{JURISDICTION}`, `{SUPPORT_EMAIL}` 등 플레이스홀더 교체 + 변호사 검토 후 `hangulstep.app/privacy`, `/terms`로 배포
- **Landing 이메일 수집은 no-op 상태** — `WAITLIST_WEBHOOK_URL` 미설정 시 콘솔 로그만. 프로덕션 전 반드시 Resend/Mailchimp/ConvertKit 연결
- **Analytics 실제 전송 없음** — `initAnalytics()`는 SDK 미설치 시 no-op. 런칭 전 Mixpanel/Sentry SDK 통합 필요
- **Expo Go에서 마이크 / 알림 / MCP 풀 테스트 불가** — 반드시 EAS dev/preview 빌드에서 재현
- **ErrorBoundary는 React 트리 에러만 캐치** — Promise rejection은 별도 `unhandledRejection` 핸들러 필요 (Phase 5)

## 사용자 일괄 세팅 (Phase 1~4 누적)

| # | 항목 | 사용처 |
|---|------|--------|
| 1 | Supabase 프로젝트 + [schema.sql](../supabase/schema.sql) 적용 + EXPO_PUBLIC_SUPABASE_* | 클라우드 동기화 (Phase 5) |
| 2 | EAS 계정 + `eas login` + `eas build:configure` | iOS/Android 빌드 |
| 3 | RevenueCat + iOS/Android API key | 실 결제 |
| 4 | App Store Connect + Play Console 앱 생성 + 구독 상품 3종 등록 | 결제 상품 |
| 5 | Gemini API 키 (AI Studio) + Cloudflare R2 버킷 + `R2_BASE_URL` | 오디오 생성·배포 |
| 6 | Sentry DSN + Mixpanel token + SDK 설치 (`npx expo install @sentry/react-native mixpanel-react-native`) | 프로덕션 분석 |
| 7 | ANTHROPIC_API_KEY → `node scripts/ai-proofread.mjs` → `apply-proofread.mjs --apply` | 문장 290개 AI 교열 (~$1-2) |
| 8 | Gemini 3.1 Flash TTS → `node scripts/generate-tts.mjs` → R2 업로드 → Supabase `audio_url` 업데이트 | 오디오 생성 |
| 9 | `landing/` → Vercel 배포 + `WAITLIST_WEBHOOK_URL` | 사전 등록 랜딩 |
| 10 | 변호사 검토 → `docs/legal/*.md` → hangulstep.app/privacy, /terms | 심사 필수 |
| 11 | 스크린샷 6장 × 3 디바이스 촬영 (스타일 가이드: `docs/store/app-store-listing.md`) | 스토어 심사 |
| 12 | TestFlight + Internal Testing 업로드 (`eas submit`) + 베타 테스터 50명 초대 | 베타 |

## 다음 단계 (Phase 5 = 출시 후)
- [ ] Mixpanel 퍼널 분석 → D1/D7/D30 retention 측정 → KPI 대시보드
- [ ] A/B 테스트: 무료 한도 1 lesson/day vs 2 lessons/day
- [ ] 콘텐츠 확장 30 → 100 단원 (기획서 목표)
- [ ] K-드라마 클립 라이선스 협상 (기획서 4.4)
- [ ] 2차 언어 추가 (일본어 → 베트남어 → 스페인어)
- [ ] AI 대화 파트너 (Claude API — 기획서 v1.2 기능)
