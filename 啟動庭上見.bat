@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 庭上見 開發伺服器
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [錯誤] 找不到 Node.js。請先到 https://nodejs.org 下載並安裝 LTS 版，再重新執行這個檔案。
  echo.
  pause
  exit /b 1
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 (
  echo.
  echo [錯誤] Node.js 版本太舊，需要 22 以上。請到 https://nodejs.org 下載並安裝 LTS 版，再重新執行這個檔案。
  echo.
  pause
  exit /b 1
)
curl -s -o nul -m 3 http://localhost:5173/ >nul 2>nul
if not errorlevel 1 (
  echo 庭上見已經在執行中，直接打開瀏覽器。
  start "" http://localhost:5173/demo
  timeout /t 3 /nobreak >nul
  exit /b 0
)
if not exist node_modules (
  echo 第一次執行，正在安裝套件，大約需要一到兩分鐘...
  call npm install
  if errorlevel 1 (
    echo.
    echo [錯誤] 套件安裝失敗，請確認網路連線後再雙擊一次。
    pause
    exit /b 1
  )
)
if not exist .env copy .env.example .env >nul
echo.
echo 啟動中... 瀏覽器會自動打開 http://localhost:5173
echo 要關閉伺服器，直接關掉這個視窗即可。
echo.
start "" cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:5173/demo"
call npm run dev
pause
