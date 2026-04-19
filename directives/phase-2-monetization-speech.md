# Phase 2 — Monetization, XP, Pronunciation

## 목적
Freemium 구독 인프라, XP/레벨 시스템, 발음 녹음 평가, 사전 생성 오디오 재생 파이프라인을 구축한다. 실제 결제·오디오 자산 연결은 Phase 3의 EAS 개발 빌드에서 마무리되지만, 이번 단계에서 상위 UX와 코드 경로가 모두 갖춰진다.

## 선행 조건
- Phase 1 완료 (학습 + SRS)
- 추가 패키지: `expo-speech-recognition`, `expo-audio` (이미 설치)
- Expo 개발 빌드 필요 (Phase 3에서 EAS로 생성) — `expo-speech-recognition`은 Expo Go 미지원

## 구현 내역

### 데이터 스키마 (v2)
- `user_profile` — xp_total, level, premium_until (single-row, id=1)
- `pronunciation_scores` — card_type, card_id, score (0..1), recognized_text, created_at
- `daily_activity` ALTER — `xp_earned`, `pronunciation_tries` 컬럼 추가 (v1 → v2 마이그레이션 코드 포함)

### 서비스 레이어
| 파일 | 역할 |
|------|------|
| `services/profile.ts` | XP 누적 + level 자동 계산, premium_until 관리 |
| `services/limits.ts` | 무료 티어 cap (`lesson` 1/일, `srs` 20/일, `pronunciation` 5/일, `minutes` 15/일) |
| `services/revenuecat.ts` | 상품 목록 + 구매 mock (키 미설정 시 로컬 premium 시뮬레이션) |
| `services/pronunciation.ts` | expo-speech-recognition wrapper + Levenshtein 기반 스코어링 (0..1) |
| `services/tts.ts` | 오디오 URL이 있으면 expo-audio 재생, 없으면 expo-speech fallback |
| `services/activity.ts` | XP/발음 시도 컬럼 추가 (recordCardReview/recordLessonComplete/recordPronunciationTry) |

### 상태 관리
- `stores/subscription-store.ts` — isPremium, expiresAt (root layout에서 `useHydratePremium`으로 DB 동기화)

### 신규 UI
- `app/paywall.tsx` — 3개 상품(연/월/평생) + 7일 무료 체험 + benefits 리스트
- `app/pronunciation/[id].tsx` — 단원 단어를 순차적으로 음성 녹음 → 점수(0~100%) → Retry/Next
- `components/xp-bar.tsx` — 현재 레벨, 현재 XP, 다음 레벨까지 남은 XP, 프로그레스 트랙

### XP 정책
| 액션 | XP |
|------|----|
| 리뷰 실패 (Again) | 2 |
| 리뷰 정답 (Hard) | 10 |
| 리뷰 Good | 15 |
| 리뷰 Easy | 20 |
| 단원 완료 | 50 |
| 발음 통과 (≥70%) | 12 |

### 무료 티어 게이팅
- **Lesson:** 하루 1 단원 완료 시 "Mark complete" → 페이월 안내
- **Review:** 하루 20 카드 한도 → 세션 빈 상태에서 "Go Premium" CTA
- **Pronunciation:** 하루 5 시도 한도 → 녹음 직전 게이팅
- **Premium:** 모든 cap 해제 (`checkLimit` 이 Infinity 반환)

### 앱 설정 (app.json)
- iOS: `NSMicrophoneUsageDescription`, `NSSpeechRecognitionUsageDescription`
- Android: `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS` (prebuild 자동 주입)
- 플러그인: `expo-speech-recognition` (microphone + speech recognition 권한 메시지 설정)

## 검증 방법
- **타입:** `npx tsc --noEmit` — 0 에러
- **번들:** `npx expo export --platform ios|android` — 4.1 MB 내외 성공
- **UX (dev build 필요):**
  - [ ] Home에서 "Go Premium" → 페이월 열림 → 상품 선택 → (mock) 구매 → Profile "Premium active"
  - [ ] 무료 상태에서 2개 단원 연속 완료 → 2번째 시 cap 안내 + 페이월 CTA
  - [ ] 리뷰 세션 20회 완료 → 21번째 시도 시 "Daily limit reached" 화면
  - [ ] Pronunciation 화면에서 마이크 권한 요청 → 한국어 발음 → 점수 표시 → 70% 이상 시 XP +12
  - [ ] 리뷰/레슨 완료 시 XP bar 프로그레스 증가 + 레벨업 시 Level 숫자 증가

## 주의사항
- **Expo Go 미호환(확정):** Phase 2부터는 `expo-speech-recognition` + 향후 RevenueCat + MMKV 복귀로 인해 Expo Go로 실행 불가. EAS dev client 빌드 필요 (Phase 3 세팅 목록에 포함)
- **RevenueCat mock:** `services/revenuecat.ts`의 `purchase()`는 키 미설정 시 로컬에서 성공 처리. 실 결제는 `react-native-purchases` 설치 + dev build + App Store Connect/Play Console 상품 등록 후 connect
- **한글 STT 스코어링:** 현재는 정규화 후 Levenshtein 유사도. 음소 수준 평가는 Phase 3에서 Whisper 등 외부 API 검토 (기획서 9장 리스크 대응)
- **오디오 URL:** `words.audio_url` / `sentences.audio_url` 컬럼은 비어있음. Gemini TTS → R2 업로드 파이프라인 연결 전까지는 전부 device TTS fallback

## 다음 단계 (Phase 3 입구)
- [ ] 사용자 세팅 (일괄): Supabase URL/key, RevenueCat iOS/Android API key, `eas.json` 생성
- [ ] `npx expo install react-native-purchases` + `initRevenueCat()`에서 실제 `Purchases.configure()` 호출
- [ ] 콘텐츠 확장 30단원 / 500단어 / 1200문장
- [ ] Gemini TTS 오디오 생성 스크립트 + R2 업로드 + DB `audio_url` 채우기
- [ ] Mixpanel + Sentry 통합
