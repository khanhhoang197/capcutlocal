@echo off
echo =========================================================
echo   CapCut GPU Studio - Build Windows .exe Installer (x64)
echo   Optimized for NVIDIA GeForce GTX 1070 Ti (CUDA + NVENC)
echo =========================================================
echo.

echo [1/3] Kiem tra Node.js & NPM...
node -v
if %errorlevel% neq 0 (
    echo [ERROR] Ban can cai dat Node.js tu https://nodejs.org de build ung dung.
    pause
    exit /b
)

echo.
echo [2/3] Build Frontend React 19 + Tailwind CSS + WebGL...
call npm run build

echo.
echo [3/3] Dong goi Electron Windows Installer (.exe & Portable)...
call npx electron-builder --win --x64

echo.
echo =========================================================
echo   BUILD THANH CONG!
echo   File cai dat nam tai thu muc: /release
echo   - CapCut GPU Studio Setup.exe (Bo cai dat Windows)
echo   - CapCut GPU Studio.exe (Ban Portable chay ngay)
echo =========================================================
pause
