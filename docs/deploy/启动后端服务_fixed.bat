@echo off
chcp 65001
echo ╔══════════════════════════════════════════╗
echo ║         今  日  情  绪  镜  -  后端服务     ║
echo ║      每天3分钟，看见真实的自己           ║
echo ╚══════════════════════════════════════════╝
echo.
echo 📁 正在启动后端服务...
echo.

rem 尝试使用 WorkBuddy 的 Python 环境
set PYTHON_PATH="C:\Users\嘉\.workbuddy\binaries\python\versions\3.13.12\python.exe"

if exist %PYTHON_PATH% (
    echo 🐍 使用 WorkBuddy Python 环境
    %PYTHON_PATH% app.py
) else (
    echo 🐍 使用系统 Python 环境
    python app.py
)

pause