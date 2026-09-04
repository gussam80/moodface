@echo off
chcp 65001 > nul
title 오늘의 나 - AI 감정 초상화 웹앱

echo ====================================================
echo   🎨 [오늘의 나] AI 감정 초상화 웹앱을 시작합니다
echo ====================================================
echo.

:: Add Node.js to PATH
set PATH=C:\Program Files\nodejs;%PATH%

:: Change directory to current script directory
cd /d "%~dp0"

:: Check if build exists, build if missing
if not exist "dist\index.html" (
    echo 📦 초기 빌드를 진행합니다. 잠시만 기다려주세요...
    call npm.cmd run build
)

echo 🚀 웹 서버를 실행합니다...
echo 💻 PC 접속:   http://localhost:3001
echo 📱 모바일 접속: http://172.28.11.232:3001 (동일 Wi-Fi 연결 시)
echo.
echo 🌐 브라우저를 자동으로 엽니다...
echo 💡 종료하려면 이 검은색 콘솔 창을 닫으세요.
echo ====================================================
echo.

:: Automatically open browser after 1 second
start "" cmd /c "timeout /t 1 /nobreak > nul && start http://localhost:3001"

:: Run Express single-server mode
node server/index.js

pause
