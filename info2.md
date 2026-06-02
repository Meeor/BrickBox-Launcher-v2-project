# BrickBox Launcher 상세 기획서

이 문서는 현재 `src` 폴더에 구현되어 있는 Kotlin 런처를 기준으로, 앞으로 유지하거나 이식해야 할 기능과 구조를 빠짐없이 정리한 문서다.

목표는 단순 요약이 아니라 현재 구현의 기능, 파일 형태, 데이터 구조, 실행 흐름, GUI 구조, 서버 파일 구조, 로컬 저장 구조, 오류 처리 정책을 전부 명시하는 것이다.

## 현재 코드 기준 요약

***** REDACTED FOR PUBLIC PORTFOLIO *****

현재 메인 실행 경로는 Swing 기반 GUI다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

향후 `.NET/WPF`로 전환하더라도 현재 Kotlin 구현은 기능 흐름과 정책을 이해하기 위한 기준 자료로 사용한다.

현재 구현의 핵심 기능은 다음과 같다.

- 프로필 설정 로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 단일 실행 인스턴스 제한
- 스플래시 표시
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 원격 GUI 실패 시 내장 GUI fallback
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로컬 콜백 서버 기반 인증 코드 수신
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 자동 로그인
- 모드, 리소스팩, 셰이더팩 목록 다운로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla Minecraft 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `options.txt` 적용
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 프로세스 시작
- 런처 로그와 게임 로그 기록
- 일부 데이터 정리
- 전체 데이터 삭제

## 기준 파일과 역할

### 빌드 설정

파일: `build.gradle.kts`

역할:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- Kotlin serialization 설정
- ShadowJar 설정
- jpackage MSI 빌드 설정
- WiX 리소스 준비
- 스플래시 이미지를 MSI 배너/다이얼로그 BMP로 변환

주요 설정:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- Serialization plugin 버전: `1.9.24`
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- ShadowJar 산출물 base name: `BrickBox`
- 기본 프로젝트 버전: `0.1.0-SNAPSHOT`
- MSI installerVersion 기본값: `1.2.10`
- MSI winUpgradeUuid 기본값: `0a8fb50c-7486-4c36-bb99-f1ae77f3a0e8`

주요 의존성:

- `kotlin-stdlib`
- `kotlinx-coroutines-core`
- `kotlinx-coroutines-swing`
- `kotlinx-serialization-json`
- `org.yaml:snakeyaml`
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Log4j2 API/Core/SLF4J binding
- `com.madgag:animated-gif-lib`
- JNA/JNA platform

## 프로필 구조

파일: `src/main/resources/profile.yml`

현재 내용:

```yaml
launcher:
  id: brickbox
  name: BrickBox Launcher
  versionLabel: "1.2"

ui:
  iconPath: 256.png
  splashImage: splash/BrickBox.png
  splashFallbackText: BrickBox Launcher

paths:
  dataRootName: BrickBox
  guiFolderName: gui
  guiResourceFolderName: gui-resources
  logFolderName: logs

server:
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
  fileIndexes:
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

local:
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

프로필 로더:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `/profile.yml`을 classpath에서 읽는다.
- SnakeYAML로 파싱한다.
- `LauncherProfile`로 변환해 전역에서 참조한다.

프로필 데이터 클래스:

- `LauncherProfile`
- `LauncherSection`
- `UiSection`
- `PathsSection`
- `ServerSection`
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `ServerFileIndexes`
- `LocalSection`

프로필의 의미:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- `launcher.name`: 창 제목과 로그/표시명에 사용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `ui.iconPath`: Swing 창 아이콘 리소스 경로다.
- `ui.splashImage`: 스플래시 이미지 경로다.
- `ui.splashFallbackText`: 이미지 로드 실패 시 표시할 텍스트다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `paths.guiFolderName`: 원격/로컬 GUI JSON 저장 폴더명이다.
- `paths.guiResourceFolderName`: GUI 리소스 저장 폴더명이다.
- `paths.logFolderName`: 로그 폴더명이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `server.fileIndexes.mods`: 모드 인덱스 파일명이다.
- `server.fileIndexes.resourcepacks`: 리소스팩 인덱스 파일명이다.
- `server.fileIndexes.shaderpacks`: 셰이더팩 인덱스 파일명이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `local.launcherConfigFileName`: 로컬 사용자 설정 파일명이다.

## 로컬 디렉터리 정책

***** REDACTED FOR PUBLIC PORTFOLIO *****

주요 클래스:

- `Paths`
- `MaiDirectories`

로컬 데이터 루트:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

현재 `MaiDirectories`의 주요 경로:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

초기화 시 생성하는 폴더:

- `assets`
- `libraries`
- `runtime`
- `versions`

안전 규칙:

- 기본 `.minecraft` 디렉터리를 직접 gameDir로 사용하지 않도록 방어한다.
- 런처 전용 루트는 프로필의 `dataRootName`을 기준으로 만든다.

## 로컬 설정 파일

***** REDACTED FOR PUBLIC PORTFOLIO *****

로컬 설정 저장 위치:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

데이터 클래스:

```kotlin
data class LauncherConfig(
    val maxRamMb: Int = 4096,
    val username: String? = null,
    val uuid: String? = null,
***** REDACTED FOR PUBLIC PORTFOLIO *****
)
```

필드 의미:

- `maxRamMb`: Minecraft에 할당할 최대 RAM이다.
- `username`: 마지막 로그인한 Minecraft 닉네임이다.
- `uuid`: 마지막 로그인한 Minecraft UUID다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

동작:

- 설정 파일이 없으면 기본값으로 생성한다.
- 설정 파일 파싱 실패 시 기본값으로 재생성한다.
- 설정은 메모리에 캐시된다.
- 저장 시 pretty JSON으로 기록한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

서버 설정 데이터 클래스:

```kotlin
data class ServerCfg(
    val enable: Boolean = true,
    val updatedAt: String? = null,
    val version: String,
    val loader: LoaderCfg? = null,
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
    val shaderpack: String? = null,
    val resourcepacks: List<String> = emptyList(),
    val options: Map<String, String> = emptyMap(),
    val server: ServerAddress? = null,
    val ramMB: Int? = null,
***** REDACTED FOR PUBLIC PORTFOLIO *****
    val requiredJavaVersion: String? = null
)
```

필드 의미:

- `enable`: 런처 사용 가능 여부다. `false`면 런처 시작을 막는다.
- `updatedAt`: 서버 설정 갱신 시각이나 표시용 메타값이다.
- `version`: 설치/실행할 Minecraft 버전이다.
- `loader`: 사용할 모드 로더 정보다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `modsFile`: 모드 인덱스 파일명이다.
- `resourcepacksFile`: 리소스팩 인덱스 파일명이다.
- `shaderpacksFile`: 셰이더팩 인덱스 파일명이다.
- `shaderpack`: 기본 적용할 셰이더팩 파일명이다.
- `resourcepacks`: 기본 적용할 리소스팩 파일명 목록이다.
- `options`: `options.txt`에 병합할 Minecraft 옵션 key/value다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `ramMB`: 최초 설치 시 기본 RAM 값으로 반영할 수 있는 서버 권장 RAM이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `requiredJavaVersion`: 설치해야 하는 Java 주 버전이다. 예: `17`, `21`.

로더 데이터 클래스:

```kotlin
data class LoaderCfg(
    val type: String,
    val version: String
)
```

지원 의도:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

```kotlin
data class ServerAddress(
    val host: String,
    val port: Int = 25565
)
```

파일 인덱스 데이터 클래스:

```kotlin
data class FileEntry(
    val path: String,
***** REDACTED FOR PUBLIC PORTFOLIO *****
    val size: Long? = null
)
```

파일 인덱스 의미:

- `path`: 파일 상대 경로다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `size`: 선택적 파일 크기다.

## GUI 리소스 파일 구조

***** REDACTED FOR PUBLIC PORTFOLIO *****

데이터 클래스:

```kotlin
data class GuiResources(
    val images: Map<String, ImageResourceEntry> = emptyMap(),
    val fonts: Map<String, ImageResourceEntry> = emptyMap()
)
```

리소스 항목:

```kotlin
data class ImageResourceEntry(
    val url: String,
***** REDACTED FOR PUBLIC PORTFOLIO *****
)
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```json
{
  "images": {
    "background": {
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
  },
  "fonts": {
    "Pretendard": {
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
    }
  }
}
```

리소스 정책:

- `images`는 GUI 이미지, GIF, 버튼 이미지, 배경 이미지에 사용한다.
- `fonts`는 GUI 텍스트 렌더링에 사용할 `.ttf` 또는 `.otf`에 사용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 리소스 id에 확장자가 없으면 URL 확장자를 붙여 파일명을 만든다.
- 리소스 id에 확장자가 있으면 id 자체를 파일명으로 사용한다.
- 다운로드된 이미지는 `GuiResourceManager.registerImage`로 등록한다.
- 다운로드된 폰트는 `GuiResourceManager.loadFont`로 등록한다.

## 서버 GUI 파일의 역할

***** REDACTED FOR PUBLIC PORTFOLIO *****

중요 정책:

- 서버 GUI 파일은 메인 런처 화면을 바꾸기 위한 파일이다.
- 서버 GUI 파일은 계정 토큰 저장, 파일 삭제, 초기화, Java 설치, Minecraft 설치, 실행 로직을 바꾸면 안 된다.
- 서버 GUI 파일은 실제 기능을 직접 구현하지 않는다.
- 서버 GUI 파일은 런처 코드가 등록한 안전한 요청 이름만 호출할 수 있다.
- 서버 GUI 파일은 설정창 내부 구조를 정의하는 파일이 아니다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

이것은 현재 구현의 레거시/임시 UI다.

향후 문서 기준에서는 서버 GUI 파일을 메인 화면 전용으로 정리하고, 위험하거나 사용자 데이터와 관련된 기능은 런처 코드의 고정 UI 또는 고정 액션으로 유지한다.

## Swing GUI 문서 구조

***** REDACTED FOR PUBLIC PORTFOLIO *****

루트 구조:

```kotlin
data class GuiDocument(
    val meta: GuiMeta? = null,
    val layout: GuiRootLayout? = null,
    val components: Map<String, GuiComponentDto> = emptyMap()
)
```

JSON 형태:

```json
{
  "meta": {},
  "layout": {},
  "components": {}
}
```

`meta` 구조:

```kotlin
data class GuiMeta(
    val version: Int = 1,
    val author: String? = null,
    val themeName: String? = null
)
```

`layout` 구조:

```kotlin
data class GuiRootLayout(
    val width: Int = 1100,
    val height: Int = 700
)
```

`components` 구조:

```kotlin
data class GuiComponentDto(
    val id: String? = null,
    val type: String = "panel",
    val layout: GuiLayout = GuiLayout(),
    val style: GuiStyle? = null,
    val states: GuiComponentStates? = null,
    val appear: GuiAppear? = null,
    val events: GuiEvents? = null,
    val animations: Map<String, GuiStateStyle>? = null,
    val visible: Boolean = true,
    val enabled: Boolean = true,
    val group: String? = null,
    val text: String? = null,
    val variant: String? = null,
    val meta: Map<String, String>? = null,
    val order: Int = 0
)
```

컴포넌트 필드 의미:

- `id`: 컴포넌트 식별자다. Map key와 별도로 둘 수 있으나 보통 key가 실질 id다.
- `type`: 렌더링할 컴포넌트 타입이다.
- `layout`: 위치와 크기다.
- `style`: 기본 스타일이다.
- `states`: hover/pressed/disabled 상태 스타일이다.
- `appear`: 등장/사라짐 애니메이션이다.
- `events`: 클릭/호버 이벤트 액션이다.
- `animations`: 이름 있는 상태 스타일 모음이다.
- `visible`: 초기 표시 여부다.
- `enabled`: 초기 입력 가능 여부다.
- `group`: 그룹명이다.
- `text`: 표시 텍스트다.
- `variant`: 타입 안의 세부 렌더링 변형이다.
- `meta`: 추가 문자열 메타데이터다.
- `order`: 렌더링 순서다.

렌더링 순서:

- `order` 오름차순으로 컴포넌트를 추가한다.
- 낮은 `order`가 뒤쪽에 가깝고, 높은 `order`가 앞쪽에 가깝다.
- `backgroundImagePanel`과 `backgroundPanel`은 특별 처리된다.

## Swing GUI 레이아웃 구조

***** REDACTED FOR PUBLIC PORTFOLIO *****

레이아웃 구조:

```kotlin
data class GuiLayout(
    val x: String = "0",
    val y: String = "0",
    val w: String = "100%",
    val h: String = "100%"
)
```

좌표 값 형태:

- 숫자 문자열: 픽셀로 해석한다.
- 퍼센트 문자열: 부모 크기에 대한 비율로 해석한다.
- `center`: 중앙 정렬로 해석한다.
- `left`: 왼쪽 기준으로 해석한다.
- `right`: 오른쪽 기준으로 해석한다.
- `top`: 위쪽 기준으로 해석한다.
- `bottom`: 아래쪽 기준으로 해석한다.
- `auto`: 자동 크기로 해석한다.

실제 해석 파일:

***** REDACTED FOR PUBLIC PORTFOLIO *****

Swing 구현 방식:

- `JPanel.layout = null` 기반 절대 배치다.
- 각 컴포넌트는 `bounds`로 배치된다.
- 창 크기가 바뀌면 `relayout()`이 호출된다.

## Swing GUI 스타일 구조

스타일 구조:

```kotlin
data class GuiStyle(
    val background: String? = null,
    val color: String? = null,
    val radius: Int? = null,
    val opacity: Float? = null,
    val image: String? = null,
    val imageFit: String? = null,
    val stroke: Float? = null,
    val text: String? = null,
    val layout: GuiLayout? = null,
    val fontId: String? = null,
    val fontFamily: String? = null,
    val fontSize: Float? = null,
    val fontWeight: String? = null,
    val underline: Boolean? = null,
    val strike: Boolean? = null,
    val hover: Boolean? = null,
    val brightness: Float? = null
)
```

스타일 필드 의미:

- `background`: 배경색이다. `#RRGGBB` 또는 알파 포함 색상 파싱 대상이다.
- `color`: 글자색 또는 전경색이다.
- `radius`: 모서리 반경이다.
- `opacity`: 컴포넌트 투명도다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `imageFit`: 이미지 맞춤 방식이다.
- `stroke`: 원형 진행바 두께에 사용한다.
- `text`: 상태 전환 시 텍스트 변경에 사용할 수 있다.
- `layout`: slide 전환 시 목표 레이아웃에 사용할 수 있다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `fontFamily`: 시스템 폰트 fallback 이름이다.
- `fontSize`: 글자 크기다.
- `fontWeight`: `normal` 또는 `bold` 등 폰트 두께다.
- `underline`: 밑줄 여부다.
- `strike`: 취소선 여부다.
- `hover`: 엔진 레벨 자동 hover 밝기 효과 사용 여부다.
- `brightness`: 이미지 버튼/이미지 컴포넌트 밝기 계수다.

이미지 맞춤 정책:

- `contain`: 비율을 유지하며 전체가 보이게 맞춘다.
- `cover`: 비율을 유지하며 영역을 꽉 채우고 일부 잘릴 수 있다.
- `stretch`: 비율을 무시하고 영역에 맞춘다.

스타일 병합:

- `GuiStyle.merge(base, override)`는 override의 non-null 필드를 우선한다.
- 상태 스타일 적용 시 기본 스타일과 상태 스타일을 병합한다.

스타일 적용 파일:

- `GuiStyleApplier.kt`
- `GuiStatefulStyleManager.kt`
- `GuiStyleTransitionManager.kt`

## Swing GUI 상태 스타일

상태 스타일 구조:

```kotlin
data class GuiStateStyle(
    val style: GuiStyle? = null,
    val transitions: Map<String, GuiTransition>? = null
)
```

컴포넌트 상태 구조:

```kotlin
data class GuiComponentStates(
    val hover: GuiStateStyle? = null,
    val pressed: GuiStateStyle? = null,
    val disabled: GuiStateStyle? = null
)
```

전환 구조:

```kotlin
data class GuiTransition(
    val type: String = "instant",
    val duration: Int = 200
)
```

지원 전환 의도:

- `instant`: 즉시 반영
- `fade`: 투명도 전환
- `slide`: 위치/크기 전환

상태 정책:

- `hover`는 마우스 진입 시 적용한다.
- `pressed`는 누름 상태에 적용한다.
- `disabled`는 비활성 상태에 적용한다.
- `style.hover = true`면 자동 hover 밝기 효과를 적용할 수 있다.
- `style.hover = true`인 경우 이벤트의 `playAnimation`과 충돌하지 않도록 일부 hover 액션을 필터링한다.

## Swing GUI 등장 애니메이션

등장 구조:

```kotlin
data class GuiAppear(
    val type: String = "fade",
    val delayMs: Long = 0,
    val durationMs: Long = 300,
    val direction: String? = null
)
```

지원 타입:

- `fade`
- `slide`

slide 방향:

- `left`
- `right`
- `up`
- `down`

관련 파일:

- `GuiAppearManager.kt`
- `GuiFadeWrapper.kt`

동작:

- 컴포넌트가 숨김에서 표시로 바뀌면 appear animation을 실행한다.
- 표시에서 숨김으로 바뀌면 사라짐 animation을 실행한 뒤 visible false를 적용한다.
- fade는 `GuiFadeWrapper`의 alpha를 이용한다.
- slide는 bounds를 시간에 따라 바꾼다.
- 컴포넌트별 타이머를 관리해 중복 애니메이션 충돌을 줄인다.

## Swing GUI 이벤트 구조

이벤트 구조:

```kotlin
data class GuiEvents(
    val onClick: List<GuiAction>? = null,
    val onHover: List<GuiAction>? = null,
    val onHoverExit: List<GuiAction>? = null
)
```

액션 구조:

```kotlin
data class GuiAction(
    val action: String,
    val target: List<String>? = null,
    val targetGroup: String? = null,
    val params: Map<String, String>? = null
)
```

지원 액션:

- `setVisibility`
- `setEnabled`
- `playAnimation`
- `callLauncherFunction`

`setVisibility` 의미:

- `params.visible`을 boolean으로 읽는다.
- `target`에 지정된 컴포넌트 id를 대상으로 한다.
- `targetGroup`에 지정된 그룹 내 컴포넌트를 대상으로 한다.
- 표시/숨김 시 appear animation을 사용할 수 있다.

`setEnabled` 의미:

- `params.enabled`를 boolean으로 읽는다.
- 대상 컴포넌트의 enabled 상태를 바꾼다.
- `GuiStatefulStyleManager`가 있으면 disabled 상태 스타일도 반영한다.

`playAnimation` 의미:

- `params.name` 등으로 `animations`에 정의된 상태 스타일을 재생하는 용도다.
- 현재 구현에서는 상태 스타일 전환 체계와 연결된다.

`callLauncherFunction` 의미:

- `params.function` 이름을 읽는다.
- 직접 임의 코드를 실행하지 않는다.
- `GuiEventDispatcher`에 등록된 요청 이름만 실행한다.
- 서버 GUI가 호출할 수 있는 함수는 런처 코드에서 등록한 목록으로 제한된다.

현재 등록된 함수 이름:

- `requestLogin`
- `requestStartGame`
- `requestRamSettings`
- `requestReloadServerConfig`
- `requestPartialClean`
- `requestFullClean`
- `requestLogout`
- `login`
- `startGame`
- `handleRamSettings`
- `reloadServerConfig`
- `partialClean`
- `fullClean`
- `logout`

미래 정책:

- 메인 화면용 원격 GUI에서는 `login`, `startGame`, `close`, `minimize` 같은 안전한 주요 액션만 남기는 것이 좋다.
- 서버 GUI에서 파일 삭제/초기화 같은 위험 액션을 직접 노출하지 않도록 정리해야 한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

## Swing GUI 컴포넌트 타입

렌더러 파일:

***** REDACTED FOR PUBLIC PORTFOLIO *****

지원 타입:

- `panel`
- `button`
- `label`
- `image`
- `bar`
- `spinner`

`panel`:

- `GuiImagePanel`로 렌더링한다.
- 배경색을 가질 수 있다.
- 배경 이미지를 가질 수 있다.
- radius를 가질 수 있다.
- `variant = auto-background`이면 기본 배경색을 적용할 수 있다.

`button`:

- `GuiImageButton`으로 렌더링한다.
- 텍스트 버튼으로 사용할 수 있다.
- 이미지 버튼으로 사용할 수 있다.
- GIF 버튼으로 사용할 수 있다.
- 텍스트 overlay가 가능하다.
- hover/pressed/disabled 상태를 가질 수 있다.

`label`:

- `JLabel`로 렌더링한다.
- 텍스트 표시용이다.
- 폰트, 색상, 크기, 굵기, 밑줄, 취소선 적용이 가능하다.
- 진행 상태 텍스트 `loadingText`로도 사용한다.

`image`:

- `GuiImageComponent`로 렌더링한다.
- PNG/JPG/GIF 표시가 가능하다.
- GIF animation data를 사용할 수 있다.

`bar`:

- 일반 진행바 또는 원형 진행바로 사용한다.
- `variant = circular`이면 `GuiCircularProgressBar`로 렌더링한다.
- 일반 bar는 `JProgressBar` 기반이다.

`spinner`:

- `GuiSpinner`로 렌더링한다.
- 회전하는 glow arc를 그린다.
- 약 60FPS 타이머 기반으로 움직인다.

## Swing GUI 엔진 구조

***** REDACTED FOR PUBLIC PORTFOLIO *****

주요 상태:

- `currentDocument`: 현재 렌더링 중인 GUI 문서다.
- `eventDispatcher`: GUI 액션 요청 처리기다.
- `stateStore`: 런처 상태와 진행률 저장소다.
- `initialDocument`: 로그인 전 초기 문서다.
- `loadingDocument`: 로그인/로딩 중 문서다.
- `remoteGuiDocument`: 원격 또는 fallback 메인 GUI 문서다.
- `componentMap`: 컴포넌트 id와 Swing 컴포넌트/DTO 매핑이다.
- `groupMap`: 그룹명과 컴포넌트 id 목록 매핑이다.
- `styleManagerMap`: 상태 스타일 관리자 매핑이다.
- `prevVisible`: 이전 표시 상태 추적용이다.
- `progressTargets`: 진행바 목표값이다.
- `progressDisplays`: 진행바 현재 표시값이다.

빌드 흐름:

1. `build()` 호출
2. listener 설정
3. `rebuild()` 호출
4. rootPanel 초기화
5. `backgroundImagePanel` 생성
6. `backgroundPanel` 생성
7. 나머지 컴포넌트 order 순으로 렌더링
8. group map 구성
9. state style manager 구성
10. layout resolver로 bounds 계산
11. style 적용
12. visible/enabled 적용
13. event listener 연결

특별 컴포넌트:

- `backgroundImagePanel`
- `backgroundPanel`

이 두 컴포넌트는 GUI 문서에 없더라도 기본 panel로 만들어진다.

상태 전환 문서:

- `LauncherState.INITIAL`이면 `initialDocument`를 사용한다.
- `LauncherState.LOADING_GUI`이면 `loadingDocument`를 사용한다.
- `LauncherState.IDLE`이면 `remoteGuiDocument`를 사용한다.

진행률 업데이트:

- `loadingText` 컴포넌트가 있으면 `state.progressText`와 `state.progressDetailText`를 표시한다.
- `loadingBar` 컴포넌트가 있으면 일반 진행바 또는 원형 진행바를 갱신한다.
- `progressMax > 0`이면 `current/max` 형태로 표시한다.
- `progressMax == 0`이면 percent 형태로 표시한다.
- 일반 `JProgressBar`는 16ms 타이머로 목표값까지 부드럽게 증가한다.

## Swing GUI 상태 저장소

관련 파일:

- `GuiStateStore.kt`
- `GuiProgressController.kt`
- `GuiProgressControllerImpl.kt`
- `LauncherState.kt`
- `LauncherPhase.kt`

런처 상태:

```text
INITIAL
LOADING_GUI
IDLE
```

상태 의미:

- `INITIAL`: 로그인 전 또는 자동 로그인 실패 후 초기 화면이다.
- `LOADING_GUI`: 로그인 중 또는 초기 처리 중 화면이다.
- `IDLE`: 로그인 완료 후 메인 런처 화면이다.

런처 phase:

```text
NONE
PREPARING
DOWNLOADING
INSTALLING
FINALIZING
LAUNCHING
```

phase 의미:

- `NONE`: 설치/실행 작업 없음.
- `PREPARING`: 서버 파일 목록 확인, 디스크 공간 계산, 정리 준비.
- `DOWNLOADING`: 모드/리소스팩/셰이더팩 다운로드 및 검증.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- `FINALIZING`: options.txt와 mod config 적용, 실행 준비.
- `LAUNCHING`: Minecraft 프로세스 시작.

진행률 데이터:

- `progress`: 퍼센트 진행률.
- `progressText`: 주 상태 텍스트.
- `progressDetailText`: 세부 상태 텍스트.
- `progressCurrent`: 현재 파일/작업 번호.
- `progressMax`: 전체 파일/작업 수.

## 내장 Swing GUI 리소스

### 초기 로그인 화면

파일: `src/main/resources/gui/launcher-initial.json`

역할:

- 로그인 전 초기 화면이다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 로그인 버튼은 `login` 또는 `requestLogin` 계열 요청을 호출한다.

### 로그인/로딩 화면

파일: `src/main/resources/gui/launcher-loading.json`

역할:

- 로그인 처리 중 또는 자동 로그인 중 표시하는 화면이다.
- spinner를 표시한다.
- `로그인중...` 같은 상태 문구를 표시한다.
- fade/slide appear animation을 사용한다.

### 기본 메인 화면

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- PLAY 버튼을 제공한다.
- loadingBar/loadingText를 제공한다.
- 현재는 `setting` 그룹도 포함한다.

현재 default GUI의 주요 그룹:

- `bg`
- `main`
- `setting`
- `loading`

현재 default GUI의 주요 컴포넌트:

- `backgroundPanel`
- `play`
- `settingbutton`
- `text`
- `setting_panel`
- `setting_1`
- `setting_2`
- `setting_3`
- `setting_4`
- `setting_5`
- `setting_6`
- `loadingBar`
- `loadingText`

현재 default GUI의 설정 관련 기능:

- RAM 설정
- 서버 설정 다시 불러오기
- 일부 데이터 삭제
- 모든 데이터 완전 삭제
- 로그아웃
- 설정 닫기

정리 대상:

- 원격 GUI 문서가 설정창 구조를 정의하는 형태는 지양한다.
- 서버 GUI는 메인 화면 표현 전용으로 정리해야 한다.
- 파일 삭제/초기화/로그아웃 등 위험 기능은 서버 GUI에서 임의로 구성하지 않게 해야 한다.

### 기본 GUI 리소스 manifest

***** REDACTED FOR PUBLIC PORTFOLIO *****

현재 내용:

- `images`: empty
- `fonts`: empty

역할:

- 원격 GUI 리소스 로드 실패 시 fallback으로 사용한다.

## JavaFX GUI 실험 구현

패키지 경로:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

패키지명:

```kotlin
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

현재 JavaFX 구현은 메인 Gradle entry point가 아니다.

현재 JavaFX 구현은 별도 실험 또는 향후 전환 후보로 보는 것이 맞다.

### JavaFX 문서 구조

파일: `FxGuiDocument.kt`

루트:

```kotlin
data class FxGuiDocument(
    val meta: FxGuiMeta = FxGuiMeta(),
    val window: FxGuiWindow = FxGuiWindow(),
    val components: List<FxGuiComponent> = emptyList()
)
```

meta:

```kotlin
data class FxGuiMeta(
    val version: Int = 2,
    val engine: String = "javafx",
    val author: String? = null,
    val themeName: String? = null
)
```

window:

```kotlin
data class FxGuiWindow(
    val width: Double = 1100.0,
    val height: Double = 700.0,
    val title: String? = null,
    val resizable: Boolean = false,
    val styleSheets: List<String> = listOf("/gui-fx/default-style.css")
)
```

component:

```kotlin
data class FxGuiComponent(
    val id: String,
    val type: String = "panel",
    val classes: List<String> = emptyList(),
    val group: List<String> = emptyList(),
    val text: String? = null,
    val resource: String? = null,
    val bind: String? = null,
    val visible: Boolean = true,
    val enabled: Boolean = true,
    val order: Int = 0,
    val events: FxGuiEvents? = null,
    val meta: Map<String, String> = emptyMap()
)
```

events:

```kotlin
data class FxGuiEvents(
    val click: List<FxGuiAction> = emptyList(),
    val hover: List<FxGuiAction> = emptyList(),
    val hoverExit: List<FxGuiAction> = emptyList()
)
```

action:

```kotlin
data class FxGuiAction(
    val action: String,
    val function: String? = null,
    val target: List<String> = emptyList(),
    val targetGroup: String? = null,
    val value: Boolean? = null,
    val params: Map<String, String> = emptyMap()
)
```

### JavaFX 지원 타입

현재 JavaFX 렌더러가 처리하는 타입:

- `panel`
- `label`
- `button`
- `image`
- `background`
- `imageButton`
- `progress`
- `progressBar`
- `bar`

현재 JavaFX 액션:

- `callLauncherFunction`
- `setVisible`
- `setVisibility`
- `setEnabled`

현재 JavaFX 기본 문서:

***** REDACTED FOR PUBLIC PORTFOLIO *****

현재 JavaFX 기본 CSS:

- `src/main/resources/gui-fx/default-style.css`

현재 JavaFX 기본 화면 구성:

- `background` panel
- `brandTitle` label
- `brandSubtitle` label
- `playButton` button
- `settingsButton` button
- `loadingBar` progressBar
- `loadingText` label

현재 JavaFX default action:

- `playButton` click -> `startGame`
- `settingsButton` click -> `openSettings`

주의:

- 이 JavaFX 구현은 현재 완성된 메인 런처 흐름과 연결된 상태가 아니다.
- `FxLauncherEntry`는 placeholder action log 중심이다.
- 실제 인증/설치/실행 흐름은 Swing `LauncherFrame` 쪽에 연결되어 있다.

## HTTP와 다운로드

### HTTP 클라이언트

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `Http`

기능:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- JSON 응답 파싱
- byte array 다운로드
- 파일 다운로드
- User-Agent 설정
- HTTP status 검증
- HTML 응답을 파일로 저장하지 않도록 차단
- `Content-Length`가 있으면 다운로드된 파일 크기를 검증
- 대용량 파일은 stream으로 저장

JSON 설정:

- `ignoreUnknownKeys = true`
- `isLenient = true`

timeout:

- request timeout 5분
- socket timeout 5분

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

- `Http.downloadFile()`를 감싸는 단순 wrapper다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

- suspending block 재시도 유틸이다.
- `CancellationException`은 재시도하지 않는다.
- 기본 재시도 횟수와 지연 정책을 제공한다.

### URL 유틸

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

- base URL과 상대 path를 안전하게 결합한다.
- path segment를 인코딩한다.
- 공백은 `%20`으로 처리한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

***** REDACTED FOR PUBLIC PORTFOLIO *****

## 서버 설정 로드

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

기능:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- mods 인덱스 로드
- resourcepacks 인덱스 로드
- shaderpacks 인덱스 로드

URL 구성:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

인덱스 파일:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

인덱스 항목 타입:

- `FileEntry`

## 시작 흐름

***** REDACTED FOR PUBLIC PORTFOLIO *****

메인 객체:

***** REDACTED FOR PUBLIC PORTFOLIO *****

실행 순서:

1. `installer.mode=true`면 아무 작업도 하지 않고 종료한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
4. `log.baseDir` 시스템 속성을 설정한다.
5. 임시 console logging을 설치한다.
6. Swing dispatcher를 확인한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
8. 이미 실행 중이면 경고창을 띄우고 종료한다.
9. 스플래시 화면을 fade in한다.
10. IO coroutine에서 원격 초기화 작업을 수행한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
13. `config.enable`이 false면 실행 불가 팝업을 표시하고 종료한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
17. GUI 문서에서 참조하는 이미지/폰트만 선택적으로 다운로드한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
20. 최소 스플래시 표시 시간 1.5초를 보장한다.
21. 스플래시를 fade out한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****

config 로드 정책:

- 최대 재시도 횟수: 3
- 재시도 간격: 1초
- 최종 실패 시 런처 종료
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 최대 재시도 횟수: 3
- 재시도 간격: 1초
- 최종 실패 시 내장 기본 GUI 사용
- 런처는 종료하지 않는다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 최대 재시도 횟수: 3
- 재시도 간격: 1초
- 최종 실패 시 내장 기본 리소스 사용
- 런처는 종료하지 않는다.

GUI 리소스 정리 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 기본 GUI 사용 시에는 리소스 삭제를 하지 않는다.
- 디렉터리는 정리하지 않는다.
- `profile` 또는 `branding`이 포함된 파일명은 정리하지 않는다.

## Swing GUI 앱 흐름

***** REDACTED FOR PUBLIC PORTFOLIO *****

주요 객체/클래스:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- `LauncherFrame`

***** REDACTED FOR PUBLIC PORTFOLIO *****

- `initialDocumentPath`
- `loadingDocumentPath`
- `remoteGuiDocumentPath`
- `serverConfig`

***** REDACTED FOR PUBLIC PORTFOLIO *****

1. coroutine scope 생성
2. Swing LookAndFeel을 system look and feel로 설정
3. initial GUI 문서 로드
4. loading GUI 문서 로드
5. remote/main GUI 문서 로드
6. Swing EDT에서 `LauncherFrame` 생성
7. 오류 발생 시 오류 팝업 표시 후 종료

`LauncherFrame` 초기화:

1. 창 제목을 profile launcher name으로 설정한다.
2. 닫기 동작을 `EXIT_ON_CLOSE`로 설정한다.
3. 창 아이콘을 profile ui iconPath에서 읽는다.
4. GUI 엔진을 구성한다.
5. 자동 로그인을 시작한다.

프레임 크기:

- 현재 문서의 `layout.width`, `layout.height`를 창 크기로 사용한다.
- 문서에 layout이 없으면 기본값 1280x720을 사용한다.
- 상태가 바뀌고 phase가 `NONE`일 때 문서 기준으로 창 크기를 다시 맞춘다.

등록된 GUI 요청:

- `requestLogin` -> `handleLogin()`
- `requestStartGame` -> `handleStartGame()`
- `requestRamSettings` -> `handleRamSettings()`
- `requestReloadServerConfig` -> `handleReloadServerConfig()`
- `requestPartialClean` -> `handlePartialClean()`
- `requestFullClean` -> `handleFullClean()`
- `requestLogout` -> `handleLogout()`

구형 호환 요청:

- `login`
- `startGame`
- `handleRamSettings`
- `reloadServerConfig`
- `partialClean`
- `fullClean`
- `logout`

## 로그인 기능

### 인증 모델

***** REDACTED FOR PUBLIC PORTFOLIO *****

공통 인터페이스:

```kotlin
interface AuthResult {
    val username: String
    val uuid: String
    val accessToken: String?
}
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```kotlin
data class MSAAuthResult(
    override val username: String,
    override val uuid: String,
    override val accessToken: String,
    val refreshToken: String? = null,
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
    val xid: String? = null
) : AuthResult
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `MSAAuth`

현재 방식:

- 시스템 브라우저를 연다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft services 인증을 수행한다.
- Minecraft profile을 조회한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Prompt: `select_account`
***** REDACTED FOR PUBLIC PORTFOLIO *****

인증 엔드포인트:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

`MSAAuth.refreshAccessToken(refreshToken)` 흐름:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
6. Minecraft profile 조회
7. 새 `MSAAuthResult` 반환

### 로컬 인증 서버

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `AuthServer`

역할:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- query parameter `code`를 기다린다.
- code를 받으면 사용자에게 성공 HTML/텍스트를 응답한다.
- 오류 시 실패 응답을 표시한다.
- code 수신 후 서버를 종료한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- JNA로 `CredWriteW`, `CredReadW`, `CredDeleteW`를 호출한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 토큰은 UTF-16LE 바이트로 저장한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
<launcherId>:ms:<uuid>
```

예시:

```text
brickbox:ms:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

비 Windows 정책:

- 저장/로드/삭제를 수행하지 않는다.
- 경고 로그만 남긴다.

### GUI 로그인 동작

자동 로그인:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
4. 성공 시 `authResult`를 저장한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
7. 상태를 `IDLE`로 전환한다.

수동 로그인:

1. 로그인 버튼 클릭
2. 상태를 `LOADING_GUI`로 전환
***** REDACTED FOR PUBLIC PORTFOLIO *****
4. 성공 시 `authResult` 저장
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
7. 상태를 `IDLE`로 전환

로그아웃:

1. 확인창 표시
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
4. `authResult`를 null로 변경
5. 상태를 `INITIAL`로 전환

보안 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 게임 설치와 실행 전체 흐름

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

주요 함수:

```kotlin
suspend fun run(
    cfg: ServerCfg,
    dirs: MaiDirectories,
    auth: AuthResult,
    progress: GuiProgressController,
    parentFrame: JFrame? = null
): Boolean
```

실행 흐름:

1. phase를 `PREPARING`으로 변경한다.
2. mods/resourcepacks/shaderpacks 인덱스를 동시에 가져온다.
3. 필요한 다운로드 용량을 계산한다.
4. 디스크 여유 공간을 확인한다.
5. ProgressTracker에 작업량을 등록한다.
6. CleanupManager로 로컬 파일을 정리한다.
7. phase를 `DOWNLOADING`으로 변경한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
9. 동기화 실패 시 최대 3회 재시도한다.
10. 최종 실패 시 false를 반환한다.
11. phase를 `INSTALLING`으로 변경한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
13. Vanilla Minecraft 설치를 보장한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
15. phase를 `FINALIZING`으로 변경한다.
16. `options.txt`를 적용한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
18. 실행 명령을 생성한다.
19. phase를 `LAUNCHING`으로 변경한다.
20. Minecraft 프로세스를 시작한다.
21. 성공 시 current version info를 저장한다.
22. true를 반환한다.

디스크 공간 정책:

- 필요한 파일 중 다운로드가 필요한 파일만 용량 계산에 포함한다.
- 파일 size가 없으면 256MB를 보수적으로 추정한다.
- `DiskSpaceGuard`는 필요한 용량에 300MB를 추가로 요구한다.

동기화 재시도 정책:

- 최대 재시도: 3
- 재시도 대기: 2초
- 재시도 전 경고 팝업 표시
- 최종 실패 시 오류 팝업 표시

예외 처리:

- `CancellationException`: 취소로 로그
- `IOException`: 네트워크/파일 오류로 로그
- `IllegalStateException`: 상태/검증 오류로 로그
- 기타: 알 수 없는 오류로 로그
- 오류 발생 시 진행 텍스트를 `오류 발생`으로 갱신하고 예외를 다시 던진다.

## 파일 동기화

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

동기화 대상:

- `mods`
- `resourcepacks`
- `shaderpacks`

동기화 순서:

1. mods
2. resourcepacks
3. shaderpacks

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- path에 category prefix가 중복되어 있으면 제거한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 다운로드는 임시 파일로 받는다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 검증 후 최종 위치로 move한다.
- category별 최대 병렬 다운로드 수는 6이다.
- category에 실패가 있으면 이후 category 진행을 중단한다.

결과 구조:

- `category`
- `total`
- `downloaded`
- `upToDate`
- `failed`

진행 callback:

- category
- entry path
- current
- total

## 정리와 삭제

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `CleanupManager`

현재 partial cleanup 동작:

- `mods` 디렉터리 삭제
- `resourcepacks` 디렉터리 삭제
- `shaderpacks` 디렉터리 삭제

주의:

- 코드 주석에는 서버 목록과 비교해 불필요한 파일만 삭제한다고 되어 있다.
- 실제 현재 구현은 디렉터리 전체 삭제에 가깝다.
- 문서와 구현이 불일치하므로 향후 정리 필요하다.

전체 삭제 동작:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- full clean은 shutdown hook을 통해 lock release 후 삭제를 수행한다.

단일 실행 제한:

- 파일: `SingleInstanceGuard.kt`
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 이미 lock이 있으면 중복 실행 경고 후 종료한다.
- full clean/shutdown 시 lock을 release한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `JavaRuntimeInstaller`

정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 기존 `bin/java.exe`가 있고 버전이 맞으면 재설치하지 않는다.
- 버전이 맞지 않으면 기존 runtime 폴더를 삭제하고 재설치한다.
- 시스템 Java fallback은 Launcher 쪽에서 비활성화되어 있으므로 전용 runtime 준비가 중요하다.

지원 다운로드 의도:

- Java 8
- Java 11
- Java 17
- Java 21

설치 흐름:

1. requiredJavaVersion 확인
2. runtime target 경로 계산
3. 기존 java.exe 존재 여부 확인
4. 기존 Java 버전 확인
5. 불일치 시 기존 runtime 삭제
6. ZIP 다운로드
7. 임시 폴더에 압축 해제
8. `bin/java.exe`가 있는 Java root 탐색
9. target runtime 경로로 이동
10. 설치된 Java 버전 재검증

재시도 정책:

- 최대 3회
- 재시도 간격 2초

## Vanilla Minecraft 설치

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `MinecraftInstaller`

Mojang manifest:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

asset base:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

설치 위치:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

설치 산출물:

- `<mcVersion>.json`
- `<mcVersion>.jar`
- `installed.json`

다운로드 대상:

- client jar
- libraries
- asset index
- asset objects

동시성:

- library 다운로드 최대 8개 병렬
- asset 다운로드 최대 8개 병렬

asset skip 정책:

- 파일이 존재하고 크기가 맞으면 skip한다.

설치 metadata:

***** REDACTED FOR PUBLIC PORTFOLIO *****

```kotlin
data class InstalledVersionMeta(
    val id: String,
    val mainClass: String,
    val clientJar: String?,
    val libraries: List<String>,
    val assetIndexId: String
)
```

저장 위치:

```text
versions/<versionId>/installed.json
```

## Loader 설치

공통 인터페이스:

- 파일: `LoaderInstaller.kt`
- 파일: `InstallStatus.kt`

설치 상태:

- `AlreadyInstalled`
- `InstalledNow`
- `Failed`

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

profile URL 형태:

```text
/versions/loader/<mcVersion>/<loaderVersion>/profile/json
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

설치 흐름:

1. Vanilla installed metadata 읽기
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
4. `inheritsFrom`이 없으면 Vanilla Minecraft 버전을 넣음
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
8. Vanilla client jar를 classpath library로 포함
9. version JSON 저장
10. installed.json 저장

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla client jar는 libraries 목록에 포함한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

installer URL 형태:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

***** REDACTED FOR PUBLIC PORTFOLIO *****

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

설치 흐름:

***** REDACTED FOR PUBLIC PORTFOLIO *****
2. Vanilla 설치 보장
3. 최소 `launcher_profiles.json` 생성
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
8. Vanilla client jar를 libraries에 포함
9. installed.json 저장
10. installer jar 삭제

## Version 관리

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

version id 생성:

- Vanilla: `<mcVersion>`
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

현재 버전 정보 파일:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

저장 정보:

- `versionId`
- config fingerprint

fingerprint 포함 항목:

- index file names
- selected shaderpack
- resourcepacks
- options
- server address

사용 목적:

- 최초 설치 여부 판단
- 서버 권장 RAM을 최초 설치 때만 적용할지 판단
- mod option force policy의 `version` 판단
- 버전 변경 여부 판단

## options.txt 적용

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

주요 함수:

- `applyServerOptions(gameDir, cfg)`
- `applyModOptions(dirs, cfg)`

`applyServerOptions` 동작:

1. `options.txt` 업데이트
2. shader 설정 업데이트

`options.txt` 병합 정책:

- 기존 options.txt의 다른 값은 보존한다.
- `cfg.options`에 있는 key만 업데이트 또는 추가한다.
- `cfg.resourcepacks`가 있으면 기존 resourcePacks와 병합한다.
- 기존 resourcePacks가 없으면 `vanilla`를 기본으로 둔다.
- 서버 resourcepack은 `file/<name>` 형태로 정규화한다.
- 중복 resourcepack은 대소문자 무시 기준으로 제거한다.
- `cfg.shaderpack`이 있으면 `shaderPack`과 `enableShaders:true`를 적용한다.

shader 설정 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

Oculus 감지:

- `mods` 폴더에 `oculus*.jar`가 있으면 Oculus로 판단한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

파일 위치:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

서버 다운로드:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- 실패해도 무시한다.

예상 구조:

```json
{
  "mod_configs": [
    {
      "path": "config/example.json",
      "format": "json",
      "force": "once",
      "options": {
        "enabled": true,
        "nested.value": 10
      }
    }
  ]
}
```

지원 format:

- `json`
- `toml`
- `cfg`
- `properties`

지원 force:

- `always`: 매번 적용
- `once`: 최초 설치 때만 적용
- `version`: version id 또는 config fingerprint가 바뀌었을 때 적용

알 수 없는 force:

- `once`로 처리한다.

기존 파일 처리 정책:

- 기존 파일이 있으면 존재하는 key/section만 업데이트한다.
- 기존 파일에서 없는 중첩 구조는 만들지 않는다.
- 사용자가 직접 만든 설정 구조를 과하게 덮어쓰지 않기 위한 정책이다.

새 파일 처리 정책:

- 파일이 없으면 생성한다.
- 필요한 key/section 구조를 만든다.

JSON 처리:

- dot path로 중첩 값을 업데이트할 수 있다.
- 기존 파일에 중간 객체가 없으면 기존 파일에서는 skip한다.
- 새 파일에서는 중첩 객체를 생성한다.

TOML 처리:

- top-level key 업데이트를 지원한다.
- `[section]` key 업데이트를 지원한다.
- 기존 파일에서 없는 section/key는 skip한다.
- 새 파일에서는 section/key를 생성한다.

properties/cfg 처리:

- `key=value` 또는 `key:value` 형태를 찾는다.
- 기존 파일에서 key가 있으면 업데이트한다.
- 기존 파일에서 key가 없으면 skip한다.
- 새 파일에서는 `key=value`를 추가한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

주요 함수:

```kotlin
fun buildLaunchCommand(
    config: ServerCfg,
    dirs: MaiDirectories,
    auth: AuthResult
): List<String>
```

실행 명령 생성 흐름:

1. `Launcher.detectJava()`로 Java 경로를 찾는다.
2. installed metadata를 읽는다.
3. loader type에 따라 actual version id를 만든다.
4. version profile JSON을 읽는다.
5. loader가 있으면 `inheritsFrom` 체인을 따라 profile을 병합한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
7. classpath를 만든다.
8. mainClass를 결정한다.
9. game arguments를 만든다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
11. 최종 command list를 반환한다.

RAM 정책:

- 최초 설치 여부는 `current_version_info.json` 존재 여부로 판단한다.
- 최초 설치이고 서버 `ramMB`가 있고 로컬 RAM이 기본값이면 서버 RAM을 로컬 설정에 저장한다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- `-Xmx<ram>m`
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- `${classpath}`
- `${classpath_separator}`
- `${natives_directory}`
- `${library_directory}`
- `${version_name}`
- `${launcher_name}`
- `${launcher_version}`

classpath 구성:

- installed metadata의 `clientJar`
- installed metadata의 `libraries`
- merged profile의 library downloads artifact path
- artifact path가 없으면 Maven coordinate에서 path를 추론
- 중복 classpath는 linked set으로 제거

game argument 구성:

- version JSON `arguments.game`이 있으면 우선 사용한다.
- 없으면 fallback으로 직접 구성한다.

fallback game args:

- `--username`
- `--uuid`
- `--accessToken`
- `--version`
- `--gameDir`
- `--assetsDir`
- `--assetIndex`
- `--userType`
- `--versionType`

MSA 정책:

- MSA 로그인 시 `--demo`를 제거한다.
- UUID는 dashed UUID로 변환한다.
- userType은 MSA면 `msa`, 아니면 `mojang`이다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****
- `${quickPlayMultiplayer}` placeholder가 없으면 `--server <host> --port <port>`를 추가한다.
- placeholder가 있으면 `${quickPlayMultiplayer}`를 `<host>:<port>`로 치환한다.

game placeholder 치환:

- `${auth_player_name}`
- `${auth_uuid}`
- `${auth_access_token}`
- `${version_name}`
- `${game_directory}`
- `${assets_root}`
- `${assets_index_name}`
- `${user_type}`
- `${version_type}`
- `${auth_xuid}`
- `${REDACTED_PUBLIC_IDENTIFIER}`
- `${quickPlayMultiplayer}`

필터링하는 선택 placeholder:

- `--width ${resolution_width}`
- `--height ${resolution_height}`
- `--quickPlayPath ${quickPlayPath}`
- `--quickPlaySingleplayer ${quickPlaySingleplayer}`
- `--quickPlayRealms ${quickPlayRealms}`

version profile 병합:

- `inheritsFrom`을 재귀적으로 따라간다.
- 순환 참조를 감지한다.
- child 값이 parent보다 우선한다.
- library는 Maven `group:artifact` 기준으로 충돌을 병합한다.
- arguments는 parent + child 순서로 합친다.

현재 한계:

- version JSON의 `downloads`, `logging`, library `rules`, `natives` 등은 완전히 모델링되어 있지 않다.
- OS rule은 OS name 중심으로만 판단한다.

## Java와 프로세스 실행

***** REDACTED FOR PUBLIC PORTFOLIO *****

객체: `Launcher`

데이터 클래스:

- `JavaInfo`

Java 탐지 정책:

- 전용 runtime 경로를 우선한다.
- 시스템 Java fallback은 비활성화되어 있다.
- `ALLOW_SYSTEM_JAVA_FALLBACK = false`

예상 Java 경로:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

프로세스 실행 정책:

- `ProcessBuilder`로 Minecraft를 시작한다.
- working directory는 `gameDir`이다.
- stdout/stderr를 합친다.
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 프로세스 종료를 기다리지 않는다.
- Minecraft 실행 직후 런처는 종료한다.

게임 로그 파일:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

## 로그 정책

Log4j 설정 파일:

```text
src/main/resources/log4j2.xml
```

런처 로그 폴더:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

런처 로그 파일:

```text
***** REDACTED FOR PUBLIC PORTFOLIO *****
```

rolling 정책:

- 파일 크기 기준 10MB
- 최대 rollover 10개
- 압축 파일명: `launcher-%d{yyyy-MM-dd}-%i.log.gz`

로그 레벨:

- root: `info`
***** REDACTED FOR PUBLIC PORTFOLIO *****

민감 정보 정책:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 오류 팝업과 스플래시

오류 팝업 파일:

***** REDACTED FOR PUBLIC PORTFOLIO *****

역할:

- info dialog
- warning dialog
- error dialog

스플래시 파일:

***** REDACTED FOR PUBLIC PORTFOLIO *****

스플래시 정책:

- profile ui splashImage를 사용한다.
- 이미지 로드 실패 시 fallback text를 사용한다.
- 시작 시 fade in한다.
- 초기화 완료 후 fade out한다.
- 최소 표시 시간 1.5초를 보장한다.

## 향후 WPF 전환 시 유지해야 할 기능

WPF 전환 시 반드시 유지할 기능:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- `profile.yml` 또는 동등한 profile 설정
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 모드/리소스팩/셰이더팩 동기화
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla Minecraft 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- options.txt 병합
***** REDACTED FOR PUBLIC PORTFOLIO *****
- current version info 저장
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Minecraft 프로세스 로그 저장
- 런처 로그 저장
- 단일 실행 제한
- 원격 GUI 실패 시 내장 GUI fallback
- config 실패 시 치명적 오류 처리

WPF 전환 시 재설계할 부분:

- Swing `JFrame`/`JPanel`/`JComponent` 제거
- Swing custom renderer 제거
- Swing `JOptionPane` 제거
- Swing `GuiEngine`을 WPF Canvas 기반 엔진으로 대체
- JavaFX 실험 구현과 Swing 구현의 중복 정리
- 서버 GUI 문서 구조를 메인 화면 전용으로 정리
- 설정/초기화/파일 삭제 관련 UI를 서버 GUI에서 분리
- toast/popup/dialog 정책 재정의
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 서버 GUI 파일의 미래 형태

미래 서버 GUI 파일은 다음 원칙을 따른다.

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 메인 배경
- 서버 로고
- 런처 제목
- PLAY 버튼 위치/크기/이미지
- 로그인 버튼 위치/크기/이미지
- 계정 스킨 머리 위치/크기
- 로딩바 위치/크기
- 로딩 텍스트 위치/크기
- 장식 이미지
- 배너
- 공지 텍스트
- z-index/order
- opacity
- visible 기본값
- hover/pressed 이미지 또는 스타일

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 계정 토큰 저장 방식
- 로그인 내부 인증 흐름
- Java 설치 경로
- Minecraft 설치 경로
- 파일 삭제 범위
- 전체 초기화 범위
- 다운로드 검증 정책
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 임의 URL 실행
- 임의 파일 실행
- 임의 코드 실행
- 설정창 내부 구조

***** REDACTED FOR PUBLIC PORTFOLIO *****

- 메인 화면 accent color
- 기본 텍스트 색상
- 보조 텍스트 색상
- 버튼 radius
- 버튼 hover opacity
- 버튼 pressed scale
- panel background
- font family
- font size
- shadow 여부

***** REDACTED FOR PUBLIC PORTFOLIO *****

- PNG/JPG 이미지
- GIF 이미지
- 폰트 파일
- 런처 배경음
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 현재 구현과 문서 정책의 차이

현재 구현에는 서버 GUI가 `setting` 그룹을 통해 RAM 설정, 서버 설정 재로드, partial clean, full clean, logout을 호출할 수 있는 구조가 남아 있다.

이 구조는 기능적으로 동작하지만, 향후 정책상 서버 GUI 파일의 책임을 넘는다.

따라서 향후 정리 방향은 다음과 같다.

- 서버 GUI는 메인 화면 표시 요소에 집중한다.
- 위험 동작은 서버 GUI에서 직접 노출하지 않는다.
- 설정/정리/로그아웃 같은 기능은 런처 코드의 고정 UI 또는 고정 메뉴로 옮긴다.
- 원격 GUI action whitelist를 더 좁힌다.
- `requestPartialClean`, `requestFullClean`, `requestRamSettings`, `requestLogout` 같은 요청은 원격 GUI에서 호출하지 않도록 정책을 정한다.
- fallback 기본 GUI도 이 정책에 맞게 새로 정리한다.

## 구현 우선순위 제안

1차 우선순위:

- 현재 Kotlin 기능 흐름 문서화 유지
- WPF 프로젝트 뼈대 정리
- profile/config/local config 모델 이식
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****

2차 우선순위:

***** REDACTED FOR PUBLIC PORTFOLIO *****
- Vanilla Minecraft 설치 이식
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- options.txt 이식
***** REDACTED FOR PUBLIC PORTFOLIO *****
- launch args 이식

3차 우선순위:

- WPF 메인 화면 엔진 구현
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- 내장 GUI fallback 구현
- toast/popup/dialog 구현

4차 우선순위:

- 기존 Swing/JavaFX 중복 제거
- server GUI action whitelist 축소
- partial clean 실제 정책 재정의
***** REDACTED FOR PUBLIC PORTFOLIO *****

## 체크리스트

기능 유지 체크리스트:

- [ ] profile 설정 로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 로그 폴더 초기화
- [ ] 단일 실행 lock
- [ ] 스플래시 표시
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] mods/resourcepacks/shaderpacks 인덱스 로드
- [ ] 파일 다운로드
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] 디스크 공간 검사
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Vanilla 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] options.txt 적용
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] launch args 생성
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] Minecraft 프로세스 시작
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] current_version_info.json 저장
- [ ] partial clean 정책 정리
- [ ] full clean 구현

GUI 정책 체크리스트:

- [ ] 서버 GUI는 메인 화면 전용
- [ ] 설정창 구조는 서버 GUI에서 제외
- [ ] 위험 action은 서버 GUI에서 제외
- [ ] 기본 컴포넌트는 런처 코드에서 보장
- [ ] PLAY action은 코드에서 고정
- [ ] 로그인 action은 코드에서 고정
- [ ] close/minimize action은 코드에서 고정
- [ ] 알 수 없는 컴포넌트는 무시
- [ ] 알 수 없는 style은 fallback
- [ ] 리소스 실패 시 내장 리소스 fallback
- [ ] config 실패 시 치명 오류

보안 체크리스트:

***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- [ ] auth code 로그 금지
- [ ] 임의 코드 실행 금지
- [ ] 서버 JSON으로 파일 삭제 경로 제어 금지
- [ ] 서버 JSON으로 인증 흐름 제어 금지
- [ ] 서버 JSON으로 Java 실행 경로 제어 금지
- [ ] 서버 JSON으로 임의 프로세스 실행 금지

## 결론

현재 `src`는 기능 면에서는 Minecraft 커스텀 런처의 핵심 흐름을 대부분 갖고 있다.

가장 중요한 자산은 Swing UI 자체가 아니라 다음 기능 흐름이다.

- 서버 설정 로드
- 파일 목록 기반 동기화
***** REDACTED FOR PUBLIC PORTFOLIO *****
- Java/Minecraft/Loader 설치
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
***** REDACTED FOR PUBLIC PORTFOLIO *****
- options/mod config 적용
- fallback과 오류 처리 정책

향후 `.NET/WPF`로 전환할 때는 이 기능 흐름을 유지하되, GUI 문서는 메인 화면 표현 전용으로 정리해야 한다.

***** REDACTED FOR PUBLIC PORTFOLIO *****

설정, 계정, 삭제, 초기화, 인증, 설치, 실행 로직은 서버 GUI 문서가 아니라 런처 코드가 책임져야 한다.

