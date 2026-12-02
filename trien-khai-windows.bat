@echo off
rem ======================================================================
rem  Trien khai du an len VPS Windows Server: nhap dup chuot la xong.
rem  Lan dau: hoi ten mien, tai khoan quan tri, roi tu cai Node.js,
rem  PostgreSQL 16, Caddy (HTTPS), chay thanh dich vu Windows, mo tuong lua,
rem  dat sao luu hang ngay. Chi tiet: scripts\trien-khai-windows.ps1
rem  Cap nhat sau nay: git pull roi chay lai file nay.
rem ======================================================================

rem Can quyen Administrator: tu mo lai voi quyen cao neu chua co.
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Dang xin quyen Administrator...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\trien-khai-windows.ps1"
set KET_QUA=%errorlevel%

echo.
if %KET_QUA% neq 0 (
  echo Trien khai THAT BAI. Doc thong bao loi o tren, sua roi chay lai.
) else (
  echo Trien khai xong.
)
pause
exit /b %KET_QUA%
