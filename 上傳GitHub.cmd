@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 上傳庭上見到 GitHub...
if not exist .git git init
git config user.name "tingshangjian"
git config user.email "tingshangjian@users.noreply.github.com"
git add .
git commit -m "第5組 F11/F13 更新：被告模式、結束後詢問評分"
git branch -M main
git remote remove origin 2>nul
git remote add origin https://tingshangjian@github.com/tingshangjian/tingshangjian-g5.git
git push -u origin main
echo.
echo 完成後可以關掉這個視窗。
pause
