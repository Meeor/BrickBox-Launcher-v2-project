# BrickBox Launcher v2

이 폴더는 Windows 전용 `.NET/WPF` 기반 BrickBox Launcher v2 작업 공간이다.

저장소 루트의 Kotlin 프로젝트는 v1 기준 구현으로 유지한다. 새 런처 작업은 이후 마이그레이션 단계에서 Kotlin 동작 비교가 명시적으로 필요한 경우를 제외하고 이 폴더 안에서 진행한다.

## 구조

```text
BrickBox.Launcher.sln
src/
  BrickBox.Launcher.App/
  BrickBox.Launcher.Core/
  BrickBox.Launcher.Minecraft/
  BrickBox.Launcher.Auth/
```

## Phase 1 상태

- WPF 앱 프로젝트를 `net9.0-windows`로 생성했다.
- Core/Auth/Minecraft 프로젝트를 `net9.0`으로 생성했다.
- `NuGet.config`로 이 폴더에만 적용되는 NuGet 소스를 설정했다.
- 기본 패키지를 연결했다: WebView2, CmlLib.Core, CommunityToolkit.Mvvm, Serilog, Serilog.Sinks.File.
- 시작/종료 로그는 `%APPDATA%/BrickBox/logs/launcher.log` 기준으로 기록한다.
- Debug 빌드가 경고 0개, 오류 0개로 성공했다.

## Phase 2 상태

- `%APPDATA%/BrickBox` 데이터 폴더와 `%APPDATA%/BrickBox/logs` 로그 폴더를 생성한다.
- Serilog rolling file 로그를 shared 모드로 사용한다.
- `%APPDATA%/BrickBox/launcher.lock` 파일 잠금으로 단일 실행을 제한한다.
- 중복 실행 시 안내 팝업을 표시하고 두 번째 프로세스를 종료한다.
- 앱 종료 시 lock 파일 점유를 해제한다.
- Debug 빌드와 중복 실행 수동 검증이 성공했다.

## 조사 문서

- [CmlLib.Core 사용 범위 조사](docs/cmlib-scope.md)
