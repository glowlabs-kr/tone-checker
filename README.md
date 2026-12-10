# 톤체커 — 공개용 PWA (Tone Checker, public web build)

퍼스널컬러 **옷장·색조 AI 스타일러**(`work/apps/tone-checker/index.html`)를 **아무 브라우저에서나 열리고 홈 화면에 설치되는 정적 PWA**로 배포한 것입니다.
빌드 도구 없이 이 폴더 하나를 그대로 올리면 됩니다(순수 HTML/CSS/JS + 정적 파일).

## 세 가지 기능

| 탭 | 하는 일 |
| --- | --- |
| 옷장 AI | 옷장·옷 뭉치 사진 한 장에서 4~6가지 색을 뽑아 아우터·상의·하의로 나누고, 톤 점수·코디 3세트·살 옷 목록을 만듭니다 |
| 색조 AI | 립·섀도·블러셔 파우치 또는 주얼리를 읽어 지금 제품 점수와 베이스/포인트/아이/치크 처방, 금속·보석 순위를 냅니다. 그 아래 **톤별 메이크업 제품 추천(SHOP MY TONE)** 이 실제 판매 제품과 호수, 몰 구매 버튼을 함께 보여 줍니다 |
| 단품 스캔 | 옷·화장품 한 점의 색을 100점으로 채점하고 대체 컬러를 제안합니다 |

사진은 기기 안에서만(canvas) 분석하고 서버로 보내지 않습니다. 결과는 localStorage에 남습니다.
옷장·색조 결과는 **요약 복사**(클립보드)와 **카드 저장**(PNG)으로 내보냅니다.

## 폴더 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체(화면·색 엔진·약관·설치 배너). 외부 JS/CSS 번들 없음 |
| `manifest.json` | PWA 매니페스트 — 이름/짧은 이름, `display: standalone`, `theme_color`, `background_color`, 아이콘 192·512(+maskable) |
| `sw.js` | 서비스워커 — 앱 셸 프리캐시, 오프라인 폴백, 폰트 CDN 런타임 캐시 (`VERSION` = `tonechecker-v6`) |
| `icon-192.png` · `icon-512.png` | 홈 화면 아이콘(`purpose: any`) |
| `icon-192-maskable.png` · `icon-512-maskable.png` | Android maskable |
| `apple-touch-icon.png` | iOS 홈 화면 아이콘 180×180 |
| `favicon.ico` | 브라우저 탭 아이콘 |
| `og.png` | 공유 카드 1200×630 (OG/Twitter) |
| `vercel.json` / `_headers` | 정적 호스팅 캐시 헤더(`sw.js` 무캐시 등) |

## 빌드와 검증

```bash
python3 work/deploy/build_tonechecker_public.py   # apps → public-apps 재빌드
python3 work/deploy/verify_tonechecker.py         # 정적 검사(참조·메타·PWA·금지문자열·SW·정적서버)
python3 work/deploy/ui_test_tonechecker.py        # Chromium 실브라우저 3탭·업로드·복사/카드·오프라인
python3 work/deploy/ui_test_tonechecker_v51.py    # v5.1 톤별 제품 카드·몰 버튼·9개 톤 순회
```

## 로컬 미리보기

```bash
cd work/public-apps/tone-checker
python3 -m http.server 8000   # http://localhost:8000
```

`localhost`는 보안 컨텍스트라 서비스워커·설치 배너까지 실제와 같게 동작합니다.

## 배포

GitHub Pages: `https://glowlabs-kr.github.io/tone-checker/` (저장소 `glowlabs-kr/tone-checker`, 루트).

```bash
GITHUB_PAT="$GITHUB_PAT" APP_ONLY=tone-checker python3 work/deploy/redeploy_glowlabs.py
# 임시 classic PAT(repo, 7일)를 발급해 쓰고, 끝나면 즉시 삭제합니다.
```

파일을 고쳐 다시 올릴 때는 `sw.js`의 `VERSION`을 올려야 이미 설치한 사람에게 새 화면이 도착합니다.

## 공개용으로 바꾼 것 (원본 미니앱 대비)

- **웹폰트** — Pretendard(jsDelivr 가변 폰트), Bodoni Moda·JetBrains Mono(Google Fonts). `display=swap`, `preconnect`. CSS 변수는 `'Pretendard Variable'`을 먼저 참조합니다.
- **메타데이터** — `<title>톤체커 — 옷장·색조 AI 스타일러`, description, `theme-color`(라이트/다크), `apple-mobile-web-app-*`, canonical, OG/Twitter 카드.
- **PWA** — `manifest.json`, `sw.js`, 192/512 + maskable 아이콘, 애플 터치 아이콘, 설치 배너(iOS는 공유 → 홈 화면에 추가 안내, Android/Chrome은 `beforeinstallprompt`, 14일간 닫기 기억).
- **앱 안 연결 링크 정리** — 옷장·색조 결과의 "이어서 묻기" 링크를 **코디 요약 복사 / 카드로 저장**(색조는 **처방 요약 복사 / 카드로 저장**)으로, 단품의 "비슷한 아이템 찾기"를 **공유하기**(navigator.share, 미지원 시 링크 복사)로 바꿨습니다.
- **개인정보 문구** — 톤 선택 시트 기본값 설명을 "예시 진단(딥 뉴트럴)"로 표기.
- **법적 고지** — 푸터의 이용약관·개인정보처리방침 모달. 오픈 베타 무료 제공(3조 이용 요금), 참고 정보 한계, 사진·분석 결과의 기기 내 처리, localStorage 보관·삭제, CDN 폰트로 인한 IP 전달까지 명시.
- **오픈 베타 무제한 무료** — 헤더 PRO 버튼 → `무제한 무료` 배지, 단품 스캔 카운터(`무료 스캔 n / 5`) → `무제한 무료 · 오픈 베타`, PRO 업그레이드 배너 → 무료 안내 카드, PRO 모달·`isPro`/`FREE_LIMIT` 잠금 코드 제거(`allowScan` 항상 true). 앱 원본(`work/apps/tone-checker`)은 그대로 두고 빌드 스크립트에서만 바꿉니다.

## 수익화 구조 (v5)

화면의 무료 기능은 그대로 두고, 수익으로 이어질 두 갈래를 미리 심어 두었습니다.

1. **쇼핑 제휴 버튼** — 코드 맨 위 `AFFILIATE_CONFIG` 하나로 관리합니다.
   - 옷장 AI의 `채울 칸 · 쇼핑(BUY LIST)` 항목, 색조 AI의 처방(립·아이·치크)과 주얼리 추천, 단품 스캔의 `SWAP(내 톤 컬러)` 아래에 **올리브영·무신사·쿠팡** 찾기 버튼이 붙습니다.
   - 검색어는 `추천 컬러명 + 품목 단어`(예: `딥 그린 니트`, `딥 로즈 립스틱`)로 만들고, 지금은 각 몰의 **공식 검색 주소**로 이동합니다(새 탭, `rel="noopener nofollow"`).
   - 제휴 프로그램에 붙을 때는 `stores.*.urlPrefix`·`tracking`을 채우고 `enabled`를 `true`로 바꾸면 모든 버튼이 그 링크를 거칩니다. 코드를 더 고칠 곳은 없습니다.
   - 버튼 아래에 "제휴 링크 연결 시 수수료를 받을 수 있어요 · 현재 베타는 공식 검색으로 이동" 고지를 둡니다.
2. **PRO 멤버십(월 4,900원) · 1회 캡슐 리포트(3,900원)** — 헤더의 `PRO · 리포트` 배지와 단품 스캔 하단 안내 카드의 `요금제` 버튼이 모달을 엽니다.
   - 모달은 ① 무료 베타(현재) ② PRO(보관함 무제한, 계절별 캡슐 옷장 PDF, 신상 대체템 매칭) ③ 1회 심층 쇼핑 리스트를 나란히 비교합니다.
   - 결제는 아직 연결하지 않았고, **출시 알림 신청**(관심 플랜 + 이메일·메모, 모두 선택)만 받아 `localStorage`(`tonecheck_pro_wait`)에 저장합니다.
   - 결제 페이지가 생기면 `PRO_CHECKOUT_URL`에 주소만 넣으면 신청 저장 뒤 그 페이지를 엽니다.

## 톤별 메이크업 제품 추천 (v5.1)

색조 AI 탭의 `SHOP MY TONE` 카드가 지금 고른 톤에 맞는 **실제 판매 제품과 호수**를 베이스 립·포인트 립·아이 음영·치크로 나눠 6~8개 보여 줍니다(카드마다 올리브영·쿠팡·무신사 뷰티 버튼).

- 목록은 `TONE_PRODUCTS` 하나에 톤 id별로 들어 있고, 항목은 `{ role, brand, product, shade, why }` 다. 톤을 바꾸면 카드가 다시 그려집니다.
- 버튼 검색어는 **브랜드 + 제품명 + 호수**(예: `클리오 크리스탈 글램 틴트 11 멜로우피그`)로, 기존 `shopUrl()` 을 그대로 거칩니다. 그래서 `AFFILIATE_CONFIG` 의 `urlPrefix`·`tracking` 을 채우고 `enabled` 를 켜면 이 버튼에도 제휴 링크가 붙습니다.
- 버튼 이름은 `AFFILIATE_CONFIG.stores.*.btnLabel`(`올리브영에서 구매`·`쿠팡에서 구매`·`무신사 뷰티`)로 바꿀 수 있습니다. 비우면 예전처럼 짧은 몰 이름을 씁니다.
- 브랜드·제품명·호수는 2026-12 올리브영·마켓컬리 판매 목록에서 확인한 것만 넣었습니다(롬앤·클리오·페리페라·데이지크·릴리바이레드). 한정판·단종 호수는 피했고, 가격·재고·기획 구성은 각 몰 표시를 따릅니다.
- 주얼리 모드에서는 이 카드를 숨깁니다(금속·보석 순위 카드만 남깁니다).

## 남은 플레이스홀더

- `support@example.com` — 약관·개인정보 문의 주소(출시 전 임시).
- 제휴 링크 없이 공식 검색 주소로만 이동합니다(`AFFILIATE_CONFIG.enabled = false`). 제휴 코드는 `urlPrefix`·`tracking` 자리에만 넣습니다.
- PRO 결제는 열려 있지 않습니다(`PRO_CHECKOUT_URL` 빈 값). 결제·구독을 실제로 열 때는 약관 3조와 이 문서를 함께 고쳐야 합니다.
