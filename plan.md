# BrickBox Launcher v2 .NET Migration Plan

## 목적

이 문서는 `info.md`와 `info2.md`를 기준으로 Kotlin 런처 기능을 Windows 전용 `.NET/WPF` 런처로 순차 이식하기 위한 작업 순서다.

한 번에 전체를 구현하지 않고, 각 단계가 독립적으로 검증 가능한 상태가 되도록 나눈다.

## 절대 원칙

- v2는 Windows 전용이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 기존 Kotlin 코드는 직접 호출하지 않고 기능 단위로 C#에 이식한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 설정창, 인증, 설치, 실행, 파일 삭제, 초기화 로직은 런처 코드에서 고정한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 토큰, 인증 코드, 개인정보는 로그에 남기지 않는다.
- 먼저 실행 가능한 MVP를 만들고 이후 기능을 확장한다.

## 작업 방식

- 각 단계는 이전 단계가 완료된 뒤 시작한다.
- 각 단계 완료 후 빌드 또는 수동 검증 결과를 기록한다.
- 실패한 기능을 건너뛰고 다음 핵심 단계로 넘어가지 않는다.
- UI와 기능 로직은 분리한다.
- 서버 파일 파싱 실패는 가능한 경우 내장 fallback으로 복구한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 작업 중 기존 Kotlin 구현과 문서가 충돌하면 `info.md`의 최신 확정 정책을 우선한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 진행 상태

- [x] Phase 0: 기준 정리
- [x] Phase 1: .NET 프로젝트 뼈대
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [x] Phase 2: 로컬 경로, 로그, 단일 실행
- [x] Phase 3: 설정 모델과 서버 config 로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Phase 5: GUI 파일 모델과 내장 fallback
- [ ] Phase 6: WPF 메인 화면 MVP
- [ ] Phase 7: toast, 팝업, 설정창 기본 구조
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Phase 9: 설정창 기능 구현
- [ ] Phase 10: 파일 인덱스 로드와 동기화
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Phase 12: Vanilla Minecraft 설치
- [ ] Phase 13: Loader 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Phase 16: Minecraft 실행과 프로세스 관리
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Phase 18: 삭제, 초기화, 유지보수 기능
- [ ] Phase 19: QA, 보안, 예외 처리 점검
***** REDACTED FOR PUBLIC PORTFOLIO *****

## Phase 0: 기준 정리

목표:

- v2 구현 전에 참조 문서와 기존 Kotlin 기능 범위를 고정한다.

작업:

- `info.md`를 최신 정책 기준 문서로 사용한다.
- `info2.md`를 기존 Kotlin 동작 분석 문서로 사용한다.
- `pro.txt`는 원본 기획 메모로만 참고한다.
- 기존 Kotlin의 핵심 흐름을 삭제하지 않는다.
- 새 .NET 작업은 기존 Kotlin 프로젝트와 분리된 위치에서 시작한다.

완료 조건:

- `info.md`, `info2.md`, `plan.md`가 Git에 포함되어 있다.
- 다음 작업자가 문서만 보고 v2 우선순위를 이해할 수 있다.

검증 결과:

- `info.md`, `info2.md`, `plan.md`가 루트에 존재하는 것을 확인했다.
- `info.md`를 v2 정책 기준 문서로, `info2.md`를 기존 Kotlin 프로젝트 설명 문서로 사용하기로 확인했다.
- 새 .NET 작업 위치를 `dotnet-v2/`로 확정했다.

다음 단계 진입 조건:

- .NET 프로젝트 위치와 솔루션 이름을 정한다.

## Phase 1: .NET 프로젝트 뼈대

목표:

- 실행 가능한 빈 WPF 런처 프로젝트를 만든다.

작업:

- `.NET 8` 또는 `.NET 9` WPF 프로젝트를 생성한다.
- 솔루션 구조를 정한다.
- 기본 패키지를 추가한다.
- CommunityToolkit.Mvvm을 적용한다.
- Serilog를 적용한다.
- System.Text.Json serializer 옵션을 정한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 앱 이름과 기본 assembly 정보를 설정한다.

권장 구조:

```text
dotnet/
  BrickBox.Launcher.sln
  src/
    BrickBox.Launcher.App/
    BrickBox.Launcher.Core/
    BrickBox.Launcher.Minecraft/
    BrickBox.Launcher.Auth/
```

완료 조건:

- WPF 창이 실행된다.
- 앱 시작과 종료 로그가 남는다.
- Debug 빌드가 성공한다.

검증 결과:

- `dotnet-v2/BrickBox.Launcher.sln` 기준으로 App/Core/Minecraft/Auth 프로젝트를 생성했다.
- Debug 빌드가 경고 0개, 오류 0개로 성공했다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 인증 라이브러리의 다중 계정 관리 기능을 v2에서 사용할지 여부를 결정한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

우선 위임 후보:

- Minecraft version manifest 처리
- Vanilla Minecraft 설치
- Minecraft libraries 다운로드
- Minecraft assets 다운로드
- Minecraft client jar 다운로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 기본 launch argument 구성
- Minecraft process 시작 보조
- Minecraft process 종료 감지 기반 제공

확장 패키지 우선 검토 후보:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- MSAL.NET 연동
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 다중 계정 관리
- MojangAPI 기반 profile 조회
- MojangAPI 기반 스킨/망토 변경
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

직접 구현 유지 후보:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 서버 권장 `options.txt` 병합 정책
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 다중 계정 UI 정책
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 서버 GUI/theme/resource 엔진
- 설정창, toast, 팝업
- 리소스 삭제와 전체 초기화
- 게임 실행 중 런처 유지와 자식 프로세스 관리

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 조사 결과는 이후 Phase 11, Phase 12, Phase 15, Phase 16 구현 방식에 반영한다.

완료 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 기존 Kotlin 인증 설정을 v2 인증 라이브러리에 연결하는 방식이 정리된다.

검증 결과:

- 조사 결과를 `dotnet-v2/docs/cmlib-scope.md`에 문서화했다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

- 런처 데이터 폴더와 로그 폴더를 초기화할 수 있다.

## Phase 2: 로컬 경로, 로그, 단일 실행

목표:

- 런처의 기본 실행 환경을 만든다.

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 런처 로그 파일 경로를 확정한다.
- Serilog rolling 정책을 적용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 중복 실행 시 안내 팝업 후 종료한다.
- 앱 종료 시 lock을 해제한다.

Kotlin 참고:

- `MaiDirectories`
- `Paths`
- `SingleInstanceGuard`
- `log4j2.xml`

완료 조건:

- 첫 실행 시 데이터 폴더와 로그 폴더가 생성된다.
- 두 번째 실행 시 중복 실행이 차단된다.
- 로그 파일에 시작, 종료, 중복 실행 이벤트가 기록된다.

검증 결과:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- Serilog rolling file 로그를 shared 모드로 구성해 중복 실행 프로세스도 같은 로그 파일에 기록할 수 있게 했다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- WPF 앱을 두 번 실행해 두 번째 실행이 lock 점유 실패로 차단되고 중복 실행 로그가 남는 것을 확인했다.

다음 단계 진입 조건:

- 서버 설정을 다운로드하고 파싱할 준비가 되어 있다.

## Phase 3: 설정 모델과 서버 config 로드

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

- profile 또는 동등한 서버 base URL 설정 모델을 만든다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로컬 사용자 설정 파일 모델을 만든다.
- 설정 즉시 저장 정책을 적용한다.

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
런처 설정 형식이 현재 런처 버전과 맞지 않습니다. 최신 런처로 업데이트해 주세요.
```

완료 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

검증 결과:

- `dotnet-v2/src/BrickBox.Launcher.Core/Configuration`에 profile, 서버 config, 로컬 사용자 설정 모델을 구현했다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `dotnet build dotnet-v2\BrickBox.Launcher.sln` 결과 경고 0개, 오류 0개로 성공했다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

- HTTP 다운로드, 재시도, JSON 파싱 공통 기능을 분리할 수 있다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

- 이후 모든 서버 파일과 게임 파일 다운로드가 사용할 공통 기반을 만든다.

작업:

- HTTP client wrapper를 구현한다.
- JSON GET 기능을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 파일 다운로드 기능을 구현한다.
- HTML 응답을 파일로 저장하지 않도록 차단한다.
- `Content-Length`가 있으면 크기를 검증한다.
- 대용량 파일은 stream으로 저장한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- retry helper를 구현한다.
- 취소 예외는 재시도하지 않는다.

Kotlin 참고:

- `Http`
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

완료 조건:

- JSON 파일 다운로드와 파싱이 가능하다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 실패 시 최대 재시도 정책이 동작한다.

검증 결과:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- HTTP GET은 `ResponseHeadersRead`와 stream 복사를 사용하고, HTML 응답 차단과 `Content-Length` 크기 검증을 적용했다.
- 재시도 정책은 최대 5회, 1000/2000/4000/6000/8000ms 대기 순서로 구현했고 `OperationCanceledException`은 재시도하지 않도록 했다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `dotnet build dotnet-v2\BrickBox.Launcher.sln` 결과 경고 0개, 오류 0개로 성공했다.

개발/테스트 메모:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

- GUI 파일 3종을 다운로드하고 fallback할 수 있다.

## Phase 5: GUI 파일 모델과 내장 fallback

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `path`는 상대 경로만 허용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 내장 GUI fallback을 준비한다.
- theme fallback 색상 `#10C878`을 적용한다.

기본 컴포넌트 ID:

- `background`
- `title`
- `playButton`
- `settingsButton`
- `accountSkinHead`
- `loadingBar`
- `loadingText`

완료 조건:

- 원격 GUI 파일 3종을 로드할 수 있다.
- 실패 시 내장 GUI로 fallback된다.
- 잘못된 추가 컴포넌트는 해당 요소만 무시된다.
- 서버 JSON이 기능 action을 변경할 수 없다.

다음 단계 진입 조건:

- WPF Canvas에 기본 컴포넌트를 렌더링할 수 있다.

## Phase 6: WPF 메인 화면 MVP

목표:

- 서버 GUI 파일을 반영하는 메인 런처 화면을 만든다.

작업:

- WPF borderless window를 만든다.
- 창 크기를 `1100x700` 고정한다.
- 창 이동을 허용한다.
- Canvas 기반 절대 배치를 구현한다.
- 기본 컴포넌트를 코드에서 항상 생성한다.
- `default-components` override를 적용한다.
- `add-components` 장식 요소를 렌더링한다.
- 이미지, 텍스트, 패널, loadingBar 타입을 지원한다.
- PLAY 버튼 클릭을 내부 고정 action에 연결한다.
- 설정 버튼 클릭을 내부 고정 action에 연결한다.
- 비로그인 상태에서는 `accountSkinHead`를 숨긴다.
- 로딩 상태 텍스트와 로딩바를 표시할 수 있게 한다.

완료 조건:

- 원격 또는 내장 GUI로 메인 창이 표시된다.
- PLAY 버튼과 설정 버튼이 동작한다.
- 서버 JSON으로 임의 기능을 실행할 수 없다.

Phase 6 완료 후 별도 작업 체크포인트:

- Phase 7로 바로 넘어가기 전에 사용자에게 GUI Builder와 admin-tool/config Builder 제작 시점임을 알린다.
- `gui-builder.md` 기준으로 Antigravity용 GUI Builder 제작을 진행한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

- toast, 팝업, 설정창 공통 UI를 붙일 수 있다.

## Phase 7: toast, 팝업, 설정창 기본 구조

목표:

- v2 고정 UI 정책을 구현한다.

작업:

- 오른쪽 상단 슬라이드 toast를 구현한다.
- toast queue를 구현한다.
- 메시지 길이 기반 1.5초에서 3초 표시 시간을 적용한다.
- 오류 팝업을 구현한다.
- 확인 팝업을 구현한다.
- 위험 확인 팝업은 overlay 바깥 클릭으로 닫히지 않게 한다.
- 설정창 modal overlay를 구현한다.
- 설정창은 런처 중앙에 표시한다.
- 설정창이 열린 동안 메인 화면 클릭과 hover를 비활성화한다.
- 설정창은 상단 탭과 하단 내용 구조로 만든다.
- 탭 순서를 `계정`, `게임`, `런처`, `정보`로 고정한다.
- `launcher-color`를 설정창 테두리, 선택 탭, 체크박스, 슬라이더, 스크롤바, toast, 팝업 테두리에 적용한다.

완료 조건:

- toast, 오류 팝업, 확인 팝업이 구분되어 표시된다.
- 설정창 탭 구조가 고정되어 있다.
- 서버 JSON으로 설정창 구조를 바꿀 수 없다.

다음 단계 진입 조건:

- 로그인 상태와 로컬 설정을 UI에 연결할 수 있다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 브라우저 호출 로그인 모드를 구현한다.
- 로컬 콜백 서버를 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 인증 라이브러리로 Minecraft profile 조회를 처리할 수 있으면 우선 사용한다.
- 인증 라이브러리가 다중 계정 관리 기능을 제공하면 계정 탭 정책과 충돌하지 않는 범위에서 사용 여부를 결정한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 라이브러리가 처리하지 못하는 부분만 기존 Kotlin 인증 흐름 기준으로 직접 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 자동 로그인 refresh 흐름을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 실패 시 toast를 표시하고 로그인 모드만 `브라우저 호출`로 변경한다.
- 사용자가 다시 로그인할 때 변경된 로그인 모드를 사용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

완료 조건:

- PLAY 클릭 시 비로그인 상태에서는 로그인 흐름이 시작된다.
- 로그인 성공 시 메인 화면에 계정 상태가 반영된다.
- 재실행 시 자동 로그인이 시도된다.
- 로그아웃이 동작한다.

다음 단계 진입 조건:

- 설정창 계정 탭과 게임 탭을 실제 상태에 연결할 수 있다.

## Phase 9: 설정창 기능 구현

목표:

- 계정, 게임, 런처, 정보 탭의 실제 동작을 구현한다.

작업:

- 계정 탭 비로그인 상태에 로그인 버튼을 표시한다.
- 계정 탭 로그인 상태에 로그아웃, 플레이어 스킨 3D, 닉네임, 스킨 변경 버튼을 표시한다.
- UUID와 토큰은 표시하지 않는다.
- 스킨 파일 선택을 구현한다.
- `.png`, `64x64`, `64x32` 검증을 구현한다.
- 스킨 모델 기본/슬림 선택을 구현한다.
- 스킨 변경 요청을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 게임 탭 전체화면 체크박스를 구현한다.
- 게임 탭 서버 바로 접속 체크박스를 구현한다.
- 최대/최소 RAM GB 설정을 구현한다.
- 설치된 RAM 용량 표시를 구현한다.
- RAM 기본값 4GB와 제한 정책을 구현한다.
- 런처 탭 로그인 모드 드롭다운을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 런처 폴더, 런처 로그, 게임 로그 열기를 구현한다.
- 게임 실행 시 런처 종료 체크박스를 구현한다.
- 다운로드 리소스 제거 버튼을 구현한다.
- 런처 리소스 전체 제거 버튼을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 공지 링크와 홈페이지 링크는 제공하지 않는다.

완료 조건:

- 설정 변경이 즉시 저장된다.
- 위험 동작은 확인 팝업을 거친다.
- 파일/폴더 열기 실패는 toast로 안내된다.

다음 단계 진입 조건:

- 게임 파일 동기화와 설치 흐름을 시작할 수 있다.

## Phase 10: 파일 인덱스 로드와 동기화

목표:

- mods, resourcepacks, shaderpacks 동기화를 C#으로 이식한다.

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- FileEntry 모델을 구현한다.
- 필요한 다운로드 용량 계산을 구현한다.
- 디스크 여유 공간 검사를 구현한다.
- path category prefix 중복 제거를 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 임시 파일 다운로드를 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- category별 최대 병렬 다운로드 수 6개를 적용한다.
- 동기화 순서를 mods, resourcepacks, shaderpacks로 고정한다.
- 실패 category 이후 진행 중단 정책을 구현한다.
- 진행률 callback을 WPF 상태에 연결한다.

주의:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

완료 조건:

- 세 인덱스를 로드하고 필요한 파일만 다운로드한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 진행률이 메인 화면에 표시된다.

다음 단계 진입 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 직접 구현이 필요하면 기존 `bin/java.exe` 존재 여부를 확인한다.
- 직접 구현이 필요하면 Java 버전 확인을 구현한다.
- 직접 구현이 필요하면 버전 불일치 시 runtime 폴더 삭제 후 재설치한다.
- 직접 구현이 필요하면 ZIP 다운로드와 압축 해제를 구현한다.
- 직접 구현이 필요하면 `bin/java.exe`가 있는 Java root 탐색을 구현한다.
- 직접 구현이 필요하면 설치 후 Java 버전을 재검증한다.
- 직접 구현이 필요하면 재시도 최대 3회, 대기 2초를 적용한다.

완료 조건:

- required Java version에 맞는 `java.exe` 경로를 반환한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

- Vanilla Minecraft 설치를 진행할 수 있다.

## Phase 12: Vanilla Minecraft 설치

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 필요하면 assets, libraries, versions 내부 경로 매핑을 커스텀한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 직접 보완이 필요하면 library 다운로드 최대 8개 병렬을 적용한다.
- 직접 보완이 필요하면 asset 다운로드 최대 8개 병렬을 적용한다.
- 직접 보완이 필요하면 asset은 파일 존재와 크기가 맞을 때 skip한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `<mcVersion>.json`, `<mcVersion>.jar`, `installed.json`을 저장한다.

주의:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 단, 이후 launch args와 current version 판단에 필요한 정보는 v2에서 조회 가능해야 한다.

완료 조건:

- 지정된 Vanilla Minecraft 버전이 설치된다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****

## Phase 13: Loader 설치

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

- 공통 LoaderInstaller 인터페이스를 만든다.
- 설치 상태 `AlreadyInstalled`, `InstalledNow`, `Failed`를 만든다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 직접 구현이 필요하면 최소 `launcher_profiles.json` 생성을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 직접 구현이 필요하면 Vanilla client jar를 libraries에 포함한다.
- loader별 installed metadata를 저장한다.

완료 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- version id는 기존 정책과 호환된다.

다음 단계 진입 조건:

- options와 mod config 적용을 진행할 수 있다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

- 서버 권장 게임 설정과 모드 설정 적용을 이식한다.

작업:

- `options.txt` 병합을 구현한다.
- 서버 options key만 업데이트 또는 추가한다.
- 기존 사용자 설정은 보존한다.
- resourcePacks 병합을 구현한다.
- shaderPack과 enableShaders 적용을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `json`, `toml`, `cfg`, `properties` 형식 적용을 구현한다.
- force `always`, `once`, `version` 정책을 구현한다.
- 새 파일 생성 정책과 기존 파일 보존 정책을 구현한다.

완료 조건:

- 서버 설정이 options와 mod config에 반영된다.
- 사용자가 만든 기존 설정을 과하게 덮어쓰지 않는다.

다음 단계 진입 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

- Java 경로 탐지를 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- MSA 로그인 시 `--demo` 제거를 구현한다.
- UUID dashed 변환을 구현한다.
- userType `msa` 설정을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `${quickPlayMultiplayer}` 치환을 구현한다.
- 선택 placeholder 필터링을 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

완료 조건:

- 실행 command list가 생성된다.
- 토큰은 로그에 마스킹된다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

다음 단계 진입 조건:

- Minecraft 프로세스를 시작할 수 있다.

## Phase 16: Minecraft 실행과 프로세스 관리

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 맞지 않으면 ProcessStartInfo 기반 실행을 직접 구현한다.
- working directory를 gameDir로 설정한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 실행 성공 시 current version info를 저장한다.
- `게임 실행 시 런처 종료`가 체크되어 있으면 Minecraft 시작 성공 직후 런처를 종료한다.
- 옵션이 꺼져 있으면 런처를 유지한다.
- 런처 유지 시 Minecraft를 자식 프로세스로 관리한다.
- 자식 프로세스 종료 감지 후 PLAY 버튼을 다시 활성화한다.
- 게임 실행 중 위험 기능을 비활성화한다.

게임 실행 중 비활성화 대상:

- 다운로드 리소스 제거
- 전체 초기화
- 서버 설정 다시 받기
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그인 모드 변경
- 로그아웃

완료 조건:

- Minecraft 프로세스가 시작된다.
- 런처 종료 옵션이 동작한다.
- 런처 유지 옵션에서 PLAY 버튼이 비활성화되고, 게임 종료 후 재활성화된다.

다음 단계 진입 조건:

- 전체 설치/실행 흐름을 하나로 묶을 수 있다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

- PLAY 클릭부터 게임 실행까지 전체 흐름을 연결한다.

작업 순서:

1. 상태를 `PREPARING`으로 변경한다.
2. mods/resourcepacks/shaderpacks 인덱스를 로드한다.
3. 필요한 다운로드 용량을 계산한다.
4. 디스크 여유 공간을 확인한다.
5. 진행률 작업량을 등록한다.
6. 로컬 파일 정리 정책을 적용한다.
7. 상태를 `DOWNLOADING`으로 변경한다.
8. 파일 동기화를 수행한다.
9. 실패 시 최대 3회 재시도한다.
10. 상태를 `INSTALLING`으로 변경한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
12. Vanilla Minecraft 설치를 보장한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
14. 상태를 `FINALIZING`으로 변경한다.
15. `options.txt`를 적용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
17. 실행 명령을 생성한다.
18. 상태를 `LAUNCHING`으로 변경한다.
19. Minecraft 프로세스를 시작한다.
20. 성공 시 current version info를 저장한다.

완료 조건:

- 로그인된 상태에서 PLAY 클릭 시 설치, 동기화, 실행이 순서대로 진행된다.
- 오류 발생 시 상태 텍스트가 갱신되고 로그가 남는다.
- 복구 가능한 오류는 팝업 후 메인 화면으로 돌아온다.

다음 단계 진입 조건:

- 삭제, 초기화, 유지보수 기능을 붙일 수 있다.

## Phase 18: 삭제, 초기화, 유지보수 기능

목표:

- 런처 탭의 위험 기능을 안전하게 구현한다.

작업:

- 다운로드 리소스 제거를 구현한다.
- 표시명은 `모드/리소스팩/셰이더팩 삭제`로 한다.
- 삭제 대상은 mods, resourcepacks, shaderpacks로 제한한다.
- 실행 전 확인 팝업을 표시한다.
- 전체 초기화를 구현한다.
- 전체 초기화는 2단계 확인으로 처리한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 전체 초기화 후 프로그램을 종료한다.
- 런처 폴더 열기, 런처 로그 열기, 게임 로그 열기를 검증한다.

완료 조건:

- 위험 기능은 확인 없이 실행되지 않는다.
- 서버 JSON으로 삭제 범위를 바꿀 수 없다.
- 게임 실행 중에는 위험 기능이 비활성화된다.

다음 단계 진입 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****

## Phase 19: QA, 보안, 예외 처리 점검

목표:

- v2 핵심 동작이 안전하고 반복 실행 가능한지 확인한다.

점검 항목:

- config 로드 실패 처리
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 브라우저 로그인 처리
- 자동 로그인 성공과 실패 처리
***** REDACTED FOR PUBLIC PORTFOLIO *****
- GUI 파일 fallback
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 파일 다운로드 실패와 재시도
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla 설치 재시도
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- options 병합
- mods_options 적용
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 실행 실패 팝업
- 게임 실행 중 런처 유지
- 전체 초기화 2단계 확인
- 로그 파일 없음 toast
- 폴더/파일 열기 실패 toast

완료 조건:

- 필수 체크리스트가 통과한다.
- 민감 정보가 로그에 남지 않는다.
- 서버 JSON으로 위험 동작을 유발할 수 없다.

다음 단계 진입 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****

작업:

- Release 빌드 설정을 정리한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 런처 버전 표기 방식을 정한다.
- 런처 업데이트 정책은 1차 범위에서 제외한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

완료 조건:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 필요한 외부 런타임 안내가 명확하다.

## 필수 기술 체크리스트

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

### Configuration & Profile

- [ ] v2에서도 `profile.yml`을 유지한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 로컬 사용자 설정을 로드/저장한다.
- [ ] 사용자 설정에는 선택 버전, 모드로더, RAM, 로그인 모드, 런처 종료 옵션 등이 포함된다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

### Game Core & Dependency

***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 필요하면 assets, libraries, versions 내부 경로 매핑을 커스텀한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 다운로드 진행률 percentage를 WPF UI에 연결한다.
- [ ] 현재 다운로드 중인 파일명을 WPF UI에 연결한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 다운로드 실패와 재시도 상태를 toast 또는 상태 텍스트로 표시한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

### Process & Log Monitoring

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] `게임 실행 시 런처 종료`가 켜져 있으면 Minecraft 시작 성공 직후 런처를 종료한다.
- [ ] 런처 유지 옵션이면 Minecraft 실행 중 PLAY 버튼을 비활성화한다.
- [ ] 런처 유지 옵션이면 Minecraft process 종료를 감지해 PLAY 버튼을 다시 활성화한다.
- [ ] Minecraft process의 정상 종료와 비정상 종료를 구분한다.
- [ ] 비정상 종료 또는 crash 의심 시 오류 팝업과 로그 경로 안내를 표시한다.
- [ ] Minecraft stdout/stderr 또는 `OutputDataReceived`를 통해 로그를 추적한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 민감한 인증 정보는 Minecraft 실행 로그에도 남기지 않는다.

## MVP 컷라인

최소 실행 가능한 v2는 다음을 포함한다.

- WPF 메인 창
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 내장 GUI fallback
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- mods/resourcepacks/shaderpacks 동기화
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
- options 적용
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 실행
- 런처 로그와 Minecraft 로그 저장
- 기본 설정창
- toast와 오류 팝업

MVP에서 제외한다.

- 런처 자동 업데이트
- 멀티 플랫폼 지원
- 전체 스킨 편집기
- 전체 스킨 미리보기 도구
- 서버 JSON을 통한 기능 확장
- 서버 JSON을 통한 설정창 구조 변경

## 구현 순서 요약

1. 프로젝트 뼈대
***** REDACTED FOR PUBLIC PORTFOLIO *****
3. 경로, 로그, 단일 실행
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
6. GUI 파일 모델과 fallback
7. WPF 메인 화면 MVP
8. toast, 팝업, 설정창 기본 구조
***** REDACTED FOR PUBLIC PORTFOLIO *****
10. 설정창 기능
11. 파일 인덱스 로드와 동기화
***** REDACTED FOR PUBLIC PORTFOLIO *****
13. Vanilla Minecraft 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
15. options와 mods_options 적용
***** REDACTED FOR PUBLIC PORTFOLIO *****
17. Minecraft 실행과 프로세스 관리
***** REDACTED FOR PUBLIC PORTFOLIO *****
19. 삭제, 초기화, 유지보수 기능
20. QA와 보안 점검
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 매 세션 시작 체크

- 현재 Phase 번호를 확인한다.
- 이전 Phase 완료 조건을 다시 확인한다.
- 이번 세션 목표를 하나의 Phase 또는 Phase 일부로 제한한다.
- 작업 전 관련 Kotlin 파일과 문서 섹션을 다시 읽는다.
- 작업 후 빌드 또는 수동 검증 결과를 남긴다.

## 매 세션 종료 체크

- 변경 파일을 요약한다.
- 완료한 Phase 항목을 표시한다.
- 실패한 검증을 기록한다.
- 다음에 시작할 정확한 항목을 기록한다.
- unrelated worktree 변경은 건드리지 않는다.
