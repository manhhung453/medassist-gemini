@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   MedAssist Gemini - Khoi chay doc lap (Production)
echo ========================================================
if not exist "dist\index.html" (
  echo Dang dong goi giao dien va server lan dau...
  call npm run build
)
if not exist "dist-server\index.js" (
  echo Dang bien dich server...
  call npm run build
)
echo.
echo Dang khoi dong may chu... (Nhan Ctrl+C de tat)
start "" http://localhost:3001
node dist-server/index.js
pause
