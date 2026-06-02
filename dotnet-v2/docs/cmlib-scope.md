# CmlLib.Core 사용 범위 조사

이 문서는 Phase 1.5 결과물이다. `info.md`와 `plan.md` 기준으로 v2에서 CmlLib.Core 계열에 위임할 범위와 BrickBox 런처가 직접 유지할 범위를 정리한다.

## 확인 기준

- 현재 프로젝트 패키지: `CmlLib.Core` `4.0.6`
- 공식 CmlLib.Core README 기준 기능: Vanilla 버전 조회, Vanilla 설치, Java Runtime 설치, Forge/Fabric 등 커스텀 버전 실행, 서버 접속/해상도/JVM 인자 포함 실행 옵션 지원
- 공식 QuickStart 기준 API: `MinecraftLauncher`, `MinecraftPath`, `InstallAsync`, `BuildProcessAsync`, `InstallAndBuildProcessAsync`, `MLaunchOption`, `MSession`
- 인증 후보: `CmlLib.Core.Auth.Microsoft` `3.3.1`
- Forge 설치 후보: `CmlLib.Core.Installer.Forge` `1.1.1`

## CmlLib.Core 우선 위임

- Minecraft version manifest 조회와 버전 목록 구성
- Vanilla Minecraft 설치
- client jar 다운로드
- libraries 다운로드
- native libraries 처리
- assets 다운로드
- Minecraft 표준 파일 누락/손상 검사와 재다운로드
- Java Runtime 설치 또는 준비 가능 범위
- `MinecraftPath` 기반 game directory, versions, libraries, assets 경로 구성
- `MLaunchOption` 기반 RAM, session, 서버 접속, 화면 크기, JVM/game argument 주입 가능 범위
- Minecraft 실행 프로세스 생성
- 반환된 `Process`의 시작, 종료 감지, 런처 유지 정책 연결

## 확장 패키지 우선 검토

- Microsoft/Xbox/Minecraft 인증: `CmlLib.Core.Auth.Microsoft`
- 보조 인증 후보: `XboxAuthNet`
- Forge 설치: `CmlLib.Core.Installer.Forge`
- Fabric 설치: 먼저 `CmlLib.Core`의 Fabric/LiteLoader 지원 범위를 확인하고, 부족하면 기존 Kotlin `FabricLoaderInstaller` 정책을 C#으로 이식한다.
- Quilt/NeoForge: CmlLib 계열 공식 지원 여부를 먼저 확인하고, 지원이 부족하면 후순위 직접 구현 후보로 둔다.

## BrickBox 직접 구현 유지

- 서버 `config.json` schemaVersion `3` 검증
- `config.enable=false` 차단 정책
- 서버 `mods.json`, `resourcepacks.json`, `shaderpacks.json` 동기화
- BrickBox 서버 파일 sha256 검증과 재다운로드 정책
- `mods_options.json` 적용
- 서버 권장 `options.txt` 병합
- GUI/theme/resource JSON 엔진과 내장 fallback
- WebView2 로그인 창 UX
- WebView2 실패 시 브라우저 자동 호출 금지와 로그인 모드 변경 정책
- Windows Credential Manager 저장 정책
- 로그 마스킹 정책
- 설정창, toast, 팝업
- 다운로드 리소스 삭제와 전체 초기화 범위
- 게임 실행 중 위험 기능 비활성화
- Minecraft 실행 후 런처 종료 또는 유지 정책

## 기존 Kotlin 인증 설정 이식

기존 Kotlin 인증 설정 위치는 `src/main/kotlin/kr/meeor/launcher/auth/Auth.kt`다.

- public client identifier: `70f67d57-555e-42d7-9826-be16afac7813`
- loopback redirect setting path: 빈 문자열
- OAuth loopback redirect setting: `loopback callback address`
- 기존 흐름: Microsoft OAuth authorization code, Xbox Live, XSTS, Minecraft JE token, Minecraft profile
- v2 방침: public client identifier와 loopback redirect setting 같은 공개 설정만 이식한다. access token, refresh token, authorization code는 하드코딩하지 않고 로그에도 남기지 않는다.

## WebView2 redirect URI 정책

WebView2 로그인에서도 기존 시스템 브라우저 로그인과 같은 redirect URI 방식을 사용한다.

- OAuth app registration setting은 `loopback callback address`를 유지한다.
- v2 런처는 로그인 시작 전에 사용 가능한 로컬 포트를 찾고 콜백 서버를 먼저 연다.
- authorize 요청의 `loopback_redirect_uri`는 `loopback://callback-port` 형식으로 만든다.
- path는 붙이지 않는다. `/auth`, `/callback`, `/signin-oidc` 같은 경로를 임의로 추가하지 않는다.
- WebView2는 Microsoft 로그인 URL을 표시하는 창 역할만 한다.
- 인증 완료 후 WebView2가 `loopback://callback-port`로 이동하면 로컬 콜백 서버가 authorization code를 받는다.
- code 수신 후 WebView2 창은 닫거나 성공 안내 화면을 표시한다.
- WebView2 실패 시 시스템 브라우저를 즉시 자동 실행하지 않고 toast로 안내한 뒤 로그인 모드만 브라우저 방식으로 변경한다.

## 다음 구현 방향

- Phase 2에서는 CmlLib API를 직접 사용하지 않고 런처 경로, 로그, 단일 실행 기반을 먼저 완성한다.
- Phase 8에서 `CmlLib.Core.Auth.Microsoft`를 실제 인증 프로젝트에 연결한다.
- Phase 11-12에서 `MinecraftLauncher`와 `MinecraftPath`를 실제 설치 흐름에 연결한다.
- Phase 13에서 Forge/Fabric 설치 방식을 확정한다.
- Phase 15-16에서 `MLaunchOption`과 반환 `Process`를 BrickBox 실행 정책에 연결한다.

## 참고 자료

- CmlLib.Core GitHub: https://github.com/CmlLib/CmlLib.Core
- CmlLib.Core Auth Microsoft GitHub: https://github.com/CmlLib/CmlLib.Core.Auth.Microsoft
- CmlLib.Core.Auth.Microsoft NuGet: https://www.nuget.org/packages/CmlLib.Core.Auth.Microsoft
- XboxAuthNet NuGet: https://www.nuget.org/packages/XboxAuthNet
- CmlLib.Core.Installer.Forge NuGet: https://www.nuget.org/packages/CmlLib.Core.Installer.Forge
