# AI 아지트 정규 맴버십 모집

신청 페이지: `/` · 관리자 페이지: `/admin`

성함, 연락처, 이메일(선택), 관심 분야(선택), 필수 개인정보 동의 및 선택 마케팅 동의를 받습니다. 개인 상담은 https://open.kakao.com/o/gldGwg0i 로 연결합니다.

## 실행

Node.js 22 이상에서 `.env.example`을 `.env`로 복사한 뒤 Supabase URL과 publishable key를 설정하고 `npm start`를 실행합니다. http://localhost:3000 에서 확인합니다. 외부 런타임 패키지는 없습니다. 글꼴은 Google Fonts의 Noto Sans KR을 사용하며 연결이 안 되면 시스템 글꼴로 표시합니다.

## Supabase

스키마: `supabase/schema.sql`. 프로젝트 연결 정보는 서버 환경 변수로 관리합니다.

RLS를 통해 익명 사용자는 신청 정보 입력만 가능하며 조회할 수 없습니다. 이메일 인증이 끝난 관리자 허용 계정만 신청 내역 조회와 상태 변경이 가능합니다. 관리자 허용 이메일은 비공개 DB 설정과 서버 환경 변수에서 관리합니다. 서버는 Supabase Auth로 인증을 검증하며 HttpOnly·Secure·SameSite 쿠키로 세션을 관리합니다. 서비스 역할 키는 사용하지 않습니다.

최초 관리자 계정은 Supabase Dashboard → Authentication → Users → Add user → Create new user에서 지정 이메일로 생성하고 비밀번호를 직접 설정합니다. 이메일 확인(Auto Confirm User)을 활성화합니다. 지정 이메일은 `private.membership_admin_settings` 테이블과 `ADMIN_EMAIL` 환경 변수에 동일하게 설정합니다. 비밀번호를 소스나 채팅에 기록하지 마세요. 이후 `/admin`에서 로그인합니다. 일반 방문자용 회원가입 화면은 없습니다.

개인정보 보관 기간은 접수 후 1년이며 만료된 자료는 조회에서 즉시 제외하고 매시간 실행되는 pg_cron 작업으로 삭제합니다. 다운로드한 CSV 파일은 별도로 기한에 맞춰 삭제해야 합니다. 관리자 화면은 50건 단위로 조회하며 CSV는 현재 페이지 자료만 내려받습니다.

## Vercel

GitHub 저장소: https://github.com/ariellsy/AI-

Framework preset: Other. 환경 변수: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ADMIN_EMAIL`. 비밀 `.env` 파일은 커밋하지 않습니다. 관리자 이메일을 변경할 경우 비공개 DB 설정의 관리자 허용 이메일도 함께 변경해야 합니다.

## 검증

`npm test`로 입력 검증, 동의 누락, 길이 제한, 허용되지 않은 필드와 출처를 검증합니다. 실제 DB 익명 조회 차단과 입력 저장 여부도 배포 시 확인합니다.

## 관리자 PWA
관리자 페이지에서 앱 설치 안내를 이용합니다. Android Chrome의 앱 설치 또는 iPhone Safari의 공유 → 홈 화면에 추가를 지원합니다. HTTPS 배포가 필요합니다. 설치 후에도 최초 관리자 계정 생성 및 로그인은 필요합니다. 서비스 워커는 오프라인 안내 화면만 저장하며 신청자 정보, API, 관리자 문서와 로그인 응답을 캐시하지 않습니다. 오프라인에서는 신청 내역을 볼 수 없습니다.

## 배포 주소
- 신청 페이지: https://ai-agit-membership.vercel.app/
- 관리자 앱: https://ai-agit-membership.vercel.app/admin

현재 소스 파일로 Vercel API 배포를 완료했습니다. GitHub 자동 배포 연결은 Vercel 계정에 GitHub Login Connection을 추가한 후 프로젝트의 Git 설정에서 저장소를 연결해야 합니다.
