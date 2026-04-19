# Phase 1 — MVP Core

## 목적
로컬 SQLite 기반으로 **단어/문장 학습 + SM-2 간격 반복 복습**의 핵심 학습 루프를 종단간으로 구현한다. 외부 의존성(Supabase, 결제) 없이 Expo Go에서 완전히 동작한다.

## 선행 조건
- Phase 0 완료 (Expo + NativeWind + SQLite 기초)
- 추가 패키지: `expo-audio`, `expo-speech`, `expo-haptics` (`npx expo install` 자동 처리)

## 구현 범위

### 데이터 레이어
- `services/db.ts` — SQLite open + migrate (schema v1)
- `services/seed.ts` — TOPIK 1 기초 20 단어 / 30 문장 / 4 단원 시드
- `services/lessons.ts` — 단원/단어/문장 조회 + 진도 마킹
- `services/srs.ts` — SM-2 grading (ensureCard, gradeCard, listDueCards)
- `services/activity.ts` — 일일 활동 기록 + 연속일 계산
- `services/tts.ts` — expo-speech ko-KR (Phase 1 임시, Phase 2에 미리 생성 오디오로 교체)
- `services/haptics.ts` — tap/success/error (settings 토글 존중)
- `services/storage.ts` — zustand persist 어댑터 (AsyncStorage, ERR-007)

### 상태 관리
- `stores/settings-store.ts` — formality, dailyGoal, haptics (persist)

### UI 스크린
| 경로 | 역할 |
|------|------|
| `app/(tabs)/index.tsx` | Home — streak, today progress, 전체 단원 |
| `app/(tabs)/learn.tsx` | 테마별로 그룹핑된 단원 리스트 |
| `app/(tabs)/review.tsx` | SRS 진입 (due count + CTA) |
| `app/(tabs)/explore.tsx` | 테마 필터 |
| `app/(tabs)/profile.tsx` | 통계, formality 기본값, 일일 목표, haptics |
| `app/lesson/[id].tsx` | 단원 상세 — 단어 리스트 + formality 필터 문장 + 완료 CTA |
| `app/review/session.tsx` | SRS 세션 — 뒤집기 + Again/Hard/Good/Easy 4단계 |

### 컴포넌트
- `components/lesson-card.tsx` / `components/word-card.tsx` / `components/sentence-card.tsx`
- `components/formality-toggle.tsx` / `components/stat-pill.tsx`

## 핵심 플로우
1. **학습 루프:** Home → Lesson 선택 → 단어/문장 학습 → "Mark complete" → 모든 카드 SRS에 등록 + lesson_progress.completed_at 기록
2. **복습 루프:** Home/Review → due 카드 최대 30개 로드 → Hangul 프롬프트 → "Show answer"로 뜻 공개 + TTS 자동 재생 → 4단계 grade → SM-2가 다음 due_at 계산
3. **일일 통계:** 카드 리뷰/레슨 완료마다 `daily_activity` 누적 → Home의 `cards_reviewed / dailyGoal` 진행도 + streak

## 검증 방법
- **타입:** `npx tsc --noEmit` — 0 에러
- **빌드:** `npx expo export --platform ios` / `--platform android` — 번들 생성 성공 (각 4 MB)
- **UX (수동):**
  - [ ] 첫 실행 시 로딩 화면 → 20 단어 시드 완료 → Home 렌더
  - [ ] 단원 진입 → 단어/문장 보기 → formality All/Casual/Polite/Formal 전환
  - [ ] "Mark complete" → 모든 카드가 SRS due로 등록됨 (Review 탭 카운트 증가)
  - [ ] Review session → 4단계 grade → 다음 카드 / 마지막 후 자동 종료
  - [ ] 1회 이상 학습한 날 기준 streak = 1

## 주의사항
- **웹 번들(ERR-006):** expo-sqlite 웹은 wa-sqlite WASM이 export 시 에러 → Phase 1은 iOS/Android만 타겟. 웹 지원은 Phase 3+ 결정
- **TTS:** expo-speech는 기기 OS TTS를 사용 → 품질/음성 일관성 낮음. Phase 3에서 Gemini TTS로 사전 생성 오디오 교체
- **MMKV 보류(ERR-007):** Expo Go 호환 위해 AsyncStorage 사용 중. 개발 빌드 전환 시 MMKV v4 API (`createMMKV`)로 복귀 가능

## 다음 단계 (Phase 2 입구)
- [ ] 사용자 세팅: Supabase 프로젝트 생성 + schema 적용 + `.env` 주입
- [ ] RevenueCat 계정 + iOS/Android IAP 상품 설정
- [ ] 단원 수 30개로 확장 (단어 300개, 문장 600개)
- [ ] 사전 생성 오디오 파이프라인 (Gemini TTS → Cloudflare R2)
- [ ] 음성 인식 발음 평가 (expo-speech-recognition)
