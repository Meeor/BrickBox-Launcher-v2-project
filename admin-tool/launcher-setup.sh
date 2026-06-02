#!/bin/bash

# BrickBox Launcher 서버 설정 관리 도구 - 진입점

if ! command -v python3 &> /dev/null; then
    echo "오류: python3가 설치되어 있지 않습니다."
    echo "python3를 설치한 후 다시 실행해주세요."
    exit 1
fi

if [ ! -f "update_files.py" ]; then
    echo "오류: update_files.py 파일을 찾을 수 없습니다."
    echo "스크립트가 있는 디렉토리에서 실행해주세요."
    exit 1
fi

python3 update_files.py
