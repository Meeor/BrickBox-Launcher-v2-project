#!/usr/bin/env python3
import os
import json
import hashlib
import sys
import datetime
from urllib.parse import quote
from pathlib import Path
try:
    import curses
    CURSES_AVAILABLE = True
except ImportError:
    curses = None
    CURSES_AVAILABLE = False

# 서버 기본 경로
BASE_PATH = "/home/rion/WebSite/launcher"

class SimpleInteractiveInput:
    """단순한 인터랙티브 입력 클래스 (우분투 서버 최적화)"""
    
    def __init__(self):
        self.simple_mode = os.environ.get('SSH_CONNECTION') is not None
    
    def text_input(self, prompt, default=None):
        """기본 텍스트 입력"""
        if default:
            full_prompt = f"{prompt} [{default}]: "
        else:
            full_prompt = f"{prompt}: "
        
        value = input(full_prompt).strip()
        return value if value else default
    
    def numeric_input(self, prompt, default=None, min_val=None, max_val=None):
        """기본 숫자 검증"""
        value = self.text_input(prompt, default)
        if not value:
            return default
        
        try:
            num = int(value)
            if min_val is not None and num < min_val:
                print(f"{min_val} 이상의 값을 입력해주세요.")
                return self.numeric_input(prompt, default, min_val, max_val)
            if max_val is not None and num > max_val:
                print(f"{max_val} 이하의 값을 입력해주세요.")
                return self.numeric_input(prompt, default, min_val, max_val)
            return num
        except ValueError:
            print("숫자를 입력해주세요.")
            return self.numeric_input(prompt, default, min_val, max_val)
    
    def selection_input(self, prompt, options, default_index=0):
        """단일 선택 입력"""
        print(f"\n{prompt}")
        for i, option in enumerate(options, 1):
            print(f"{i}. {option}")
        print(f"0. 취소")
        
        while True:
            choice = input(f"선택 (기본: {default_index + 1}): ").strip()
            
            if not choice:
                return default_index
            elif choice.lower() in ('q', 'quit', '0'):
                return None
            elif choice.isdigit():
                idx = int(choice) - 1
                if 0 <= idx < len(options):
                    return idx
                else:
                    print("잘못된 선택입니다.")
    
    def confirmation_input(self, prompt, default=False):
        """예/아니요 확인"""
        default_text = "Y/n" if default else "y/N"
        choice = input(f"{prompt} ({default_text}): ").strip().lower()
        
        if not choice:
            return default
        elif choice in ('y', 'yes', '예'):
            return True
        elif choice in ('n', 'no', '아니오'):
            return False
        else:
            return default

# 전역 인스턴스
interactive = SimpleInteractiveInput()

def quote_url_path(path):
    return quote(path.replace("\\", "/"), safe="/")

class InteractiveMenu:
    """curses 기반 인터랙티브 메뉴 클래스"""
    def __init__(self, title, options, multi_select=False, allow_numbers=True, initial_selected=None):
        self.title = title
        self.options = options
        self.multi_select = multi_select
        self.allow_numbers = allow_numbers
        self.selected_indices = list(initial_selected) if initial_selected else []
        self.current_index = 0
        self.stdscr = None
        self.simple_mode = os.environ.get('SSH_CONNECTION') is not None  # SSH 최적화

    def run(self):
        """메뉴 실행"""
        if not CURSES_AVAILABLE or curses is None:
            raise Exception("curses 모듈을 사용할 수 없습니다.")
        result = None
        try:
            # curses 초기화
            self.stdscr = curses.initscr()
            curses.noecho()
            curses.cbreak()
            self.stdscr.keypad(True)

            # SSH 최적화: 커서 효과 최소화
            if self.simple_mode:
                try:
                    curses.curs_set(0)  # 커서 숨김
                except Exception:
                    pass

            # 색상 지원 확인
            if curses.has_colors():
                curses.start_color()
                try:
                    curses.use_default_colors()
                except Exception:
                    pass
                curses.init_pair(1, curses.COLOR_BLACK, curses.COLOR_CYAN)   # 선택 강조
                curses.init_pair(2, curses.COLOR_WHITE, curses.COLOR_BLACK)  # 기본
                self.use_colors = True
            else:
                self.use_colors = False

            # 메인 루프
            result = self._main_loop()
            return result

        except Exception as e:
            raise e
        finally:
            self._cleanup()

    def _main_loop(self):
        """메인 입력 루프"""
        while True:
            self._draw_screen()

            # 키 입력 대기
            if self.stdscr:
                key = self.stdscr.getch()
            else:
                return None

            # ESC 키 처리
            if key == 27:
                if curses:
                    curses.flushinp()  # ESC 시퀀스 처리

            result = self._handle_key(key)
            if result is not None:
                return result

    def _handle_key(self, key):
        """키 입력 처리"""
        if curses is None:
            return None

        options_count = len(self.options)

        # 커서 이동
        if key == curses.KEY_UP:
            self.current_index = (self.current_index - 1) % options_count
        elif key == curses.KEY_DOWN:
            self.current_index = (self.current_index + 1) % options_count

        # 숫자 키 빠른 이동
        elif self.allow_numbers and ord('1') <= key <= ord('9'):
            digit = key - ord('1')
            if digit < options_count:
                self.current_index = digit
        elif self.allow_numbers and key == ord('0'):
            if options_count >= 10:
                self.current_index = 9
            elif options_count == 1:
                self.current_index = 0

        # 선택 관련
        elif key == ord(' '):  # 스페이스바
            if self.multi_select:
                self._toggle_selection()
        elif key in (ord('\n'), ord('\r')):  # Enter
            return self._finalize_selection()

        # 종료 관련
        elif key in (ord('q'), ord('Q')):
            return None

        return None

    def _toggle_selection(self):
        """다중 선택 토글"""
        if self.current_index in self.selected_indices:
            self.selected_indices.remove(self.current_index)
        else:
            self.selected_indices.append(self.current_index)

    def _finalize_selection(self):
        """선택 확정"""
        if self.multi_select:
            return sorted(self.selected_indices)
        else:
            return int(self.current_index)

    def _draw_screen(self):
        """화면 그리기"""
        if not self.stdscr:
            return

        self.stdscr.clear()

        try:
            height, width = self.stdscr.getmaxyx()
        except Exception:
            height, width = 24, 80  # 기본값

        # 제목 (여러 줄 지원)
        title_lines = self.title.splitlines() if self.title else [""]
        for i, line in enumerate(title_lines):
            title_x = max(0, (width - len(line)) // 2)
            try:
                self.stdscr.addstr(i, title_x, line)
            except Exception:
                pass

        # 구분선
        header_height = len(title_lines)
        separator = '─' * width
        try:
            self.stdscr.addstr(header_height, 0, separator[:width])
        except Exception:
            pass

        # 옵션 목록
        options_start_y = header_height + 2
        options_x = 2

        for i, option in enumerate(self.options):
            y_pos = options_start_y + i

            # 화면 벗어나면 그리지 않음
            if y_pos >= height - 1:
                break

            if i == self.current_index:
                # 현재 선택
                if self.use_colors:
                    self.stdscr.attron(curses.color_pair(1))
                else:
                    self.stdscr.attron(curses.A_REVERSE)

                self.stdscr.addstr(y_pos, options_x, "→ ")
                if self.multi_select and i in self.selected_indices:
                    self.stdscr.addstr(y_pos, options_x + 2, f"☑ {option}")
                else:
                    self.stdscr.addstr(y_pos, options_x + 2, f"☐ {option}")

                if self.use_colors:
                    self.stdscr.attroff(curses.color_pair(1))
                else:
                    self.stdscr.attroff(curses.A_REVERSE)
            else:
                # 기본
                if self.multi_select and i in self.selected_indices:
                    self.stdscr.addstr(y_pos, options_x, f"☑ {option}")
                else:
                    self.stdscr.addstr(y_pos, options_x, f"☐ {option}")

        # 정보 막대 (화면 하단)
        if height >= 6:
            info_y = height - 2
            if self.multi_select:
                info_text = "Space:토글 ↑↓:이동 1-9:빠른이동 Enter:확정 q:나가기"
            else:
                info_text = "↑↓:이동 1-9:빠른이동 Enter:확정 q:나가기"
            self.stdscr.addstr(info_y, 0, info_text[:width])

            # 현재 상태 정보 (화면 하단)
            status_y = height - 1
            if self.multi_select:
                if self.selected_indices:
                    selected_text = ", ".join([self.options[i] for i in self.selected_indices])
                    status_text = f"선택됨: {selected_text}"
                else:
                    status_text = "선택된 항목 없음"
            else:
                status_text = f"현재: {self.options[self.current_index]}"

            self.stdscr.addstr(status_y, 0, status_text[:width])

        # 화면 갱신
        self.stdscr.refresh()

    def _cleanup(self):
        """리소스 정리"""
        if self.stdscr and curses:
            try:
                curses.endwin()
            except Exception:
                pass
            self.stdscr = None

def safe_interactive_menu(title, options, multi_select=False, allow_numbers=True, initial_selected=None):
    """안전한 인터랙티브 메뉴 실행 (fallback 포함)"""
    try:
        menu = InteractiveMenu(title, options, multi_select, allow_numbers, initial_selected)
        result = menu.run()
        return result
    except Exception as e:
        print(f"인터랙티브 메뉴 초기화 실패: {e}")
        print("기존 방식으로 동작합니다...")
        
        # 기존 text 방식 fallback
        if multi_select:
            return _fallback_multi_select(title, options)
        else:
            return _fallback_single_select(title, options)

def _fallback_single_select(title, options):
    """단일 선택 fallback (기존 방식)"""
    print(f"\n{title}")
    for i, option in enumerate(options, 1):
        print(f"{i}. {option}")
    print("0. 나가기")
    
    while True:
        try:
            choice = input("선택: ").strip()
        except EOFError:
            print("\n프로그램을 종료합니다.")
            return None
        except KeyboardInterrupt:
            print("\n취소되었습니다.")
            return None
            
        if not choice:
            continue
        elif choice.lower() in ('q', 'quit', '0'):
            return None
        elif choice.isdigit():
            idx = int(choice) - 1
            if 0 <= idx < len(options):
                return idx
        print("잘못된 선택입니다.")

def _fallback_multi_select(title, options):
    """다중 선택 fallback (기존 방식)"""
    print(f"\n{title}")
    for i, option in enumerate(options, 1):
        print(f"{i}. {option}")
    print("선택 (번호, 쉼표로 여러개, Enter=유지, q=나가기):")
    
    try:
        choice = input("> ").strip()
    except EOFError:
        print("\n프로그램을 종료합니다.")
        return None
    except KeyboardInterrupt:
        print("\n취소되었습니다.")
        return None
    
    if choice.lower() in ('q', 'quit'):
        return None
    
    if choice:
        indices = []
        for part in choice.split(','):
            part = part.strip()
            if part.isdigit():
                idx = int(part) - 1
                if 0 <= idx < len(options):
                    indices.append(idx)
        return indices
    else:
        return []

def clear_screen():
    """터미널 화면 지우기"""
    try:
        os.system("clear")
    except Exception:
        pass

def pause_for_continue(message="Enter를 누르면 계속합니다...", clear_after=True):
    """Windows pause 스타일 대기"""
    try:
        input(message)
    except (EOFError, KeyboardInterrupt):
        pass
    if clear_after:
        clear_screen()

def _truncate_text(text, max_len=120):
    if len(text) <= max_len:
        return text
    return text[: max_len - 3] + "..."

def summarize_options_map(options_map, max_len=120):
    if not options_map:
        return "없음"
    parts = [f"{k}={v}" for k, v in options_map.items()]
    summary = ", ".join(parts)
    return _truncate_text(summary, max_len=max_len)

def summarize_mods_entries(entries, max_len=120):
    if not entries:
        return "없음"
    parts = [entry.get("path", "?") for entry in entries]
    summary = ", ".join(parts)
    return _truncate_text(summary, max_len=max_len)

def calculate_sha256(file_path):
    """파일의 SHA256 해시 계산"""
    try:
        with open(file_path, 'rb') as f:
            return hashlib.sha256(f.read()).hexdigest()
    except Exception as e:
        print(f"오류: {file_path} 파일 해시 계산 실패 - {e}")
        return None

def update_mods_json():
    """mods.json 파일 생성/업데이트"""
    mods_dir = os.path.join(BASE_PATH, "files", "mods")
    output_file = os.path.join(BASE_PATH, "files", "mods.json")
    
    if not os.path.exists(mods_dir):
        print(f"오류: {mods_dir} 디렉토리가 존재하지 않습니다.")
        return False
    
    mods_list = []
    
    for filename in os.listdir(mods_dir):
        file_path = os.path.join(mods_dir, filename)
        if os.path.isfile(file_path):
            sha256 = calculate_sha256(file_path)
            if sha256:
                mods_list.append({
                    "path": f"mods/{filename}",
                    "sha256": sha256,
                    "size": os.path.getsize(file_path)
                })
    
    mods_list.sort(key=lambda x: x['path'])
    
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(mods_list, f, indent=2, ensure_ascii=False)
        print(f"✅ mods.json이 업데이트되었습니다 ({len(mods_list)}개 파일)")
        
        # 결과 출력 추가
        print("\n[mods.json 생성 결과]:")
        file_list = [item['path'] for item in mods_list]
        print(f"  파일: {', '.join(file_list)}")
        print(f"총 {len(mods_list)}개 모드 파일이 처리되었습니다.")
        
        return True
    except Exception as e:
        print(f"오류: mods.json 저장 실패 - {e}")
        return False

def is_vanilla_resourcepack(filename):
    stem = os.path.splitext(filename)[0].lower()
    return stem == "vanilla"

def update_resourcepacks_json():
    """resourcepacks.json 파일 생성/업데이트"""
    resourcepacks_dir = os.path.join(BASE_PATH, "files", "resourcepacks")
    output_file = os.path.join(BASE_PATH, "files", "resourcepacks.json")
    
    if not os.path.exists(resourcepacks_dir):
        print(f"오류: {resourcepacks_dir} 디렉토리가 존재하지 않습니다.")
        return False
    
    resourcepacks_list = []
    
    for filename in os.listdir(resourcepacks_dir):
        if is_vanilla_resourcepack(filename):
            continue
        file_path = os.path.join(resourcepacks_dir, filename)
        if os.path.isfile(file_path):
            sha256 = calculate_sha256(file_path)
            if sha256:
                resourcepacks_list.append({
                    "path": f"resourcepacks/{filename}",
                    "sha256": sha256,
                    "size": os.path.getsize(file_path)
                })
    
    resourcepacks_list.sort(key=lambda x: x['path'])
    
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(resourcepacks_list, f, indent=2, ensure_ascii=False)
        print(f"✅ resourcepacks.json이 업데이트되었습니다 ({len(resourcepacks_list)}개 파일)")
        
        # 결과 출력 추가
        print("\n[resourcepacks.json 생성 결과]:")
        file_list = [item['path'] for item in resourcepacks_list]
        print(f"  파일: {', '.join(file_list)}")
        print(f"총 {len(resourcepacks_list)}개 리소스팩 파일이 처리되었습니다.")
        
        return True
    except Exception as e:
        print(f"오류: resourcepacks.json 저장 실패 - {e}")
        return False

def update_shaderpacks_json():
    """shaderpacks.json 파일 생성/업데이트"""
    shaderpacks_dir = os.path.join(BASE_PATH, "files", "shaderpacks")
    output_file = os.path.join(BASE_PATH, "files", "shaderpacks.json")
    
    if not os.path.exists(shaderpacks_dir):
        print(f"오류: {shaderpacks_dir} 디렉토리가 존재하지 않습니다.")
        return False
    
    shaderpacks_list = []
    
    for filename in os.listdir(shaderpacks_dir):
        file_path = os.path.join(shaderpacks_dir, filename)
        if os.path.isfile(file_path):
            sha256 = calculate_sha256(file_path)
            if sha256:
                shaderpacks_list.append({
                    "path": f"shaderpacks/{filename}",
                    "sha256": sha256,
                    "size": os.path.getsize(file_path)
                })
    
    shaderpacks_list.sort(key=lambda x: x['path'])
    
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(shaderpacks_list, f, indent=2, ensure_ascii=False)
        print(f"✅ shaderpacks.json이 업데이트되었습니다 ({len(shaderpacks_list)}개 파일)")
        
        # 결과 출력 추가
        print("\n[shaderpacks.json 생성 결과]:")
        file_list = [item['path'] for item in shaderpacks_list]
        print(f"  파일: {', '.join(file_list)}")
        print(f"총 {len(shaderpacks_list)}개 쉐이더팩 파일이 처리되었습니다.")
        
        return True
    except Exception as e:
        print(f"오류: shaderpacks.json 저장 실패 - {e}")
        return False

def update_gui_resource_json():
    """gui-resource.json 파일 생성/업데이트"""
    gui_resource_dir = os.path.join(BASE_PATH, "gui-resource")
    output_file = os.path.join(BASE_PATH, "gui-resource.json")
    
    if not os.path.exists(gui_resource_dir):
        print(f"오류: {gui_resource_dir} 디렉토리가 존재하지 않습니다.")
        return False
    
    gui_data = {
        "images": {},
        "fonts": {}
    }
    
    for filename in os.listdir(gui_resource_dir):
        file_path = os.path.join(gui_resource_dir, filename)
        if os.path.isfile(file_path):
            sha256 = calculate_sha256(file_path)
            if sha256:
                name_without_ext = os.path.splitext(filename)[0]
                url = f"https://example.invalid/launcher/gui-resource/{quote_url_path(filename)}"
                
                # 파일 확장자에 따라 images 또는 fonts에 추가
                ext = os.path.splitext(filename)[1].lower()
                if ext in ['.png', '.jpg', '.jpeg', '.gif', '.bmp']:
                    gui_data["images"][name_without_ext] = {
                        "url": url,
                        "sha256": sha256
                    }
                elif ext in ['.ttf', '.otf', '.woff', '.woff2']:
                    gui_data["fonts"][name_without_ext] = {
                        "url": url,
                        "sha256": sha256
                    }
    
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(gui_data, f, indent=2, ensure_ascii=False, sort_keys=True)
        total_files = len(gui_data["images"]) + len(gui_data["fonts"])
        print(f"✅ gui-resource.json이 업데이트되었습니다 (이미지 {len(gui_data['images'])}개, 폰트 {len(gui_data['fonts'])}개)")
        
        # 결과 출력 추가
        print("\n[gui-resource.json 생성 결과]:")
        
        image_files = [f"{name}: {data['url']}" for name, data in gui_data["images"].items()]
        font_files = [f"{name}: {data['url']}" for name, data in gui_data["fonts"].items()]
        
        if gui_data["images"]:
            print("  [이미지]:")
            print(f"    {', '.join(image_files)}")
        
        if gui_data["fonts"]:
            print("  [폰트]:")
            print(f"    {', '.join(font_files)}")
        
        print(f"총 {total_files}개 GUI 리소스 파일이 처리되었습니다.")
        
        return True
    except Exception as e:
        print(f"오류: gui-resource.json 저장 실패 - {e}")
        return False

def get_shaderpack_list():
    """사용 가능한 쉐이더팩 목록 반환"""
    shaderpacks_dir = os.path.join(BASE_PATH, "files", "shaderpacks")
    if not os.path.exists(shaderpacks_dir):
        return []
    
    shaderpacks = []
    for filename in os.listdir(shaderpacks_dir):
        file_path = os.path.join(shaderpacks_dir, filename)
        if os.path.isfile(file_path):
            shaderpacks.append(filename)
    
    return sorted(shaderpacks)

def get_resourcepack_list():
    """사용 가능한 리소스팩 목록 반환"""
    resourcepacks_dir = os.path.join(BASE_PATH, "files", "resourcepacks")
    if not os.path.exists(resourcepacks_dir):
        return []
    
    resourcepacks = []
    for filename in os.listdir(resourcepacks_dir):
        if is_vanilla_resourcepack(filename):
            continue
        file_path = os.path.join(resourcepacks_dir, filename)
        if os.path.isfile(file_path):
            resourcepacks.append(filename)
    
    return sorted(resourcepacks)

def read_current_config():
    """현재 config.json 읽기"""
    config_path = os.path.join(BASE_PATH, "config.json")
    
    if os.path.exists(config_path):
        try:
            with open(config_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"오류: config.json 읽기 실패 - {e}")
    
    # 기본값 반환
    return {
        "enable": True,
        "updatedAt": "",
        "version": "1.20.1",
        "loader": {
            "type": "fabric",
            "version": "0.16.9"
        },
        "filesBaseUrl": "https://example.com/files/",
        "modsFile": "mods.json",
        "resourcepacksFile": "resourcepacks.json",
        "shaderpacksFile": "shaderpacks.json",
        "shaderpack": "",
        "resourcepacks": [],
        "options": {},
        "server": None,
        "ramMB": None,
        "jvmArgs": [
            "-XX:+UseG1GC",
            "-Xms1024m",
            "-Xmx4096m"
        ],
        "requiredJavaVersion": "17"
    }

def save_config(config):
    """config.json 저장 (updatedAt 자동 업데이트)"""
    config['updatedAt'] = datetime.datetime.now().isoformat() + 'Z'
    
    config_path = os.path.join(BASE_PATH, "config.json")
    
    try:
        with open(config_path, 'w', encoding='utf-8') as f:
            json.dump(config, f, indent=2, ensure_ascii=False)
        print(f"config.json이 저장되었습니다 (업데이트 시간: {config['updatedAt']})")
        return True
    except Exception as e:
        print(f"오류: config.json 저장 실패 - {e}")
        return False

def validate_port(port_str):
    """포트 번호 검증"""
    if not port_str:
        return 25565  # 기본값
    try:
        port = int(port_str)
        if 1 <= port <= 65535:
            return port
        else:
            print("포트는 1-65535 사이여야 합니다. 기본값 25565를 사용합니다.")
            return 25565
    except ValueError:
        print("잘못된 포트 형식입니다. 기본값 25565를 사용합니다.")
        return 25565

def update_version(config):
    """마인크래프트 버전 업데이트"""
    new_version = interactive.text_input("마인크래프트 버전", config['version'])
    if new_version and new_version != config['version']:
        config['version'] = new_version
        save_config(config)

def update_loader_settings(config):
    """모드로더 설정 업데이트"""
    options = ["forge", "fabric"]
    current_loader = config['loader']['type']
    default_index = 0 if current_loader == "forge" else 1
    
    choice = interactive.selection_input("모드로더 선택", options, default_index)
    
    if choice is not None and choice != default_index:
        config['loader']['type'] = options[choice]
        save_config(config)

def update_loader_version(config):
    """모드로더 버전 업데이트"""
    new_version = interactive.text_input("모드로더 버전", config['loader']['version'])
    if new_version and new_version != config['loader']['version']:
        config['loader']['version'] = new_version
        save_config(config)

def select_shaderpack(config):
    """쉐이더팩 선택 (단일 선택)"""
    shaderpacks = get_shaderpack_list()
    if not shaderpacks:
        print("사용 가능한 쉐이더팩이 없습니다.")
        return
    
    # 옵션 리스트 구성 (비활성화 포함)
    current = config.get('shaderpack', '')
    options = shaderpacks + ["[비활성화]"]
    
    # 현재 인덱스 계산
    current_index = len(shaderpacks)  # 비활성화를 기본값으로
    for i, pack in enumerate(shaderpacks):
        if pack == current:
            current_index = i
            break
    
    # 현재 인덱스 설정
    result = safe_interactive_menu("=== 쉐이더팩 선택 ===", options, multi_select=False)
    
    if result is None:  # ESC 또는 q로 취소
        return
    
    if isinstance(result, int) and result == len(shaderpacks):  # 비활성화 선택
        config['shaderpack'] = None
        save_config(config)
        print("쉐이더팩이 비활성화되었습니다 (null).")
    elif isinstance(result, int):  # 쉐이더팩 선택
        selected_pack = shaderpacks[result]
        config['shaderpack'] = selected_pack
        save_config(config)
        print(f"쉐이더팩이 '{selected_pack}'으로 설정되었습니다.")

def select_resourcepacks(config):
    """리소스팩 선택 (다중 선택)"""
    available = get_resourcepack_list()
    if not available:
        print("사용 가능한 리소스팩이 없습니다.")
        return
    
    current = config.get('resourcepacks', [])
    
    # 현재 선택된 리소스팩 추출
    current_selected = []
    for pack in current:
        if pack.startswith('file/'):
            filename = pack.replace('file/', '')
            if filename in available:
                current_selected.append(filename)
    
    # 옵션 리스트 구성
    options = available
    
    # 현재 선택된 인덱스 계산
    selected_indices = []
    for i, pack in enumerate(available):
        if pack in current_selected:
            selected_indices.append(i)
    
    # 다중 선택 메뉴
    result = safe_interactive_menu(
        "=== 리소스팩 선택 ===",
        options,
        multi_select=True,
        initial_selected=selected_indices
    )
    
    if result is None:  # ESC 또는 q
        return
    
    # 결과 처리
    final_packs = []
    if isinstance(result, list):
        for idx in result:
            if isinstance(idx, int) and 0 <= idx < len(available):
                pack_name = available[idx]
                final_packs.append(f"file/{pack_name}")
    
    config['resourcepacks'] = final_packs
    save_config(config)
    
    added_count = len(final_packs)
    if added_count > 0:
        print(f"{added_count}개 리소스팩이 설정되었습니다.")
    else:
        print("리소스팩이 설정되지 않았습니다.")

def activate_and_configure_server(config):
    """비활성화 상태에서 서버 활성화 및 설정"""
    print("\n서버를 활성화하고 설정합니다.")
    
    host = interactive.text_input("서버 주소", "play.example.com")
    port = interactive.numeric_input("포트", 25565, 1, 65535)
    
    config['server'] = {
        "host": host,
        "port": port
    }
    
    save_config(config)
    print(f"서버가 활성화되었습니다: {host}:{port}")

def configure_server_address(config):
    """활성화 상태에서 서버 주소 변경"""
    print(f"\n현재 서버: {config['server']['host']}:{config['server']['port']}")
    
    host = interactive.text_input("서버 주소", config['server']['host'])
    port = interactive.numeric_input("포트", config['server']['port'], 1, 65535)
    
    config['server']['host'] = host
    config['server']['port'] = port
    
    save_config(config)
    print(f"서버 주소가 변경되었습니다: {host}:{port}")

def deactivate_server(config):
    """서버 비활성화"""
    if interactive.confirmation_input("서버자동접속을 비활성화하시겠습니까?", False):
        config['server'] = None
        save_config(config)
        print("서버자동접속이 비활성화되었습니다.")
    else:
        print("취소되었습니다.")

def manage_server_settings(config):
    """서버 설정 관리"""
    if config.get('server') is None:
        server_display = "비활성화"
    else:
        server_display = f"{config['server']['host']}:{config['server']['port']}"
    print("\n=== 서버 설정 ===")
    
    if config.get('server') is None:
        options = [
            "서버주소 변경 (자동 활성화)",
            "이전 메뉴로"
        ]
        title = f"서버 설정\n서버: {server_display}"
        choice = safe_interactive_menu(title, options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            return
        elif choice == 0:
            activate_and_configure_server(config)
        elif choice == 1:  # 이전 메뉴로
            return
    else:
        options = [
            "서버주소 변경",
            "서버자동접속 비활성화",
            "이전 메뉴로"
        ]
        title = f"서버 설정\n서버: {server_display}"
        choice = safe_interactive_menu(title, options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            return
        elif choice == 0:
            configure_server_address(config)
        elif choice == 1:
            deactivate_server(config)
        elif choice == 2:  # 이전 메뉴로
            return

def update_ram_settings(config):
    """RAM 설정 업데이트"""
    current_ram = config.get('ramMB')
    current_display = f"{current_ram}" if current_ram is not None else "null"
    
    print(f"RAM 크기 (MB) [{current_display}]")
    print("(Enter=유지, 'null'=null)")
    
    ram_input = interactive.text_input("RAM 크기 (MB)")
    
    if ram_input and ram_input.lower() == 'null':
        config['ramMB'] = None
        save_config(config)
        print("RAM 크기가 null로 설정되었습니다.")
    elif ram_input and ram_input.isdigit():
        ram_mb = int(ram_input)
        config['ramMB'] = ram_mb
        save_config(config)
        print(f"RAM 크기가 {ram_mb}MB로 설정되었습니다.")
    elif ram_input == "":
        print("RAM 설정이 유지됩니다.")
    else:
        print("잘못된 입력입니다. 숫자나 'null'을 입력하세요.")

def update_java_version(config):
    """자바 버전 업데이트"""
    java_version = interactive.text_input("요구 자바 버전", config['requiredJavaVersion'])
    if java_version and java_version != config['requiredJavaVersion']:
        config['requiredJavaVersion'] = java_version
        save_config(config)

def toggle_launcher_enable(config):
    """런처 활성화 토글"""
    current_status = config.get('enable', True)
    new_status = not current_status
    config['enable'] = new_status
    save_config(config)
    print(f"런처 활성화: {'켜짐' if new_status else '꺼짐'}")

def add_option(config):
    """옵션 추가"""
    key = interactive.text_input("새 옵션 키")
    if not key:
        print("옵션 키를 입력해주세요.")
        return
    
    value = interactive.text_input(f"{key} 값")
    if not value:
        print("옵션 값을 입력해주세요.")
        return
    
    if 'options' not in config:
        config['options'] = {}
    
    config['options'][key] = value
    save_config(config)
    print(f"'{key}': '{value}' 옵션이 추가되었습니다.")

def remove_option(config):
    """옵션 제거"""
    options = config.get('options', {})
    if not options:
        print("제거할 옵션이 없습니다.")
        return
    
    print("\n현재 옵션:")
    option_list = list(options.items())
    for i, (key, value) in enumerate(option_list, 1):
        print(f"{i}. {key}: {value}")
    
    choice = interactive.numeric_input("제거할 옵션 번호", 1, 1, len(option_list))
    
    keys = list(options.keys())
    if choice is not None and 0 <= choice - 1 < len(keys):
        removed_key = keys[choice - 1]
        if interactive.confirmation_input(f"'{removed_key}' 옵션을 제거하시겠습니까?", True):
            del options[removed_key]
            save_config(config)
            print(f"'{removed_key}' 옵션이 제거되었습니다.")
        else:
            print("취소되었습니다.")

def modify_option(config):
    """옵션 수정"""
    options = config.get('options', {})
    if not options:
        print("수정할 옵션이 없습니다.")
        return
    
    print("\n현재 옵션:")
    option_list = list(options.items())
    for i, (key, value) in enumerate(option_list, 1):
        print(f"{i}. {key}: {value}")
    
    choice = interactive.numeric_input("수정할 옵션 번호", 1, 1, len(option_list))
    
    keys = list(options.keys())
    if choice is not None and 0 <= choice - 1 < len(keys):
        key = keys[choice - 1]
        new_value = interactive.text_input("새 값", options[key])
        options[key] = new_value
        save_config(config)
        print(f"'{key}' 옵션이 '{new_value}'로 수정되었습니다.")

def manage_options_section(config):
    """옵션 관리"""
    options = [
        "옵션 추가",
        "옵션 제거",
        "옵션 수정",
        "이전 메뉴로"
    ]
    
    while True:
        options_summary = summarize_options_map(config.get('options', {}))
        title = f"옵션 관리\n옵션: {options_summary}"
        choice = safe_interactive_menu(title, options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            continue
        elif choice == 0:
            add_option(config)
        elif choice == 1:
            remove_option(config)
        elif choice == 2:
            modify_option(config)
        elif choice == 3:  # 이전 메뉴로
            break

def update_config_interactive():
    """config.json 대화형 관리"""
    config = read_current_config()
    
    while True:
        clear_screen()
        print(f"\n=== config.json 설정 관리 ===")
        print(f"마지막 업데이트: {config.get('updatedAt', '없음')}")
        print(f"활성화 상태: {'켜짐' if config.get('enable', True) else '꺼짐'}")
        print(f"현재 버전: {config['version']}")
        print(f"모드로더: {config['loader']['type']} {config['loader']['version']}")
        
        if config.get('server') is None:
            server_display = "비활성화"
            print("서버: 비활성화 (null)")
        else:
            server_display = f"{config['server']['host']}:{config['server']['port']}"
            print(f"서버: {server_display}")
        
        ram_display = f"{config.get('ramMB')}MB" if config.get('ramMB') is not None else "null"
        print(f"RAM: {ram_display}")
        
        # 쉐이더팩 상태 표시
        shaderpack = config.get('shaderpack')
        if shaderpack:
            shader_display = shaderpack
            print(f"쉐이더팩: {shaderpack}")
        else:
            shader_display = "off"
            print("쉐이더팩: 비활성화 (null)")
        
        # 리소스팩 상태 표시
        resourcepacks = config.get('resourcepacks', [])
        if len(resourcepacks) >= 1:
            resource_display = f"{len(resourcepacks)}개"
            print(f"리소스팩: {len(resourcepacks)}개 ({', '.join(resourcepacks)})")
        else:
            resource_display = "없음"
            print("리소스팩: 없음 ([])")
        
        print(f"요구 자바: {config['requiredJavaVersion']}")
        
        options = [
            "마인크래프트 버전",
            "모드로더 설정",
            "모드로더 버전",
            "쉐이더팩 선택",
            "리소스팩 선택",
            "서버 설정",
            "RAM 설정",
            "자바 버전",
            "옵션 관리",
            "런처 활성화 토글",
            "모드 옵션 관리",
            "이전 메뉴로"
        ]
        
        status_line = (
            "config.json 상태"\
            f"\n런처: {'켜짐' if config.get('enable', True) else '꺼짐'} | MC: {config['version']} | "
            f"로더: {config['loader']['type']} {config['loader']['version']}"\
            f"\n서버: {server_display} | 리소스팩: {resource_display}"\
            f"\n쉐이더팩: {shader_display}"
        )
        choice = safe_interactive_menu(status_line, options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            continue
        elif isinstance(choice, int):
            if choice == 0:
                update_version(config)
                pause_for_continue()
            elif choice == 1:
                update_loader_settings(config)
                pause_for_continue()
            elif choice == 2:
                update_loader_version(config)
                pause_for_continue()
            elif choice == 3:
                select_shaderpack(config)
                pause_for_continue()
            elif choice == 4:
                select_resourcepacks(config)
                pause_for_continue()
            elif choice == 5:
                manage_server_settings(config)
                pause_for_continue()
            elif choice == 6:
                update_ram_settings(config)
                pause_for_continue()
            elif choice == 7:
                update_java_version(config)
                pause_for_continue()
            elif choice == 8:
                manage_options_section(config)
                pause_for_continue()
            elif choice == 9:
                toggle_launcher_enable(config)
                pause_for_continue()
            elif choice == 10:
                manage_mods_options(config)
                pause_for_continue()
            elif choice == 11:  # 이전 메뉴로
                break

def normalize_mods_options(mods_options):
    """mods_options 구조 표준화 (mod_configs 기준)"""
    if mods_options is None:
        return None

    if "mod_configs" in mods_options:
        if not isinstance(mods_options["mod_configs"], list):
            mods_options["mod_configs"] = []
    elif "entries" in mods_options:
        mods_options["mod_configs"] = mods_options.get("entries", [])
    else:
        mods_options["mod_configs"] = []

    return mods_options


def get_mod_configs(mods_options):
    """mod_configs 목록 안전하게 반환"""
    mods_options = normalize_mods_options(mods_options)
    if mods_options is None:
        return []
    return mods_options.get("mod_configs", [])


def read_mods_options():
    """mods_options.json 파일 읽기"""
    mods_options_path = os.path.join(BASE_PATH, "mods_options.json")
    legacy_path = os.path.join(BASE_PATH, "mods_option.json")
    
    if not os.path.exists(mods_options_path):
        if os.path.exists(legacy_path):
            mods_options_path = legacy_path
        else:
            print("오류: mods_options.json 파일이 존재하지 않습니다.")
            print("파일을 먼저 생성해주세요.")
            return None
    
    try:
        with open(mods_options_path, 'r', encoding='utf-8') as f:
            return normalize_mods_options(json.load(f))
    except Exception as e:
        print(f"오류: mods_options.json 읽기 실패 - {e}")
        return None

def save_mods_options(mods_options):
    """mods_options.json 파일 저장"""
    mods_options_path = os.path.join(BASE_PATH, "mods_options.json")
    
    mods_options = normalize_mods_options(mods_options)
    if mods_options is None:
        return False

    if "entries" in mods_options:
        del mods_options["entries"]
    
    try:
        with open(mods_options_path, 'w', encoding='utf-8') as f:
            json.dump(mods_options, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"오류: mods_options.json 저장 실패 - {e}")
        return False

def detect_format_from_path(file_path):
    """파일 경로에서 확장자를 기반으로 format 자동 감지"""
    ext = os.path.splitext(file_path)[1].lower()
    
    format_map = {
        '.json': 'json',
        '.toml': 'toml', 
        '.cfg': 'cfg',
        '.properties': 'properties',
        '.txt': 'properties'
    }
    
    return format_map.get(ext, 'properties')  # 기본값: properties

def parse_value(value_str):
    """입력 문자열을 적절한 타입으로 자동 파싱"""
    # boolean 처리
    if value_str.lower() in ('true', 'false'):
        return value_str.lower() == 'true'
    
    # 숫자 처리
    try:
        if '.' in value_str:
            return float(value_str)
        else:
            return int(value_str)
    except ValueError:
        pass
    
    # 그 외 문자열
    return value_str


def select_force_value(current_force=None):
    """force 값 선택 (once/always/version)"""
    force_choices = [
        ("once", "once (첫 실행만)"),
        ("always", "always (매번 덮어쓰기)"),
        ("version", "version (config/version 변경 시)")
    ]
    options = [label for _, label in force_choices]

    choice = safe_interactive_menu("force 선택", options, multi_select=False)
    if not isinstance(choice, int):
        return current_force or "once"

    return force_choices[choice][0]

def show_current_entries(entries):
    """현재 등록된 경로 목록 출력"""
    if not entries:
        print("등록된 모드 옵션이 없습니다.")
        return
    
    print("현재 등록된 경로:")
    for i, entry in enumerate(entries, 1):
        force_value = entry.get("force", "once")
        print(f"{i}. {entry['path']} ({entry['format']}, force={force_value})")
        for key, value in entry['options'].items():
            print(f"   - {key} = {value}")

def add_mod_option_realtime():
    """실시간 모드 옵션 추가 함수"""
    mods_options = read_mods_options()
    if mods_options is None:
        return
    
    print("=== 모드 옵션 실시간 추가 ===")
    path = interactive.text_input("파일 경로")
    if not path:
        print("파일 경로를 입력해주세요.")
        return
    
    format_type = detect_format_from_path(path)
    
    mod_configs = get_mod_configs(mods_options)

    # 기존 mod_configs에서 해당 경로 찾기 또는 새로 생성
    existing_entry = None
    for entry in mod_configs:
        if entry["path"] == path:
            existing_entry = entry
            break
    
    new_entry = None
    if existing_entry:
        print(f"기존 '{path}' 파일에 옵션을 추가합니다.")
        options_dict = existing_entry["options"]
        current_force = existing_entry.get("force", "once")
        existing_entry["force"] = current_force
    else:
        print(f"새 '{path}' 파일을 생성하고 옵션을 추가합니다.")
        new_entry = {
            "path": path,
            "format": format_type,
            "force": "once",
            "options": {}
        }
        mod_configs.append(new_entry)
        options_dict = new_entry["options"]
        current_force = new_entry.get("force")
    
    # 초기 상태 출력
    print(f"파일 경로: {path}")
    print(f"포맷: {format_type}")
    print(f"force: {current_force}")
    print("현재 옵션 리스트:")
    if options_dict:
        for k, v in options_dict.items():
            print(f"  {k} = {v}")
    else:
        print("  (없음)")
    
    print("입력 (key:value, q 또는 quit로 종료):")
    
    # 실시간 입력 루프
    while True:
        line = interactive.text_input("> ")
        
        # 종료 조건
        if line and line.lower() in ('q', 'quit'):
            break
        
        # 빈 입력 무시
        if not line:
            continue
        
        # key:value 파싱
        if ':' in line:
            key, value = line.split(':', 1)
            key = key.strip()
            value = parse_value(value.strip())

            force_value = select_force_value(current_force)
            current_force = force_value
            if existing_entry:
                existing_entry["force"] = force_value
            elif new_entry is not None:
                new_entry["force"] = force_value
            
            # 옵션 추가
            options_dict[key] = value
            
            # 파일 즉시 저장
            save_mods_options(mods_options)
            
            print(f"  ✓ 추가됨: {key} = {value} (force={force_value})")
            
            # 현재 옵션 목록 출력
            print("현재 옵션 리스트:")
            for k, v in options_dict.items():
                print(f"  {k} = {v}")
        else:
            print("  ✗ 잘못된 형식입니다. key:value 형식으로 입력해주세요.")
    
    print("✅ mods_options.json이 업데이트되었습니다.")

def remove_entire_entry(mods_options):
    """경로 전체 삭제"""
    mod_configs = get_mod_configs(mods_options)
    show_current_entries(mod_configs)
    
    if not mod_configs:
        return
    
    choice = interactive.numeric_input("제거할 경로 번호", 1, 1, len(mod_configs))
    
    if choice is not None and 0 <= choice - 1 < len(mod_configs):
        removed_path = mod_configs[choice - 1]["path"]
        if interactive.confirmation_input(f"'{removed_path}' 경로의 모든 옵션을 삭제하시겠습니까?", True):
            del mod_configs[choice - 1]
            save_mods_options(mods_options)
            print(f"✅ '{removed_path}' 경로와 모든 옵션이 삭제되었습니다.")
        else:
            print("취소되었습니다.")

def remove_specific_option(mods_options):
    """특정 옵션만 삭제"""
    mod_configs = get_mod_configs(mods_options)
    show_current_entries(mod_configs)
    
    if not mod_configs:
        return
    
    choice = interactive.numeric_input("수정할 경로 번호", 1, 1, len(mod_configs))
    
    if choice is not None and 0 <= choice - 1 < len(mod_configs):
        entry = mod_configs[choice - 1]
        print(f"\n{entry['path']}의 옵션들:")
        
        if not entry["options"]:
            print("삭제할 옵션이 없습니다.")
            return
        
        option_list = list(entry["options"].items())
        for i, (key, value) in enumerate(option_list, 1):
            print(f"{i}. {key} = {value}")
        
        option_choice = interactive.numeric_input("제거할 옵션 번호", 1, 1, len(option_list))
        
        if option_choice is not None and 0 <= option_choice - 1 < len(option_list):
            removed_key = option_list[option_choice - 1][0]
            if interactive.confirmation_input(f"'{removed_key}' 옵션을 삭제하시겠습니까?", True):
                del entry["options"][removed_key]
                save_mods_options(mods_options)
                print(f"✅ '{removed_key}' 옵션이 삭제되었습니다.")
            else:
                print("취소되었습니다.")

def remove_mod_option():
    """모드 옵션 제거 메인 함수"""
    mods_options = read_mods_options()
    if mods_options is None:
        return
    
    mod_configs = get_mod_configs(mods_options)
    if not mod_configs:
        print("제거할 모드 옵션이 없습니다.")
        return
    
    options = [
        "경로 전체 삭제",
        "특정 옵션만 삭제",
        "이전 메뉴로"
    ]
    
    choice = safe_interactive_menu("=== 모드 옵션 제거 ===", options, multi_select=False)
    
    if choice is None:  # ESC 또는 q
        return
    elif choice == 0:
        remove_entire_entry(mods_options)
    elif choice == 1:
        remove_specific_option(mods_options)
    elif choice == 2:  # 이전 메뉴로
        return

def modify_mod_option():
    """모드 옵션 수정 함수"""
    mods_options = read_mods_options()
    if mods_options is None:
        return
    
    mod_configs = get_mod_configs(mods_options)
    if not mod_configs:
        print("수정할 모드 옵션이 없습니다.")
        return
    
    show_current_entries(mod_configs)
    
# 단계 1: 경로 선택
    choice = interactive.numeric_input("수정할 경로 번호", 1, 1, len(mod_configs))
    
    if choice is not None and 0 <= choice - 1 < len(mod_configs):
        entry = mod_configs[choice - 1]
        print(f"\n{entry['path']}의 옵션들:")
        
        if not entry["options"]:
            print("수정할 옵션이 없습니다.")
            return
        
        # 단계 2: 옵션 선택
        option_list = list(entry["options"].items())
        for i, (key, value) in enumerate(option_list, 1):
            print(f"{i}. {key} = {value}")
        
        option_choice = interactive.numeric_input("수정할 옵션 번호", 1, 1, len(option_list))
        
        if option_choice is not None and 0 <= option_choice - 1 < len(option_list):
            key, current_value = option_list[option_choice - 1]
            
            # 단계 3: 값 수정
            print(f"'{key}'의 현재 값: {current_value}")
            new_value_str = interactive.text_input("새 값")
            
            if new_value_str:
                new_value = parse_value(new_value_str)
                entry["options"][key] = new_value
                save_mods_options(mods_options)
                print(f"✅ '{key}'가 '{new_value}'로 수정되었습니다.")
            else:
                print("값이 입력되지 않아 취소되었습니다.")

def manage_mods_options(config):
    """모드 옵션 관리 메인 함수"""
    options = [
        "모드 옵션 추가",
        "모드 옵션 제거",
        "모드 옵션 수정",
        "이전 메뉴로"
    ]
    
    while True:
        mods_options = read_mods_options()
        mod_configs = get_mod_configs(mods_options) if mods_options else []
        entries_summary = summarize_mods_entries(mod_configs)
        title = f"모드 옵션 관리\n등록: {len(mod_configs)}개 | 경로: {entries_summary}"
        choice = safe_interactive_menu(title, options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            continue
        elif choice == 0:
            add_mod_option_realtime()
        elif choice == 1:
            remove_mod_option()
        elif choice == 2:
            modify_mod_option()
        elif choice == 3:  # 이전 메뉴로
            break

def main():
    """메인 함수 - 완전 인터랙티브"""
    print("***** REDACTED FOR PUBLIC PORTFOLIO *****")
    print("This admin publishing tool is disabled in the public snapshot.")
    return

    # 도움말 처리
    if len(sys.argv) > 1 and sys.argv[1] in ['--help', '-h']:
        print("BrickBox Launcher 서버 설정 관리 도구")
        print("사용법: python3 update_files.py")
        print("모든 작업은 인터랙티브 메뉴를 통해 진행됩니다.")
        return
    
    # 항상 인터랙티브 메인 메뉴 시작
    show_main_menu()

def show_main_menu():
    """인터랙티브 메인 메뉴"""
    options = [
        "JSON 파일 업데이트",
        "config.json 설정 관리",
        "종료"
    ]
    
    while True:
        clear_screen()
        choice = safe_interactive_menu("=== BrickBox Launcher 서버 설정 관리 도구 ===", options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            continue
        elif choice == 0:
            show_json_menu()
        elif choice == 1:
            config = read_current_config()
            if config:
                update_config_interactive()
        elif choice == 2:  # 종료
            print("프로그램을 종료합니다.")
            break

def show_json_menu():
    """JSON 파일 메뉴"""
    options = [
        "mods.json",
        "resourcepacks.json", 
        "shaderpacks.json",
        "gui-resource.json",
        "전체 JSON 파일",
        "이전 메뉴로"
    ]
    
    while True:
        clear_screen()
        choice = safe_interactive_menu("=== JSON 파일 업데이트 ===", options, multi_select=False)
        
        if choice is None:  # ESC 또는 q
            continue
        elif choice == 0:
            print("[mods.json] 업데이트를 시작합니다...")
            update_mods_json()
            pause_for_continue()
        elif choice == 1:
            print("[resourcepacks.json] 업데이트를 시작합니다...")
            update_resourcepacks_json()
            pause_for_continue()
        elif choice == 2:
            print("[shaderpacks.json] 업데이트를 시작합니다...")
            update_shaderpacks_json()
            pause_for_continue()
        elif choice == 3:
            print("[gui-resource.json] 업데이트를 시작합니다...")
            update_gui_resource_json()
            pause_for_continue()
        elif choice == 4:
            print("[모든 JSON 파일 업데이트] 시작합니다...")
            
            results = {
                'mods': update_mods_json(),
                'resourcepacks': update_resourcepacks_json(), 
                'shaderpacks': update_shaderpacks_json(),
                'gui_resource': update_gui_resource_json()
            }
            
            print("\n[전체 업데이트 요약]:")
            print(f"  [mods.json]: {'성공' if results['mods'] else '실패'}")
            print(f"  [resourcepacks.json]: {'성공' if results['resourcepacks'] else '실패'}")
            print(f"  [shaderpacks.json]: {'성공' if results['shaderpacks'] else '실패'}")
            print(f"  [gui-resource.json]: {'성공' if results['gui_resource'] else '실패'}")
            
            all_success = all(results.values())
            print(f"\n[전체 결과]: {'모든 파일이 성공적으로 업데이트되었습니다.' if all_success else '일부 파일에서 오류가 발생했습니다.'}")
            pause_for_continue()
        elif choice == 5:  # 이전 메뉴로
            break

if __name__ == "__main__":
    main()
