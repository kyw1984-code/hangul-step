# Phase 3 — Content, Analytics, Beta Prep

## 목적
콘텐츠를 30단원 규모로 확장하고, 베타 배포에 필요한 EAS 구성, 분석 스캐폴딩, 일일 알림, 온보딩 플로우, TTS 생성 파이프라인을 갖춘다. Phase 3 종료 시 EAS dev/preview 빌드로 내부 50명 베타 테스터에게 배포할 수 있는 상태가 된다.

## 선행 조건
- Phase 2 완료 (결제/XP/발음)
- 추가 패키지: `expo-notifications` (자동 설치됨)
- Gemini API 키 (선택) — 콘텐츠 오디오 생성 시에만 필요 (https://aistudio.google.com/app/apikey)
- 사용자 세팅: EAS 계정, RevenueCat, Supabase (Phase 3 말미에 일괄 처리)

## 구현 내역

### 콘텐츠 확장
- **30 단원** (`SEED_LESSONS`) — 무료 20개 + 유료 10개
- **150 단어** (`SEED_WORDS`) — TOPIK 1 핵심 어휘 + K-컬처 고빈도
- **290 문장** (`SEED_SENTENCES`) — 반말/해요체/합쇼체 혼합, 20/50/30% 대략 비율

무료 단원: 인사, 사람, 음식, 행동, 숫자(한자어/고유어), 요일, 시간대, 가족, 신체, 색, 의복, 날씨, 계절, 쇼핑, 식당, 방향, 교통, 감정, 취미 (20개)

프리미엄 단원: 형용사, 장소, 집 물건, 학교, 동사 확장, 의문사, 시간 표현, TOPIK 고빈도, K-드라마 필수 표현, 사무실 (10개)

### 프리미엄 게이팅
- `<LessonCard>`가 `is_premium && !isPremium` 조건에서 lesson detail 대신 `/paywall`로 라우팅 (`useIsPremium` 훅)
- 카드 배경 dim + lock 아이콘 자연스럽게 유지

### TTS 생성 스크립트
- `scripts/generate-tts.mjs` — `seed.ts`를 정규식으로 파싱 → **Gemini 3.1 Flash TTS** (voice: Kore) → `output/tts/*.wav` → `manifest.json`
- 출력 포맷: 24 kHz mono 16-bit PCM (WAV 헤더 래핑). 파일당 평균 ~96 KB. 전체 440 파일 ≈ 42 MB
- 사용법:
  ```
  GEMINI_API_KEY=... \
  R2_BASE_URL=https://cdn.hangul-step.com/tts \
  node scripts/generate-tts.mjs
  ```
- 옵션: `MODEL`, `VOICE_NAME` (Puck/Charon/Zephyr/Fenrir 등 30개 프리셋), `DELAY_MS` (rate limit 조절), `START_FROM` (재시작)
- manifest를 기반으로 Supabase `words.audio_url` / `sentences.audio_url` 업데이트 (SQL 스냅샷은 Phase 4에서 생성)
- CDN egress 절감이 필요하면 ffmpeg로 WAV → MP3 변환 (별도 단계)

### 분석 스캐폴딩
- `services/analytics.ts` — `track(event, props)` / `identify(user, traits)` / `captureError(err)` 래퍼
- Mixpanel/Sentry SDK는 선택 설치. 미설정 시 `__DEV__` 콘솔 로그만 기록 → 프로덕션에서는 no-op
- 현재 훅된 이벤트: `app_open`, `onboarding_completed`
- Phase 4에서 `lesson_opened`, `review_session_started`, `paywall_purchased` 등 추가

### 일일 알림
- `services/notifications.ts` — 채널 설정 + 권한 요청 + `scheduleDailyReminder(hour, minute)`
- 기본 19:00 (7 PM) 한국어 학습 알림
- 온보딩 마지막 단계에서 opt-in. `settings-store`의 `reminderEnabled` 플래그로 토글 가능

### 온보딩 플로우 (`app/onboarding.tsx`)
- 4-step 가이드: 인사 → 존댓말 선택 → 일일 목표 → 알림 opt-in
- 완료 시 `onboardingComplete` 플래그 true → 다음 실행부터 (tabs)로 직행
- Root layout의 `<OnboardingGate>`가 segments 체크 후 리디렉트

### EAS 배포 구성
- `eas.json`: `development` (dev client, simulator OK), `preview` (internal distribution APK/IPA), `production` (auto-increment build number)
- 채널: preview/production 분리 → OTA 업데이트 단순화
- TestFlight 제출 시 `eas submit --platform ios --profile production` (ascAppId 사용자 기입)

### app.json 변경
- `expo-notifications` 플러그인 등록 (`color: "#2b55e0"`)

## 검증 방법
- **타입:** `npx tsc --noEmit` — 0 에러
- **번들:** iOS 4.34 MB, Android 4.41 MB 성공
- **콘텐츠 무결성 (수동):**
  - [ ] 첫 실행 시 온보딩 4-step 통과 → Home에 30개 단원 리스트
  - [ ] 무료 단원 20개 진입 가능, 21번째부터 LessonCard 탭 시 페이월
  - [ ] 19:00 알림 스케줄 확인 (Settings/notifications → scheduled)
- **TTS (수동):**
  - [ ] `GEMINI_API_KEY` 환경변수 설정 (Google AI Studio에서 발급)
  - [ ] `node scripts/generate-tts.mjs` → `output/tts/` 에 290+150=440 WAV 생성 확인
  - [ ] 샘플 5개 재생 → 한국어 발음 품질 확인 (Kore voice가 어색하면 `VOICE_NAME=Puck`/`Charon` 등 재시도)

## 주의사항
- **콘텐츠 품질:** 현 시드는 일관된 문법·정규화 초안. Phase 4에서 원어민 교열 필수. 특히 반말/해요체/합쇼체 구분이 어색한 몇 문장이 있을 수 있음
- **TTS 비용:** Gemini 3.1 Flash TTS (preview). 무료 tier 범위 내에서 440 클립 생성 가능. Prod 수준은 AI Studio 대시보드에서 실 사용량 확인 후 R2 업로드 권장
- **TTS 음성 이름:** 모든 voice가 영어 이름(Kore/Puck/Charon 등)이지만 한국어 입력에도 동작. 기본 Kore는 여성적 톤, Puck은 중성. 샘플 테스트 후 고정 권장
- **알림 권한 (iOS):** 첫 실행 시 온보딩에서 요청. 거부 후 재요청은 시스템 설정 이동 유도 필요 (Phase 4 폴리싱)
- **로컬 DB 마이그레이션:** 기존 테스터가 4단원 seed로 설치 → 30단원 seed로 업그레이드 시 `seedIfEmpty`가 `COUNT(*) >= SEED_LESSONS.length` 조건으로 재시딩 트리거. 기존 진도 영향 없음

## 다음 단계 (Phase 4 = 출시 준비)
- [ ] 사용자 일괄 세팅 (맨 마지막 단계):
  - Supabase 프로젝트 + schema 적용 + `.env` 작성
  - EAS 계정 + `eas login` + `eas build:configure`
  - RevenueCat 계정 + iOS/Android API key + 상품 등록
  - Gemini API 키 (AI Studio) + Cloudflare R2 계정 + `R2_BASE_URL` 결정
  - Sentry 프로젝트 + DSN / Mixpanel 프로젝트 + token
  - App Store Connect + Google Play Console 앱 생성
- [ ] 원어민 검수 (문장 290개)
- [ ] TestFlight + Google Internal Testing 배포
- [ ] 베타 피드백 수집 폼 (Tally.so / Typeform)
- [ ] 랜딩 페이지 (Vercel)
