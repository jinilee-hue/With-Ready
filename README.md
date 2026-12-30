# Phonics Ready (폴더 With-Ready)

이름: 2026-12-22 "With Ready" → "With Phonics Ready" → **"Phonics Ready"**(사용자: 너무 길어). 폴더·저장소·주소는 With-Ready 그대로.

5세 유치부 입학 예비생에게 주는 콘텐츠 플랫폼 (2026-12-22 시작).
디자인 스타일은 With Family D안(카드)을 가져오고, 구성·내용은 With Family와 따로 간다.

## 공개

https://jinilee-hue.github.io/With-Ready/ (repo `jinilee-hue/With-Ready`, PUBLIC, GitHub Pages main `/`).
시안 링크: `?at=home&wk=box&week=3&demo` (A 선물상자) · `?at=home&wk=road&week=3&demo` (B 길) · `weeks.html` · `bg.html`.
Pages 는 파일을 10분 캐시하니 바꾼 css/js 는 다시 올릴 때 확인을 ⌘⇧R 로.

## 실행

```
cd ~/Documents/Jini/2026/Phonics/With-Ready
python3 -m http.server 5471 --bind 127.0.0.1
```

http://127.0.0.1:5471/ — 테스트 링크: `?at=login`, `?at=home`(로그인돼 있을 때), `?logout`(로그인 지움),
`?week=N`(N주차인 것처럼 — 예: `?at=home&week=7` 이면 7주 전부 열림), `?wk=tiles|box|road`(주차별 모양),
`?view=week|menu`, `?demo`(Guest 로그인 + 지난 주는 거의 본 상태). **주차별 시안 비교: `weeks.html`** (A 선물상자 · B 길), **배경 시안 비교: `bg.html`** (`?bg=2` = 배경 2안)

**시연 설정**: `js/home.js` 의 `DEMO_WEEK = 3` — 날짜와 상관없이 3주차까지 열림(사용자 2026-12-22). 실제 날짜로 돌리려면 0. `?week=N` 이 우선.

## 화면

(타이틀은 2026-12-22 일단 뺌 — `?at=splash` 로만) 로그인 → 홈

- 홈: 2027-01-11(월)부터 7주(월~금 주차) 동안만 여는 콘텐츠. 상단 **주차별 | 메뉴별** 전환(마지막 선택을 기억).
  - 주차별 — **A 선물상자로 결정**(사용자 2026-12-22, 기본). B 길·타일은 `?wk=road` · `?wk=tiles` 로만 남김:
    - tiles: 1~7주 타일(처음 버전) + 아래에 고른 주 콘텐츠.
    - box(시안 A) · road(시안 B)는 **지도 먼저 → 주를 누르면 그 주 목록 화면**(사용자 2026-12-22). 지도 그림은 헤더 뒤까지 화면 전체(`.home.mapmode`),
      길·상자는 헤더 아래에 놓이고
      (`layoutMap()` 이 높이·길·자리를 잰다, 세로 화면은 길이 위→아래로 굽이침), 목록 화면엔 '전체 주차'(= 주차별 탭 다시 눌러도) 로 복귀.
    - box: 알파벳 언덕(land-1) 위 길을 따라 선물상자 7개가 집처럼 선다. 이번 주 상자는 흔들림 → 누르면 들썩이며 힘 모음 → 뚜껑이 돌며 날아가고
      빛·고리·별 → 보보·누누·타타가 차례로 튀어나옴 → 카드가 상자에서 쏟아지며 목록(`wr.opened`). 연 상자는 그 주 친구가 튀어나와 손 흔들고 목록.
    - road: 들판 위 정거장 7개, 보보·타타·누누가 고른 주로 깡충깡충 이동 후 목록. 다 본 주는 깃발, 잠긴 주는 구름. 배경 `?bg=2` = 파스텔 골짜기.
    - 한 주 콘텐츠: 메뉴(챈트·알파벳송·레터송·게임)로 나누지 않고 **한 줄 가로 스와이프**, 카드 크게(화면 높이 허용치까지).
      마우스는 오른쪽 위 화살표나 끌기로 넘긴다(터치 기기는 화살표 없음). 재생 후 돌아와도 보던 위치 유지.
  - 메뉴별 — 위쪽 아이콘 4개(흰 칸, 고른 것만 남색 테두리, 이름 없음) · 제목 남색. Chant·Letter Song·G-Learning = 틀 없이 **한 줄 가로 스와이프** ·
    Alphabet Song = TV(넓은 화면에선 TV 고정, 채널 목록만 스크롤) · **Letter Song = 의인화한 글자 캐릭터 카드 26장**(Figma AI 132:2–132:11,
    `assets/img/letters/a…z.webp`, 자르기 `~/.cache/agent-scratch/with-ready/letters/cut_letters.py`).
    **주차 표시 없음**(사용자 2026-12-22) — 순서대로 이어 놓고, 잠긴 것만 여는 날짜를 보인다.
  - 잠금: 이번 주까지만 열림(1/11 전에는 1주차만 미리 열림, 7주 뒤엔 전부 열림). 잠긴 것은 회색 + 여는 날짜.
  - 카드를 누르면 전체 화면으로 재생(영상·게임 iframe). **닫으면 카드에 기대 있던 친구가 자기 얼굴 스티커를 쾅 찍음**(`wr.done`, 처음 볼 때만).
    한 주를 다 보면 세 친구가 한 번 점프하는 축하(`wr.cheer`, 주마다 한 번, 칭찬 문구 없음).
  - 워크시트·학부모 화면은 없음(사용자 2026-12-22: 학생용 챈트·알파벳송·레터송·G-Learning 위주).
- 로그인: 학교 앞마당 그림 + 보보·누누·타타(회사 컷아웃 — AI 그림은 캐릭터를 틀리게 그려서)가 로그인 창 양옆에 선다(사용자 2026-12-22).
  **폰(세로 ≤600 · 가로 높이 ≤520)은 그림·캐릭터 없이 로그인 창만 화면 가득.**
  학부모 아이디·비밀번호, 간편 로그인 **카카오·네이버**(모양만 — Apple 은 iOS 앱이 생기면), 입학 코드 6자리, **회원가입**(둘러보기 대신 — 시연은 `?demo`).
- 회원가입(`?at=signup`): 학부모 이름 · 휴대폰(자동 하이픈) · 아이디(4자+) · 비밀번호(6자+) · 아이 이름 · [필수] 약관 동의 → 홈. 서버 없음, 아이디만 저장.
  서버 확인 없음. 비밀번호는 저장하지 않고, 아이디만 이 브라우저 localStorage `wr.auth` 에 둔다
  (With Family 의 `pp.*` 와 키가 겹치지 않게 `wr.` 접두사).

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 페이지 껍데기 |
| `weeks.html` | 주차별 시안 비교 페이지(A 선물상자 · B 길, 노트북 + 폰 크기) |
| `bg.html` | 배경 시안 비교 페이지(로그인 · 선물상자 · 길 — 1안 \| 2안, 노트북 + 폰) |
| `css/ready.css` | 토큰(With Family D `skin-d.css` 값) · 카드 얼굴 · 타이틀 · 로그인 |
| `css/home.css` | 홈: 헤더 · 주차별(tiles·box·road) · 메뉴별 판(무대·TV·글자 블록·선반) · 스티커 · 플레이어 · 축하 |
| `js/common.js` | 공통(저장소, 아이콘, 주차 색) |
| `js/ready.js` | 타이틀 · 로그인 흐름 |
| `js/home.js` | 홈 전체(주차별 3가지 모양, 메뉴별 판, 재생, 스티커 도장, 축하) |
| `js/data.js` | 7주 편성표 — **생성물**. `node tools/build_data.mjs` 로 다시 만든다 |
| `tools/build_data.mjs` | 편성 규칙: With Family `js/plan.js`(Constella 카탈로그)에서 읽어 주차별로 나누고 썸네일을 `assets/thumbs` 로 복사 |
| `js/wr-brand.js` | 브랜드(친구들이 튀어나오는 타일 + With Ready 워드마크). With Family `wf-brand.js` 복사본 |
| `tools/stickers.py` | 친구 얼굴 스티커(`assets/img/stickers/*.webp`)를 jump 그림에서 잘라 만든다 |
| `assets/` | 캐릭터(보보·타타·누누 jump, 로그인용 bobo-point·nunu-book·tata-stand), 손가락(hand), 그림 단어 6개, 썸네일 — With Family 에서 복사. 로고 타일 글자 폰트 Poly Teachers(`assets/fonts/PolyTeachers-Bold.woff2`, OFL 전문 `PolyTeachers-OFL.txt`, 2026-12-30 Lilita One 에서 교체) |
| `assets/img/bg/` | 배경 그림 `login-1`(학교 앞마당, 무지개 지움 — `~/.cache/agent-scratch/with-ready/derainbow.py`)·`land-1`(알파벳 언덕, Figma 130:2)·`road-1/2`. Figma AI(gemini-3.1-flash-image)로 생성 — Blend Station 파일 프레임 129:2–129:7. `login-2` = `road-2` 와 같은 그림(파스텔 골짜기, 사용자 2026-12-22 — 하늘 놀이터 대신, 하늘 놀이터 원본은 bg-src/login-2.png), 원본 PNG 는 `~/.cache/agent-scratch/with-ready/bg-src/`. 화면에서 흐려 보여 2026-12-22 Real-ESRGAN ×4 (`realesrgan-x4plus-anime`)로 키움 — 로그인·언덕 5504×3072, 길 6336×2688, WebP q90. 4배 PNG 마스터는 `bg-src/x4/` |
| `assets/img/box/` | 주차별 A 선물상자 7색 × back·front·lid. 원본 시트 `~/.cache/agent-scratch/with-ready/box/sheet.png`(Figma 131:6)를 배경과 같이 2026-12-22 Real-ESRGAN ×4 한 뒤 `cut_box.py` 자리를 4배로 다시 자름 — 1520×1880 WebP. 화면 비율은 그대로 380∶470. 흰 리본에 상자 색이 비치던 반사는 회색 음영만 남기고 채도를 낮춤. 뚜껑은 상자 색을 유지하고, 뚜껑·테두리 광택은 줄임 |

## 7주 편성 (임시안 — 사용자 확정 전)

목록마다 순서대로 7등분, 남는 것은 앞 주차로.

| 메뉴 | 원본 | 수 | 주당 |
|---|---|---|---|
| Chant | Star Jelly(L1·L3 Ss) · Puzzle · Word Family am · In Context | 18 | 3·3·3·3·2·2·2 |
| Alphabet Song | Alphabet Song 13 + Dance with ABC 8 (Live xmas 제외) | 21 | 4·3·3·3·3·3·2 |
| Letter Song | Phonics Letter Sound Chant A type, a→z | 26 | 4·4·4·4·4·3·3 |
| G-Learning | **내가 만든 파닉스 게임 7개만**(사용자 2026-12-22), 주 1개: Toy Catch → Croco → Eye Catch → Magic Block → Puzzle → Run → Match (레슨 게임은 `?lesson=주차`). Constella G-Learning 선반은 뺌 | 7 | 1·1·1·1·1·1·1 |

Constella 영상 주소는 dev 서버(devconstella-content)다 — 실제 배포 전에 운영 주소로 바꿔야 한다.
