<h1 align="center">⚽ 한국외대 스포츠 경기 중계 플랫폼, 훕치치 🏀</h1>

<p align="center">
<img width="320" alt="훕치치 소개 이미지" src="https://github.com/hufscheer/client_v2/assets/88662637/86958904-0640-4a85-a745-10ed4f4d5c94" />

<h3 align="center">실시간 소통과 응원을 통해 다양한 스포츠 경기에 참여해보아요!</h3>
<p align="center">
<b>"경기를 관람하고 싶은데, 혼자 보기는 부끄러워.."</b><br />
<b>"수업 마치고 부랴부랴 경기장에 갔는데, 아는 사람이 없어서 점수를 물어볼 수가 없어.."</b><br />
<b>"일정이 있어서 지금 경기 상황이 어떤지 확인하러 갈 수가 없어.."</b><br />
</p>

<p align="center">
이제는 걱정하지 마세요!
</p>

<p align="center">  
📣 훕치치와 함께라면 언제, 어디서든 진행 중인 경기의 실시간 정보를 확인할 수 있어요! <br />
💬 경기를 관람하고 있는 학우들과 소통하며 한 마음으로 응원할 수 있어요!
</p>

<p align="center">
  🔗 <a href="https://www.hufscheer.com/">관객용 서비스</a> <br/>
  🔗 <a href="https://manager.hufscheer.com/">매니저용 서비스</a>
</p>

<br /><br />

## 기술 스택

| 구분        | 기술                                                          |
| ----------- | ------------------------------------------------------------- |
| 공통        | TypeScript, Turborepo, pnpm, oxlint, oxfmt, husky, Commitlint |
| 프론트엔드  | React 19, Next.js 16 (App Router), TanStack Query, ky, STOMP  |
| 스타일      | Tailwind CSS 4 (앱), vanilla-extract (`@hcc/ui`)              |
| 테스트·문서 | Vitest, Storybook (`@hcc/ui`)                                 |
| CI / 배포   | GitHub Actions / Vercel                                       |

## 구성

| 경로             | 설명                                                 |
| ---------------- | ---------------------------------------------------- |
| `apps/spectator` | 관객용 앱                                            |
| `apps/manager`   | 매니저용 앱. 데스크톱 화면은 `/desktop` 경로에 있다. |
| `packages/*`     | 두 앱이 함께 쓰는 `@hcc/*` 패키지                    |

## 시작하기

Node.js 20 이상과 pnpm 10이 필요하다.

1. 의존성을 설치한다.

   ```bash
   pnpm install
   ```

2. 실행할 앱 폴더에 `.env.local`을 만들고 환경 변수를 넣는다. 값은 팀원에게 받는다. `.env*` 파일은 커밋되지 않는다.

   | 변수                                      | 앱           | 용도                                                                                                               |
   | ----------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------ |
   | `API_BASE_URL`                            | 둘 다 (필수) | API 서버 주소                                                                                                      |
   | `NEXT_PUBLIC_SOCKET_URL`                  | 둘 다        | STOMP 소켓 주소. spectator에서 비우면 실시간 갱신이 동작하지 않고, manager는 `API_BASE_URL`에서 만든다.            |
   | `NEXT_PUBLIC_API_ENV`                     | manager      | 데스크톱의 서버 표시(`prod` 또는 `dev`). 비우면 `API_BASE_URL`로 정한다.                                           |
   | `NEXT_PUBLIC_FIREBASE_*`                  | spectator    | 푸시 알림. `API_KEY`, `PROJECT_ID`, `MESSAGING_SENDER_ID`, `APP_ID`, `VAPID_KEY` 중 하나라도 없으면 알림이 꺼진다. |
   | `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GTM_ID` | spectator    | 분석 도구. 개발 서버에서는 쓰지 않는다.                                                                            |

3. 개발 서버를 실행한다.

   ```bash
   pnpm dev:spectator # http://localhost:11113
   pnpm dev:manager   # http://localhost:11114
   ```

검증 명령, 코드 규칙, 브랜치 흐름은 [`CLAUDE.md`](CLAUDE.md)에, 도메인 용어는 [`.claude/rules/domain.md`](.claude/rules/domain.md)에 있다.
