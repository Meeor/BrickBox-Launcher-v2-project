# BrickBox Launcher .NET/WPF 전환 계획

## 목표

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

목표는 다음과 같다.

- Windows 전용 런처로 단순화한다.
- GUI는 WPF로 구현한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 서버에서 내려받는 GUI/테마/리소스 파일은 메인 런처 화면 표현만 담당한다.
- 계정, 파일 삭제, 초기화, 인증, 실행 같은 실제 기능 로직은 런처 코드에서 고정 구현한다.

## 목표 기술 스택

- .NET 8 또는 .NET 9
- WPF
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- CommunityToolkit.Mvvm
- Serilog
- System.Text.Json

## 전환 원칙

- 기존 Kotlin 런처의 검증된 동작 흐름을 기능 단위로 C#에 이식한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 먼저 실행 가능한 MVP를 만들고, 이후 기능을 확장한다.
- UI 표현과 런처 기능 로직을 분리한다.
- 서버 파일은 화면 표현을 바꾸기 위한 입력값으로만 사용한다.
- 서버 파일로 임의 코드 실행, 임의 파일 삭제, 임의 기능 호출을 허용하지 않는다.
- 토큰, 인증 코드, 사용자 개인정보는 로그에 남기지 않는다.

## 서버 파일 구조

권장 서버 구조:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

파일 역할:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

중요 규칙:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 이 파일들은 배경, 로고, PLAY 버튼, 로그인 표시, 계정 스킨 머리, 로딩 UI, 장식 이미지, 텍스트, 메인 테마를 바꾸는 용도다.
- 이 파일들로 계정 관리, 파일 삭제, 초기화, 인증, 다운로드, 실행 로직을 바꾸지 않는다.
- 위험 동작은 서버 JSON으로 제어하지 않는다.

## 메인 화면 구성 정책

메인 런처 화면은 WPF `Window`와 `Canvas` 기반 절대 배치를 기본으로 한다.

기본 컴포넌트는 런처 코드에서 고정 생성한다.

기본 컴포넌트:

```text
background
title
playButton
settingsButton
accountSkinHead
loadingBar
loadingText
```

기본 컴포넌트 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 서버는 기본 컴포넌트의 위치, 크기, 이미지, 텍스트, 표시 여부, opacity, z-index 같은 표현 값만 바꿀 수 있다.
- `playButton`의 실제 동작은 로그인 상태에 따라 `login` 또는 `startGame`으로 고정한다.
- `settingsButton`의 실제 동작은 `openSettings`로 고정한다.
- 서버는 기본 컴포넌트의 실제 기능을 바꿀 수 없다.

추가 컴포넌트 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 추가 컴포넌트는 기본적으로 시각 요소다.
- 추가 컴포넌트에는 임의 코드 실행이나 임의 기능 호출을 허용하지 않는다.
- 클릭 가능한 추가 컴포넌트가 필요하면 런처가 미리 허용한 action 목록 안에서만 연결한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

예시:

```json
{
  "meta": {
    "engine": "wpf",
    "guiVersion": "1.0.0",
    "guiName": "BrickBox Default"
  },
  "window": {
    "width": 1100,
    "height": 700,
    "resizable": false,
    "decorated": false
  },
  "default-components": {
    "background": {
      "image": "mainBackground",
      "x": 0,
      "y": 0,
      "width": 1100,
      "height": 700,
      "z": 0
    },
    "title": {
      "image": "serverLogo",
      "x": 42,
      "y": 34,
      "width": 260,
      "height": 96,
      "z": 10
    },
    "playButton": {
      "image": "playIdle",
      "hoverImage": "playHover",
      "pressedImage": "playPressed",
      "x": 420,
      "y": 520,
      "width": 240,
      "height": 72,
      "z": 20,
      "visible": true
    },
    "settingsButton": {
      "image": "settingsIdle",
      "hoverImage": "settingsHover",
      "x": 1012,
      "y": 28,
      "width": 48,
      "height": 48,
      "z": 20,
      "visible": true
    },
    "accountSkinHead": {
      "x": 42,
      "y": 584,
      "width": 48,
      "height": 48,
      "z": 22,
      "visible": false
    },
    "loadingBar": {
      "x": 360,
      "y": 606,
      "width": 360,
      "height": 12,
      "z": 21,
      "visible": false,
      "binding": "loading.progress"
    },
    "loadingText": {
      "x": 360,
      "y": 626,
      "width": 360,
      "height": 28,
      "z": 21,
      "visible": false,
      "binding": "loading.statusText"
    }
  },
  "add-components": [
    {
      "id": "seasonBanner",
      "type": "image",
      "image": "seasonBanner",
      "x": 820,
      "y": 38,
      "width": 200,
      "height": 90,
      "z": 6,
      "opacity": 0.95
    },
    {
      "id": "serverNotice",
      "type": "text",
      "text": "런처에 오신 것을 환영합니다.",
      "style": "noticeText",
      "x": 42,
      "y": 142,
      "width": 420,
      "height": 32,
      "z": 12
    }
  ]
}
```

좌표 매핑:

```text
x      -> Canvas.Left
y      -> Canvas.Top
width  -> Width
height -> Height
z      -> Panel.ZIndex
```

지원 컴포넌트 타입:

```text
image
text
loadingBar
panel
```

표준 binding 값:

```text
loading.progress
loading.statusText
account.skinHead
launcher.versionText
server.name
server.address
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

예시:

```json
{
  "launcher-color": "#10C878",
  "default-components": {
    "title": {
      "opacity": 1.0
    },
    "playButton": {
      "opacity": 1.0,
      "hoverImage": "playHover",
      "hoverScale": 1.03,
      "hoverBrightness": 1.08,
      "disabledOpacity": 0.45
    },
    "settingsButton": {
      "opacity": 0.9,
      "hoverImage": "settingsHover",
      "hoverBrightness": 1.12
    }
  },
  "add-components": {
    "serverNotice": {
      "font": "Pretendard",
      "size": 15,
      "weight": "SemiBold",
      "color": "#E9FFF4",
      "shadow": true
    }
  }
}
```

테마 정책:

- 테마는 기능을 바꾸지 않고 표현만 바꾼다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 알 수 없는 컴포넌트 스타일은 기본 스타일로 fallback한다.
- 잘못된 색상, 폰트, 숫자 값은 해당 항목만 무시한다.
- 폰트 로딩 실패 시 Windows 기본 글꼴로 fallback한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

예시:

```json
{
***** REDACTED FOR PUBLIC PORTFOLIO *****
  "images": {
    "mainBackground": {
      "path": "images/background.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "serverLogo": {
      "path": "images/logo.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "playIdle": {
      "path": "images/play-idle.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "playHover": {
      "path": "images/play-hover.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "seasonBanner": {
      "path": "images/season-banner.gif",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
  },
  "fonts": {
    "Pretendard": {
      "path": "fonts/Pretendard-Regular.ttf",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
  },
  "audio": {
    "launcherMusic": {
      "path": "audio/launcher-theme.mp3",
***** REDACTED FOR PUBLIC PORTFOLIO *****
      "loop": true
    }
  }
}
```

리소스 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `path`는 상대 경로만 허용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- GUI 리소스 다운로드 실패 시 내장 리소스로 fallback한다.
- 내장 리소스도 사용할 수 없으면 오류 화면을 표시하고 실행을 중단한다.
- GIF는 배경, 장식 이미지, 버튼 상태 이미지로 사용할 수 있다.
- 런처 배경음은 서버에서 지정하되 한 번에 하나만 사용한다.
- 배경음은 런처 창이 열려 있는 동안 반복 재생할 수 있다.

## 로그인 정책

기본 로그인 목표:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

로그인 흐름:

1. 비로그인 상태에서 PLAY 버튼 클릭
2. 현재 로그인 모드 확인
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
7. 브라우저 호출 모드이면 시스템 브라우저 로그인 시작
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
13. 인증 라이브러리 또는 MojangAPI로 Minecraft profile 조회
14. 토큰과 계정 정보 저장

주의:

- 로그인 중복 실행을 막는다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그인 성공과 실패 안내는 toast 또는 고정 팝업으로 표시한다.
- 사용자가 닫은 로그인 창은 취소로 처리한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

인증 라이브러리 우선 위임 대상:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft JE token 교환
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft profile 조회

직접 유지하는 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그인 모드 설정
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그 마스킹 정책

## 다운로드와 검증 정책

- 서버 파일 다운로드는 최대 3회 재시도한다.
- 재시도 대기 시간은 기본 3초로 한다.
- 재시도 중에는 짧은 toast 메시지로 상태를 안내할 수 있다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 검증 실패 파일은 삭제 후 재다운로드한다.
- 최종 실패 시 게임 실행을 중단하고 오류를 표시한다.
- 실패 파일명과 사유는 런처 로그에 기록한다.
- 민감 정보는 로그에 기록하지 않는다.

## 게임 실행 정책

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- Minecraft version manifest 처리
- Minecraft version JSON profile 분석
- client jar 다운로드
- libraries 다운로드
- native libraries 처리
- assets 다운로드
- 누락/손상 파일 검사와 재다운로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- classpath와 mainClass 구성
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft process 시작
- 반환된 `Process` 기반 종료 감지와 로그 추적 가능 범위

직접 유지하는 BrickBox 전용 대상:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 서버 enable/disable 정책
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `options.txt` 병합 정책
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 게임 실행 중 런처 유지 정책
- 위험 기능 비활성화 정책
- 런처 UI 상태와 진행률 표시

실행 전 필수 조건:

- 서버 설정 로드 완료
- 파일 동기화 완료
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 버전 설치 완료
***** REDACTED FOR PUBLIC PORTFOLIO *****
- options.txt 적용 완료
- 모드 설정 파일 적용 완료

실행 로그:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

런처 로그:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `inheritsFrom`이 없으면 Vanilla Minecraft 버전을 넣는다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 중복 라이브러리가 classpath에 동시에 들어가지 않게 한다.
- Vanilla client jar는 classpath에 포함한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 상태 전환

런처 상태:

```text
IDLE
LOGINING
LOADING
LAUNCHING
ERROR
ERROR_EXIT
```

상태 정책:

- `IDLE`: 메인 화면 기본 상태
- `LOGINING`: 로그인 진행 중
- `LOADING`: 파일 검사, 다운로드, 설치, 실행 준비 중
- `LAUNCHING`: Minecraft 프로세스 시작 중
- `ERROR`: 복구 가능한 오류 표시 후 메인 화면으로 복귀 가능
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그인 중에는 PLAY 버튼과 계정 탭 로그인 버튼의 중복 클릭을 막는다.
- 로딩 중에는 PLAY 버튼 중복 클릭을 막는다.
- 치명적 오류가 아니면 런처 전체를 종료하지 않는다.

## 오류와 fallback 정책

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 내장 GUI fallback 시 toast로 사용자에게 안내한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 개별 장식 컴포넌트 오류는 해당 컴포넌트만 무시한다.
- 필수 기능 버튼은 서버 파일이 잘못되어도 내장 기본값으로 생성한다.

## 1차 MVP 범위

1차 목표:

- WPF 메인 창 생성
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 기본 컴포넌트 생성
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- PLAY 버튼 action 연결
- 설정 버튼 action 연결
- 내장 GUI fallback 구현
- 기존 Kotlin 다운로드/검증/실행 흐름 C# 이식 시작

1차 제외:

- 전체 스킨 편집기
- 전체 스킨 미리보기 도구
- 런처 자동 업데이트
- 멀티 플랫폼 지원
- 서버 파일을 통한 임의 기능 확장

## 구현 원칙

- Windows 전용으로 설계한다.
- 기본 컴포넌트는 런처 코드에서 고정 생성한다.
- 서버 파일은 기본 컴포넌트의 표현 값을 override한다.
- 추가 장식 요소는 서버 `add-components`로 확장한다.
- 기능 로직은 런처 코드에서 고정한다.
- 위험 동작은 서버 JSON으로 연결하지 않는다.
- 기존 Kotlin 코드를 무리하게 부분 호출하지 않고 C#으로 이식한다.
- 검증된 동작 단위별로 옮긴다.
- 먼저 실행 가능한 MVP를 만들고 이후 기능을 확장한다.

## 확정 사항 추가 정리

이 섹션은 `pro.txt`와 이후 대화에서 확정한 v2 UI/UX 정책을 정리한 것이다.

기존 내용은 삭제하지 않고, 여기의 정책을 최신 결정 사항으로 본다.

## v2 기본 방향 확정

BrickBox Launcher v2는 기존 Kotlin/Swing 런처의 단순 개선판이 아니라 Windows 전용 런처로 새로 설계한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

v2는 기존 Kotlin 코드의 인증, 다운로드, 설치, 검증, 실행 흐름을 참고하되 UI/UX와 프로젝트 구조는 새로 만든다.

v2 기술 스택은 다음으로 확정한다.

- .NET 8 또는 .NET 9
- WPF
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- CommunityToolkit.Mvvm
- Serilog
- System.Text.Json

v2는 Windows 전용이다.

macOS와 Linux 지원은 목표에 포함하지 않는다.

## v2 메인 화면 방향

v2 메인 화면은 커스텀 런처형 UI로 만든다.

기본 형태:

- 테두리 없는 창
- 배경 이미지 중심 화면
- PLAY 버튼
- 설정 아이콘 버튼
- 로그인 후 표시되는 플레이어 스킨 머리
- 우상단 닫기 버튼
- 필요 시 최소화 버튼
- 로딩 중 상태 텍스트와 로딩바 표시

기존 v1처럼 런처 시작 시 로그인 화면을 먼저 띄우지 않는다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

필수 로드 대상:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

자동 로그인 정보가 저장되어 있으면 자동 로그인 후 메인 화면을 표시한다.

자동 로그인 정보가 없으면 로그인하지 않은 상태로 메인 화면을 표시한다.

로그인하지 않은 상태에서는 메인 화면의 플레이어 스킨 머리 영역을 비워둔다.

로그인하지 않은 상태에서 PLAY 버튼을 누르면 로그인 창을 먼저 띄운다.

로그인된 상태에서 PLAY 버튼을 누르면 기존 Minecraft 실행 흐름을 진행한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 메인 배경화면 이미지 변경
- 타이틀 이미지 변경
- 타이틀 위치 조절
- 타이틀 크기 조절
- 플레이어 스킨 위치 조절
- 플레이어 스킨 크기 조절
- PLAY 버튼 위치 조절
- PLAY 버튼 크기 조절
- PLAY 버튼 이미지 변경
- 설정 버튼 위치 조절
- 설정 버튼 크기 조절
- 추가 장식 추가

추가 장식 정책:

- 추가 장식은 `id`를 가진다.
- 추가 장식은 `type`을 가진다.
- 추가 장식의 `type`은 우선 이미지 또는 텍스트로 제한한다.
- 추가 장식은 위치와 크기를 가진다.
- 추가 장식은 런처 기능을 실행하지 않는다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

구조 구분:

- `default-components`: 런처가 기본으로 제공하는 컴포넌트의 표현 값 override
- `add-components`: 서버가 추가하는 장식 컴포넌트

기본 컴포넌트의 ID는 런처 내부에서 고정한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

```json
{
  "default-components": {
    "background": {},
    "title": {},
    "accountSkinHead": {},
    "playButton": {},
    "settingsButton": {}
  },
  "add-components": []
}
```

기본 컴포넌트 ID 후보:

- `background`
- `title`
- `accountSkinHead`
- `playButton`
- `settingsButton`
- `loadingBar`
- `loadingText`

클릭 이벤트는 런처 내부 코드에서 고정한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 기본 메인 컴포넌트의 투명도 변경
- 텍스트 폰트 변경
- 텍스트 색상 변경
- 추가 장식의 세부 스타일 변경
- 버튼 hover 스타일 변경

텍스트 정책:

- 텍스트는 기본적으로 투명 배경에 표시한다.
- 텍스트 색상이 지정되지 않으면 흰색을 사용한다.
- 폰트가 지정되지 않으면 Windows 기본 폰트를 사용한다.

추가 장식 스타일 정책:

- 텍스트 장식은 폰트와 글자색을 설정할 수 있다.
- 이미지 장식은 별도 세부 스타일을 최소화한다.
- 이미지 장식은 위치와 크기를 중심으로 다룬다.

버튼 hover 정책:

- hover 시 다른 이미지로 교체할 수 있다.
- hover 시 GIF로 교체할 수 있다.
- hover 시 크기를 변경할 수 있다.
- hover 시 밝기를 조절할 수 있다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

구조 구분:

- `default-components`: 기본 컴포넌트 스타일
- `add-components`: 추가 장식 컴포넌트 스타일

## launcher-color 정책

***** REDACTED FOR PUBLIC PORTFOLIO *****

`launcher-color`는 단일 색상 값이다.

예시:

```json
{
  "launcher-color": "#10C878"
}
```

`launcher-color` 적용 대상:

- 설정창 테두리 색상
- 설정창 선택된 탭 표시 색상
- 설정창 선택된 탭 하단선 또는 indicator 색상
- 설정창 주요 버튼 강조색
- 체크박스 선택 표시
- 슬라이더 포인트
- 스크롤바 포인트
- 메인 화면 주요 강조색

설정창 배경색은 `launcher-color`로 바꾸지 않는다.

설정창 배경은 Minecraft 기본 런처와 비슷한 짙은 회색 계열로 고정한다.

`launcher-color`는 설정창 구조나 기능을 바꾸지 않는다.

## 설정창 전체 구조

설정창은 메인 화면 위에 뜨는 팝업형 모달이다.

설정 버튼을 누르면 런처 창 중앙에 설정창을 표시한다.

설정창이 열린 동안 중앙 외의 메인 화면 영역은 살짝 어두워진다.

설정창이 열린 동안 PLAY 버튼과 설정 버튼은 사용할 수 없다.

설정창이 열린 동안 메인 화면의 클릭 이벤트와 hover 이벤트는 모두 비활성화한다.

설정창은 좌측 탭 구조를 사용하지 않는다.

설정창은 상단 탭 + 하단 내용 구조로 만든다.

설정창 탭은 4개로 고정한다.

탭 순서:

- 계정
- 게임
- 런처
- 정보

설정창 탭 이름, 탭 개수, 탭 순서는 서버 JSON으로 변경하지 않는다.

설정창 구조와 기능은 서버 JSON으로 변경하지 않는다.

## 계정 탭

***** REDACTED FOR PUBLIC PORTFOLIO *****

로그인되어 있지 않을 때 표시:

- 로그인 버튼

로그인되어 있을 때 표시:

- 로그아웃 버튼
- 플레이어 스킨 3D 표시
- 플레이어 닉네임
- 스킨 변경 버튼

계정 탭에서 표시하지 않는 항목:

- UUID
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

스킨 변경 버튼 동작:

- 파일 탐색기를 연다.
- `.png` 파일을 선택한다.
- 선택한 이미지로 Minecraft 서버에 스킨 변경 요청을 보낸다.

정책:

- 로그인 전에는 로그인 버튼만 표시한다.
- 로그인 후에는 로그아웃 버튼, 플레이어 스킨, 플레이어 닉네임, 스킨 변경 버튼을 표시한다.
- 스킨 변경 버튼은 로그인된 상태에서만 활성화한다.
- 로그아웃은 확인 팝업 후 실행한다.
- 토큰과 내부 인증 정보는 UI에 표시하지 않는다.

## 게임 탭

게임 탭은 Minecraft 실행 관련 사용자 설정을 다룬다.

항목:

- 전체화면으로 실행
- 서버 바로 접속
- 최대 RAM 할당
- 최소 RAM 할당
- 현재 컴퓨터에 설치된 RAM 용량 문구

전체화면으로 실행:

- 체크박스로 제공한다.
- 기본값은 체크 안 됨이다.

서버 바로 접속:

- 체크박스로 제공한다.
- 기본값은 체크됨이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 최대 RAM 할당 값을 설정한다.
- 최소 RAM 할당 값을 설정한다.
- 단위는 GB다.
- 기본값은 4GB다.

설치된 RAM 표시:

- 현재 컴퓨터에 설치된 RAM 용량을 문구로 표시한다.
- RAM 설정의 참고 정보로만 사용한다.

정책:

- 게임 탭 설정은 로컬 사용자 설정에 저장한다.
- 서버가 게임 탭의 항목 구조를 바꾸지 않는다.
- RAM 값이 비정상적이면 저장하지 않고 안내한다.

## 런처 탭

런처 탭은 런처 자체의 동작과 관리 기능을 다룬다.

항목:

- 로그인 모드
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 런처 폴더 열기
- 런처 로그 열기
- 게임 로그 열기
- 게임 실행 시 런처 종료
- 다운로드 리소스 제거
- 런처 리소스 전체 제거

로그인 모드:

- 드롭다운 방식으로 제공한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 선택 가능 값은 다음과 같다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 브라우저 호출

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 미설치 시 설치가 필요하다는 안내를 표시한다.
- 필요하면 설치 페이지 또는 설치 흐름으로 연결한다.

런처 폴더 열기:

- BrickBox 런처 데이터 폴더를 연다.

런처 로그 열기:

- 런처 로그 파일을 연다.

게임 로그 열기:

- Minecraft 실행 로그 파일을 연다.

게임 실행 시 런처 종료:

- 체크박스로 제공한다.
- 기본값은 체크됨이다.
- 체크되어 있으면 게임 실행 후 런처를 종료한다.

다운로드 리소스 제거:

- 버튼으로 제공한다.
- 모드, 리소스팩, 셰이더팩 등 다운로드된 리소스를 삭제한다.
- 실행 전 확인 팝업을 표시한다.

런처 리소스 전체 제거:

- 버튼으로 제공한다.
- 런처 폴더 전체를 삭제한다.
- 로그인 정보도 포함해 삭제한다.
- 실행 전 재확인 팝업을 표시한다.
- 실행되면 프로그램이 종료된다는 안내 문구를 표시한다.

정책:

- 위험 동작은 반드시 확인 팝업을 거친다.
- 전체 제거는 가장 위험한 동작이므로 명확한 안내를 표시한다.
- 서버 JSON은 런처 탭의 항목을 추가, 삭제, 이동하지 않는다.

## 정보 탭

정보 탭은 런처와 BrickBox 관련 정보를 표시한다.

표시 항목:

- 런처 이름
- 런처 버전
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 제작자 정보
- 프로젝트 팀 정보
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 저작권 문구
- Credits
- Disclaimer

제작자 정보:

- 제작자: 미오르
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

프로젝트 팀 정보:

```text
프로젝트 팀정보
***** REDACTED FOR PUBLIC PORTFOLIO *****
팀원 : 라스(LAS_2378)
팀원 : 미오르(Meeor_)
팀원 : 긍정ENFP
팀원 : 민간인
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

저작권 문구:

```text
Copyright 2026. BrickBox Project. All rights reserved.
본 프로그램의 모든 권리는 BrickBox에 귀속되어 있습니다.
```

Credits:

```text
[ Credits ]
- 본 프로그램은 OpenAI의 Codex를 사용하여 개발되었습니다.
```

Disclaimer:

```text
[ Disclaimer ]
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

정책:

- 정보 탭은 기본적으로 표시 전용이다.
- 외부 링크는 런처 코드에서 허용한 링크만 연다.
- 서버 JSON으로 정보 탭의 기능을 변경하지 않는다.

## 로그인 UX 변경 정책

기존 v1 로그인 방식은 런처 구동 시 로그인 화면을 먼저 띄우고, 로그인 이후 메인 화면을 띄우는 방식이었다.

v2에서는 이 방식을 변경한다.

v2 로그인 흐름:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
5. 자동 로그인 정보 확인
6. 자동 로그인 정보가 있으면 자동 로그인 시도
7. 자동 로그인 성공 여부와 관계없이 메인 화면 표시
8. 자동 로그인 정보가 없으면 로그인하지 않은 상태로 메인 화면 표시
9. 설정창의 계정 탭에는 로그인 버튼 표시
10. 메인 화면의 플레이어 스킨 영역은 비워둠
11. PLAY 버튼 클릭 시 로그인 여부 확인
12. 로그인되어 있지 않으면 로그인 창 표시
13. 로그인되어 있으면 Minecraft 실행 흐름 진행

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 메인 화면은 로그인 전에도 표시할 수 있다.
- 로그인하지 않은 상태에서는 PLAY 실행 직전에 로그인을 요구한다.
- 자동 로그인 실패 시에도 런처를 종료하지 않는다.
- 자동 로그인 실패 시 로그인하지 않은 상태로 메인 화면을 표시한다.

## 추가 세부 정책 확정

***** REDACTED FOR PUBLIC PORTFOLIO *****

## 설정창 닫기 정책

설정창은 다음 방식으로 닫을 수 있다.

- 우상단 X 버튼
- ESC 키
- 설정창 바깥 overlay 클릭

단, 위험 동작 확인 팝업은 overlay 바깥 클릭으로 닫히지 않는다.

위험 동작 확인 팝업은 명시적인 확인/취소 버튼으로만 닫는다.

## 설정 저장 정책

설정창에는 전역 저장/취소 버튼을 두지 않는다.

설정 항목은 항목별로 즉시 반영한다.

즉시 저장 대상:

- 체크박스
- 드롭다운
- RAM 입력값
- 로그인 모드
- 게임 실행 시 런처 종료 여부

위험 동작은 즉시 실행하지 않는다.

위험 동작은 확인 팝업을 거친 뒤 실행한다.

## RAM 설정 정책

RAM 설정은 GB 단위로 입력한다.

최소 RAM:

- 최소 허용값은 2GB다.

최대 RAM:

- 최대 허용값은 현재 컴퓨터에 설치된 RAM의 60%까지다.
- 60% 계산 시 소수점은 버림 처리한다.
- 계산 결과는 GB 단위로 처리한다.

기본값:

- 최소 RAM 기본값은 4GB다.
- 최대 RAM 기본값은 4GB다.

검증 정책:

- 최소 RAM이 2GB보다 작으면 저장하지 않는다.
- 최대 RAM이 설치 RAM의 60%를 넘으면 저장하지 않는다.
- 최대 RAM이 최소 RAM보다 작으면 저장하지 않는다.
- 잘못된 값은 toast로 안내한다.

저사양 PC 예외 정책:

- 현재 컴퓨터에 설치된 RAM이 4GB 미만이면 최소 RAM 제한을 1GB로 낮춘다.
- 현재 컴퓨터에 설치된 RAM이 4GB 미만이면 최대 RAM은 3GB까지만 허용한다.
- 이 예외는 실제 권장 사양이 아니라 혹시 모를 상황에 대비한 fallback이다.
- RAM이 4GB 미만인 PC는 Windows 구동만으로도 RAM 대부분을 사용할 가능성이 높으므로 Minecraft 플레이가 쉽지 않은 환경으로 간주한다.

## 스킨 변경 정책

스킨 변경은 계정 탭에서 제공한다.

스킨 변경 버튼을 누르면 파일 탐색기를 연다.

선택 가능한 파일:

- `.png`

PNG 크기 제한:

- Minecraft Java Edition 스킨 규격에 맞는 크기만 허용한다.
- `64x64`를 허용한다.
- `64x32`를 legacy 스킨 규격으로 허용한다.

스킨 타입 선택:

- 라디오 버튼으로 선택한다.
- 선택 값은 기본과 슬림이다.

스킨 변경 흐름:

1. 스킨 변경 버튼 클릭
2. 파일 탐색기 열기
3. PNG 파일 선택
4. 이미지 크기와 형식 검증
5. 스킨 타입 라디오 선택값 확인
6. Minecraft 서버에 스킨 변경 가능 여부 검증
7. Minecraft 서버에 스킨 변경 요청
8. 성공 또는 실패 결과 안내

실패 처리:

- 스킨 변경 실패 시 toast 팝업으로 안내한다.
- 인증 만료, 파일 형식 오류, 크기 오류, 서버 응답 오류를 구분해 로그에 남긴다.

## 로그인 fallback 정책

***** REDACTED FOR PUBLIC PORTFOLIO *****

로그인 모드 선택값:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 브라우저 호출

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

사용자가 다시 로그인을 시도하면 변경된 로그인 모드에 따라 브라우저 호출 방식을 사용한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

## 리소스 삭제와 전체 초기화 정책

리소스 삭제와 전체 초기화 범위는 기존 Kotlin 코드 기준을 따른다.

다운로드 리소스 제거:

- 모드
- 리소스팩
- 셰이더팩
- 관련 다운로드 리소스

전체 초기화:

- BrickBox 런처 데이터 폴더 전체 삭제
- 로그인 정보 삭제
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 실행 전 재확인 팝업 표시
- 실행 후 프로그램 종료 안내

## 로그 열기 정책

런처 로그 열기:

- 런처 로그 파일이 있으면 연다.
- 런처 로그 파일이 없으면 toast로 `로그가 없습니다`라고 안내한다.

게임 로그 열기:

- 게임 로그 파일이 있으면 연다.
- 게임 로그 파일이 없으면 toast로 `로그가 없습니다`라고 안내한다.

로그 파일이 없을 때 빈 로그 파일을 새로 만들지 않는다.

## 게임 실행 후 런처 종료 정책

`게임 실행 시 런처 종료` 옵션은 기본값이 체크됨이다.

체크되어 있으면 Minecraft 프로세스 시작 성공 직후 런처를 종료한다.

Minecraft 실행 실패 시 런처는 종료하지 않고 오류 팝업을 표시한다.

## 정보탭 아이콘 정책

***** REDACTED FOR PUBLIC PORTFOLIO *****

서버 GUI 리소스로 받지 않는다.

외부 링크는 런처 코드에 허용된 링크만 연다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

공지 링크와 홈페이지 링크는 제공하지 않는다.

## toast 팝업 정책

간단한 안내 메시지는 toast 팝업으로 표시한다.

toast로 표시할 항목 예시:

- 로그인 성공
- 로그인 실패
- 자동 로그인 성공
- 자동 로그인 실패
- 스킨 변경 성공
- 스킨 변경 실패
- 설정값 저장 실패
- 로그 파일 없음
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- GUI fallback 안내
- 일반 정보성 안내

toast 위치:

- 메인 창 오른쪽 상단

toast 동작:

- Minecraft 공식 런처처럼 오른쪽 상단에서 슬라이드 형태로 표시한다.
- 표시 시간은 메시지 길이를 기반으로 자동 설정한다.
- 표시 시간은 최소 1.5초, 최대 3초 범위로 제한한다.
- 표시 시간이 지나면 자동으로 사라진다.
- 여러 메시지가 쌓이면 동시에 표시하지 않고 순차적으로 표시한다.

toast 스타일:

- 배경색은 Minecraft 공식 런처와 비슷한 짙은 회색 계열을 사용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 오류 팝업과 확인 팝업 정책

Minecraft 실행 오류처럼 사용자가 반드시 확인해야 하는 오류는 일반 toast가 아니라 오류 팝업으로 표시한다.

오류 팝업 대상 예시:

- Minecraft 실행 실패
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 설치 실패
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 필수 config 로드 실패
- 스키마 버전 불일치

오류 팝업 구조:

- 오류 메시지를 표시한다.
- 확인 버튼을 제공한다.

확인 팝업 대상 예시:

- 전체 초기화 확인
- 다운로드 리소스 제거 확인
- 로그아웃 확인
- 기타 되돌리기 어려운 위험 동작 확인

확인 팝업 구조:

- 안내 메시지를 표시한다.
- 확인 버튼을 제공한다.
- 취소 버튼을 제공한다.

팝업 스타일:

- 배경색은 Minecraft 공식 런처와 비슷한 짙은 회색 계열을 사용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

위험 확인 팝업은 overlay 바깥 클릭으로 닫히지 않는다.

## 창 크기와 이동 정책

v2 런처 메인 창 크기는 고정한다.

기본 창 크기:

```text
1100x700
```

정책:

- 창 크기 변경은 허용하지 않는다.
- 사용자가 창을 이동하는 것은 허용한다.
- 창은 테두리 없는 커스텀 창으로 구현한다.
- 창 이동은 커스텀 drag 영역 또는 배경 drag 처리로 지원한다.

## 로그인 전 메인 화면 정책

로그인하지 않은 상태에서도 메인 화면을 표시한다.

로그인하지 않은 상태에서는 플레이어 스킨 머리 영역을 완전히 숨긴다.

로그인하지 않은 상태에서 PLAY 버튼을 누르면 현재 설정된 로그인 모드에 맞는 로그인 창을 바로 호출한다.

로그인 모드:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 브라우저 호출

로그인 성공 후 기존 Minecraft 실행 흐름으로 이어진다.

로그인 실패 시 toast로 실패 원인을 간략히 안내하고, 상세 내용은 런처 로그에 기록한다.

## 설정 즉시 저장 정책

설정창의 설정값은 모두 즉시 저장 방식으로 처리한다.

설정창에는 전역 저장/취소 버튼을 두지 않는다.

변경 중인 값이 있는 상태에서 설정창을 닫아도 별도 확인 없이 현재 값을 저장하고 닫는다.

체크박스, 드롭다운, RAM 입력, 로그인 모드, 게임 실행 시 런처 종료 여부는 변경 즉시 로컬 설정에 저장한다.

잘못된 값은 저장하지 않고 toast로 안내한다.

## 리소스 삭제 UI 표시명

다운로드 리소스 제거 기능은 사용자에게 직관적인 이름으로 표시한다.

권장 표시명:

```text
모드/리소스팩/셰이더팩 삭제
```

내부 의미:

- 모드 파일 삭제
- 리소스팩 파일 삭제
- 셰이더팩 파일 삭제
- 관련 다운로드 리소스 삭제

이 기능은 전체 초기화가 아니다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

## 전체 초기화 확인 정책

전체 초기화는 기존 Kotlin 코드처럼 2단계 확인으로 처리한다.

1단계 확인:

- 모든 데이터가 삭제된다는 안내
- 복구할 수 없다는 안내
- 계속할지 확인

2단계 확인:

- 정말 확실한지 재확인
- 로그인 정보까지 삭제된다는 안내
- 실행 후 프로그램이 종료된다는 안내

전체 초기화 실행 시:

- BrickBox 런처 데이터 폴더 전체 삭제
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 프로그램 종료

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

동작:

***** REDACTED FOR PUBLIC PORTFOLIO *****
2. 결과를 toast로 안내
3. 미설치 상태이면 다운로드 페이지를 브라우저 호출로 연다

설치 확인 결과 예시:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

## 스킨 변경 실패 안내 정책

스킨 변경 실패는 toast로 간략히 안내한다.

상세 실패 내용은 런처 로그에 기록한다.

toast 메시지 예시:

- 스킨 파일 형식이 올바르지 않습니다.
- Minecraft 스킨 크기가 아닙니다.
- 로그인이 필요합니다.
- 인증이 만료되었습니다. 다시 로그인해 주세요.
- 스킨 변경 요청에 실패했습니다.
- 네트워크 오류로 스킨 변경에 실패했습니다.

로그에는 HTTP 상태, 예외 메시지, API 응답 요약 등 디버깅에 필요한 정보를 기록한다.

토큰, 인증 코드, 민감 정보는 로그에 남기지 않는다.

## toast와 오류 팝업 구분 정책

toast는 순차 표시를 유지한다.

여러 toast가 쌓이면 동시에 표시하지 않고 하나씩 표시한다.

toast 대상:

- 로그인 성공
- 로그인 실패
- 자동 로그인 성공
- 자동 로그인 실패
- 스킨 변경 성공
- 스킨 변경 실패
- 설정 저장 실패
- 로그 파일 없음
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 폴더/파일 열기 실패
- 일반 정보성 안내

팝업 대상:

- Minecraft 실행 실패
- 파일 동기화 실패
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 설치 실패
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 전체 초기화 확인
- 다운로드 리소스 삭제 확인

로그인 실패는 팝업이 아니라 toast로 처리한다.

로그인 실패 toast는 원인을 간략히 보여주고, 상세 내용은 런처 로그에 기록한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

동작:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
4. 사용자가 확인 버튼을 누르면 런처 강제 종료

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 안내 문구는 런처 업데이트가 필요하다는 방향으로 표시한다.

업데이트 필요 팝업 문구:

```text
런처 설정 형식이 현재 런처 버전과 맞지 않습니다. 최신 런처로 업데이트해 주세요.
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

기본 강조색:

```text
#10C878
```

이 색상은 BrickBox 기본 초록색으로 사용한다.

fallback 색상 적용 대상:

- 설정창 테두리
- 선택된 탭 표시
- 체크박스 선택 표시
- 슬라이더 포인트
- 스크롤바 포인트
- toast 테두리
- 팝업 테두리

## 파일/폴더 열기 실패 정책

런처 폴더, 런처 로그, 게임 로그, 외부 링크 열기에 실패하면 toast로 안내한다.

팝업은 사용하지 않는다.

원인이 확인 가능하면 원인별 메시지를 표시한다.

예시:

- 런처 폴더를 열 수 없습니다.
- 로그 파일이 없습니다.
- 로그 파일을 열 수 없습니다.
- 브라우저를 열 수 없습니다.
- 파일 접근 권한이 없습니다.

상세 예외는 런처 로그에 기록한다.

## 게임 실행 중 런처 유지 정책

`게임 실행 시 런처 종료` 옵션이 꺼져 있으면 Minecraft 실행 후에도 런처를 유지한다.

이 상태에서는 PLAY 버튼을 비활성화한다.

상태 문구는 `게임 실행 중`으로 표시한다.

게임 실행 중에는 위험 기능을 비활성화한다.

비활성화 대상:

- 다운로드 리소스 제거
- 전체 초기화
- 서버 설정 다시 받기
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그인 모드 변경
- 로그아웃

게임 프로세스가 종료되면 PLAY 버튼을 다시 활성화할 수 있다.

프로세스 관리 정책:

- 게임 실행 중 런처 유지 옵션에서는 런처가 Minecraft 프로세스를 자식 프로세스로 관리한다.
- 런처는 부모 프로세스 역할을 한다.
- Minecraft 자식 프로세스가 종료되면 런처가 이를 감지한다.
- 자식 프로세스 종료 감지 후 PLAY 버튼을 다시 활성화한다.

## 런처 동작 이식 기준

v2의 런처 동작은 대부분 기존 Kotlin 코드 기준을 따른다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

기존 Kotlin 코드 기준으로 유지할 동작:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 모드, 리소스팩, 셰이더팩 인덱스 로드 흐름
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla Minecraft 설치 흐름
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `options.txt` 적용 흐름
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 런처 로그와 Minecraft 실행 로그 저장
- 단일 실행 제한
- 리소스 삭제와 전체 초기화 범위
***** REDACTED FOR PUBLIC PORTFOLIO *****

단, v2 구현 중 더 나은 구조가 필요하면 기능 단위로 수정하거나 단순화할 수 있다.

UI/UX와 설정창 구조는 기존 Kotlin/Swing 구현을 그대로 따르지 않고 v2 정책을 우선한다.
