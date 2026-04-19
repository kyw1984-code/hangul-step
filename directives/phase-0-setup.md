# Phase 0 — Setup

## 목적
Hangul Step 앱의 기초 환경 구축. 코드 구조, 스타일 시스템, 백엔드 연동 지점을 준비하고 Phase 1 MVP 구현에 진입할 수 있는 상태로 만든다.

## 확정된 결정 사항
- **앱 이름:** Hangul Step
- **초기 런칭 언어:** 영어(en) 단일
- **기존 자음/모음 앱(Hangulhero):** 완전 별도 — 공통 인증/SSO 없음

## 선행 조건
- Node 22+, npm 10+
- Expo SDK 54 (설치 완료)
- Supabase 프로젝트 (URL/Anon key는 `.env`에 주입)

## 폴더 구조
```
hangul-step/
├── app/                  # Expo Router 화면
│   ├── _layout.tsx       # QueryClient + SafeAreaProvider + ThemeProvider
│   └── (tabs)/           # 탭 라우트 (Phase 1에서 Hangul Step 용으로 재구성)
├── components/           # 재사용 UI
├── constants/
│   ├── app.ts            # 앱 상수 (이름, 로케일, Freemium 한도)
│   ├── srs.ts            # SM-2 파라미터 + reviewCard()
│   ├── formality.ts      # 반말/해요체/합쇼체 타입
│   └── theme.ts          # 색상
├── hooks/                # useColorScheme 등 (nativewind 기반)
├── services/
│   └── supabase.ts       # Supabase 클라이언트 (AsyncStorage persist)
├── stores/               # Zustand 스토어 (Phase 1)
├── supabase/
│   ├── schema.sql        # 테이블 + RLS + handle_new_user 트리거
│   └── types.ts          # DB row 타입
├── directives/           # 작업별 SOP
├── global.css            # Tailwind directives
├── tailwind.config.js    # darkMode: 'class' (ERR-001)
├── babel.config.js       # nativewind 프리셋
└── metro.config.js       # withNativeWind
```

## 실행 절차 (재실행 시)
1. `cd hangul-step && npm install`
2. Supabase 프로젝트 생성 → SQL Editor에서 `supabase/schema.sql` 실행
3. Supabase 설정 → API → URL, anon key 복사 → `.env` 작성 (`.env.example` 참조)
4. `npx tsc --noEmit` → 에러 0개 확인
5. `npx expo start` → 기기/시뮬레이터에서 기본 화면 로드 확인

## 검증 방법
- **타입:** `npx tsc --noEmit` 통과
- **빌드:** Metro 번들러 에러 없이 시작
- **스타일:** 임의 화면에 `<View className="flex-1 bg-brand-500">` 렌더링 → 브랜드 색상 표시
- **다크모드:** `useColorScheme()` 훅에서 `setColorScheme('dark')` 호출 → UI 전환 (ERR-001/003 방지)
- **DB:** Supabase Studio에서 테스트 계정 생성 → `public.users`에 row 자동 생성 (handle_new_user 트리거)

## 주의사항
- **네이티브 컴포넌트 스타일 (ERR-002/004):** `LinearGradient`, `WebView`, Map 등은 `className` 대신 `style` prop 사용
- **다크모드 API (ERR-003):** RN의 `Appearance.setColorScheme` 사용 금지, `nativewind`의 `useColorScheme` 훅만 사용
- **Supabase 키:** `EXPO_PUBLIC_` 접두사가 붙은 값만 클라이언트 번들에 포함됨. service_role 키는 절대 앱에 넣지 않음
- **expo-sqlite 웹 FTS5 (ERR-006):** 단어 검색 기능 추가 시 FTS5 가용성 체크 후 fallback 필요

## 다음 단계 (Phase 1 진입 조건)
- [ ] Supabase 프로젝트 생성 + schema 적용
- [ ] `.env` 작성 (EXPO_PUBLIC_SUPABASE_URL / ANON_KEY)
- [ ] 시드 데이터: 단어 50개, 문장 120개, 단원 5개 (1개월차 목표)
- [ ] Figma 와이어프레임 (홈/학습/복습/프로필/탐색)
