# BrickBox v2 GUI Builder 명세

## 목적

이 문서는 BrickBox Launcher v2 Windows/WPF 메인 화면용 GUI Builder 명세다.

Builder는 런처 자체가 아니라 서버 GUI 파일 제작 도구다. 웹 UI에서 메인 화면의 배경, 타이틀, PLAY 버튼, 설정 버튼, 계정 스킨 머리, 로딩 UI, 장식 이미지, 장식 텍스트를 시각적으로 편집하고 아래 산출물을 생성한다.

생성 대상:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

## 범위

Builder가 다루는 것:

- WPF 메인 화면 컴포넌트 구조
- WPF Canvas 기준 절대 좌표 배치
- 기본 컴포넌트 표현 값 override
- 추가 장식 컴포넌트 생성
- 메인 화면 시각 스타일
- 이미지, GIF, 폰트, 오디오 리소스 등록
***** REDACTED FOR PUBLIC PORTFOLIO *****
- hover/pressed 시각 효과 설정
- JSON 검증

Builder가 다루지 않는 것:

- PLAY 버튼 실제 실행 로직
- 설정 버튼 실제 클릭 로직
- 로그인, 인증, 설치, 실행, 설정 저장 로직
- 설정창 구조와 기능
- 팝업 구조
- 최소화/닫기 버튼
- 서버 JSON을 통한 임의 기능 호출
- 서버 JSON을 통한 임의 파일 실행/삭제

## 핵심 원칙

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
= 메인 화면 구조와 배치

***** REDACTED FOR PUBLIC PORTFOLIO *****
= 메인 화면 표현 스타일

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 기본 컴포넌트는 런처 코드에서 항상 생성할 수 있어야 한다.
- 서버 파일 오류 시 런처는 내장 GUI로 fallback할 수 있어야 한다.
- 개별 장식 컴포넌트 오류는 해당 컴포넌트만 무시한다.
- 필수 기능 버튼은 서버 파일이 잘못되어도 내장 기본값으로 생성한다.

## WPF 레이아웃 원칙

런처 렌더링 대상은 고정 크기 WPF Window 안의 Canvas다.

기본 창:

```text
width: 1100
height: 700
resizable: false
decorated: false
```

좌표 매핑:

```text
x      -> Canvas.Left
y      -> Canvas.Top
width  -> Width
height -> Height
z      -> Panel.ZIndex
```

레이어 규칙:

- 낮은 `z`는 뒤 레이어다.
- 높은 `z`는 앞 레이어다.
- `z`가 같으면 Builder는 경고를 표시한다.
- 렌더링 충돌을 줄이기 위해 기본 컴포넌트와 추가 컴포넌트의 `z` 범위를 분리하는 것을 권장한다.

## 기본 컴포넌트

기본 컴포넌트는 런처 내부에서 고정 ID로 생성한다.

기본 컴포넌트 ID:

```text
background
title
playButton
settingsButton
accountSkinHead
loadingBar
loadingText
```

고정 동작:

- `playButton` 클릭은 게임 시작 흐름에 고정 연결한다.
- `settingsButton` 클릭은 설정창 열기 흐름에 고정 연결한다.
- `accountSkinHead`는 비로그인 상태에서 숨긴다.
- `loadingBar`는 `loading.progress`에 바인딩한다.
- `loadingText`는 `loading.statusText`에 바인딩한다.

Builder 제한:

- 기본 컴포넌트 ID 변경 금지
- PLAY/설정 클릭 동작 변경 금지
- 기본 컴포넌트 삭제 금지
- 기능 action 직접 입력 UI 제공 금지

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

기본 구조:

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
  "default-components": {},
  "add-components": []
}
```

정책:

- `meta.engine`은 `"wpf"` 고정이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `window.width`와 `window.height`는 1100x700을 기본값으로 한다.
- `default-components`는 기본 컴포넌트 override 전용이다.
- `add-components`는 서버가 추가하는 장식 컴포넌트 전용이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

### default-components

예시:

```json
{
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
  }
}
```

기본 컴포넌트 공통 필드:

```text
image
hoverImage
pressedImage
x
y
width
height
z
visible
binding
opacity
```

표준 binding 값:

```text
loading.progress
loading.statusText
account.skinHead
launcher.versionText
server.name
server.version
```

### add-components

추가 컴포넌트는 장식 전용이다.

지원 타입:

```text
image
text
loadingBar
panel
```

1차 Builder에서 권장하는 타입:

```text
image
text
panel
```

예시:

```json
{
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

추가 컴포넌트 정책:

- `id`는 필수이고 중복될 수 없다.
- 기본 컴포넌트 ID와 같은 `id`를 사용할 수 없다.
- `type`은 허용 목록 안에서만 선택할 수 있다.
- 추가 컴포넌트는 런처 기능을 실행하지 않는다.
- 알 수 없는 추가 컴포넌트 타입은 내보내기 전에 차단한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

기본 구조:

```json
{
  "launcher-color": "#10C878",
  "default-components": {},
  "add-components": {}
}
```

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 테마는 기능을 바꾸지 않는다.
- 알 수 없는 컴포넌트 스타일은 기본 스타일로 fallback한다.
- 잘못된 색상, 폰트, 숫자 값은 해당 항목만 무시한다.
- 폰트 로딩 실패 시 Windows 기본 글꼴로 fallback한다.
- 텍스트 색상이 지정되지 않으면 흰색을 사용한다.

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

### launcher-color

`launcher-color`는 단일 색상 값이다.

적용 대상:

- 설정창 테두리 색상
- 설정창 선택된 탭 표시 색상
- 설정창 선택된 탭 하단선 또는 indicator 색상
- 설정창 주요 버튼 강조색
- 체크박스 선택 표시
- 슬라이더 포인트
- 스크롤바 포인트
- 메인 화면 주요 강조색

주의:

- 설정창 배경색은 `launcher-color`로 바꾸지 않는다.
- 설정창 구조나 기능은 `launcher-color`로 바꾸지 않는다.
- 기본 fallback 색상은 `#10C878`이다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

기본 구조:

```json
{
***** REDACTED FOR PUBLIC PORTFOLIO *****
  "images": {},
  "fonts": {},
  "audio": {}
}
```

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `path`는 상대 경로만 허용한다.
- `path`에서 `..`, 절대 경로, 드라이브 문자, 백슬래시는 금지한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- GUI 리소스 다운로드 실패 시 내장 리소스로 fallback한다.
- 내장 리소스도 사용할 수 없으면 오류 화면을 표시하고 실행을 중단한다.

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
      "path": "images/play-hover.gif",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "playPressed": {
      "path": "images/play-pressed.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "settingsIdle": {
      "path": "images/settings-idle.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "settingsHover": {
      "path": "images/settings-hover.png",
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

리소스 종류:

```text
images
fonts
audio
```

허용 확장자:

```text
images: png, jpg, jpeg, gif, webp
fonts: ttf, otf
audio: mp3, wav, m4a
```

## Builder 속성 패널

공통 속성:

```text
id
type
visible
z
opacity
```

레이아웃 속성:

```text
x
y
width
height
```

이미지 속성:

```text
image
hoverImage
pressedImage
```

텍스트 속성:

```text
text
style
font
size
weight
color
shadow
alignment
```

버튼 표현 속성:

```text
hoverScale
pressedScale
hoverBrightness
disabledOpacity
```

패널 속성:

```text
backgroundColor
borderColor
borderWidth
radius
```

리소스 속성:

```text
resourceName
path
***** REDACTED FOR PUBLIC PORTFOLIO *****
loop
```

## 검증 규칙

Builder는 내보내기 전 검증 패널을 제공해야 한다.

필수 검증:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
window.width == 1100
window.height == 700
window.resizable == false
window.decorated == false
default-components key가 허용 기본 ID인지
add-components id 중복 없음
add-components id가 기본 컴포넌트 ID와 충돌하지 않음
add-components type이 허용 목록인지
x, y, width, height, z가 숫자인지
width와 height가 0보다 큰지
visible이 boolean인지
binding이 표준 binding 목록 안에 있는지
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
launcher-color가 #RRGGBB 형식인지
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

권장 검증:

```text
background z가 가장 낮은지
PLAY 버튼이 화면 밖으로 나가지 않는지
settingsButton이 화면 밖으로 나가지 않는지
loadingBar와 loadingText가 서로 겹쳐 읽기 어렵지 않은지
텍스트 컴포넌트의 글자가 영역을 크게 벗어나지 않는지
사용하지 않는 리소스가 있는지
hoverImage 또는 pressedImage가 실제 리소스에 있는지
투명도 값이 0.0 이상 1.0 이하인지
```

금지 검증:

```text
clickAction
command
script
urlOpenAction
fileDeleteAction
fileExecuteAction
settingsSchema
popupSchema
```

위와 같은 기능성 필드가 발견되면 내보내기를 차단한다.

## Builder 화면 구성

권장 레이아웃:

```text
상단 툴바
좌측 컴포넌트/리소스 패널
중앙 1100x700 WPF Canvas 미리보기
우측 속성 패널
하단 JSON/검증 패널
```

상단 툴바:

```text
새 GUI
불러오기
저장
검증
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
zip 내보내기
```

좌측 패널:

```text
기본 컴포넌트
추가 컴포넌트
레이어
이미지 리소스
폰트 리소스
오디오 리소스
```

중앙 미리보기:

```text
1100x700 캔버스
드래그 이동
리사이즈 핸들
정렬 가이드
스냅
줌 인/아웃
hover 상태 미리보기
pressed 상태 미리보기
GIF 미리보기
```

우측 속성 패널 탭:

```text
기본
레이아웃
이미지
텍스트
버튼
스타일
리소스
고급
```

고급 탭 제한:

- raw JSON 편집은 가능하되 검증을 반드시 통과해야 한다.
- 기능성 필드는 추가할 수 없다.
- 알 수 없는 필드는 경고 후 제거 또는 유지 정책을 선택하게 한다.

## 내보내기 구조

기본 내보내기:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
gui-resource/
  images/
  fonts/
  audio/
```

zip 내보내기:

```text
brickbox-v2-gui.zip
```

zip 구조:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
gui-resource/
  images/
  fonts/
  audio/
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

권장 흐름:

```text
1. Builder에서 GUI 편집
2. 검증 패널 통과
3. zip 또는 파일 3종 내보내기
***** REDACTED FOR PUBLIC PORTFOLIO *****
5. 런처 v2에서 원격 로드 테스트
6. 오류를 Builder 생성 문제와 런처 렌더링 문제로 분리
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

## 최소 유효 예시

***** REDACTED FOR PUBLIC PORTFOLIO *****

```json
{
  "meta": {
    "engine": "wpf",
    "guiVersion": "1.0.0",
    "guiName": "BrickBox Test"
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
    "playButton": {
      "image": "playIdle",
      "hoverImage": "playHover",
      "x": 420,
      "y": 520,
      "width": 240,
      "height": 72,
      "z": 20,
      "visible": true
    },
    "settingsButton": {
      "image": "settingsIdle",
      "x": 1012,
      "y": 28,
      "width": 48,
      "height": 48,
      "z": 20,
      "visible": true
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
      "id": "serverNotice",
      "type": "text",
      "text": "BrickBox v2 테스트",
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

***** REDACTED FOR PUBLIC PORTFOLIO *****

```json
{
  "launcher-color": "#10C878",
  "default-components": {
    "playButton": {
      "opacity": 1.0,
      "hoverImage": "playHover",
      "hoverScale": 1.03,
      "disabledOpacity": 0.45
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

***** REDACTED FOR PUBLIC PORTFOLIO *****

```json
{
***** REDACTED FOR PUBLIC PORTFOLIO *****
  "images": {
    "mainBackground": {
      "path": "images/background.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "playIdle": {
      "path": "images/play-idle.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "playHover": {
      "path": "images/play-hover.gif",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    },
    "settingsIdle": {
      "path": "images/settings-idle.png",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
  },
  "fonts": {
    "Pretendard": {
      "path": "fonts/Pretendard-Regular.ttf",
***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
  },
  "audio": {}
}
```

## Antigravity 작업 요청 요약

웹 기반 BrickBox v2 WPF GUI Builder를 만든다.

필수 구현:

- React/Vite 기반 가능
- 1100x700 WPF Canvas 기준 미리보기
- 기본 컴포넌트 override 편집
- 추가 장식 컴포넌트 생성
- 컴포넌트 드래그/리사이즈
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 이미지/GIF/폰트/오디오 리소스 등록
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- hover/pressed 이미지와 scale/brightness 효과 설정
- 검증 패널
- zip 내보내기

중요 제약:

- JavaFX `style.css`를 생성하지 않는다.
- `style.css`는 v2 산출물이 아니다.
- 설정창은 Builder로 만들지 않는다.
- 팝업은 Builder로 만들지 않는다.
- 최소화/닫기 버튼은 Builder 범위가 아니다.
- PLAY/설정 버튼의 클릭 동작은 수정하지 않는다.
- 서버 JSON으로 기능 action을 만들지 않는다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
