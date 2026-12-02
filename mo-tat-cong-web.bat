@echo off
rem ======================================================================
rem  Mo hoac tat cong 80 va 443 tren tuong lua Windows cua VPS.
rem  Cach dung:  mo-tat-cong-web.bat          (hien menu)
rem              mo-tat-cong-web.bat mo       (mo cong)
rem              mo-tat-cong-web.bat tat      (tat cong)
rem              mo-tat-cong-web.bat xem      (xem trang thai)
rem  Chi tac dong tuong lua WINDOWS. Tuong lua o bang dieu khien cua nha
rem  cung cap VPS (neu co) phai mo/tat rieng o do.
rem ======================================================================
setlocal
set "LUAT=SuaChua - Web (80, 443)"
set "LUA_CHON=%~1"

net session >nul 2>&1
if %errorlevel% equ 0 goto CO_QUYEN
echo Dang xin quyen Administrator...
if "%LUA_CHON%"=="" goto XIN_QUYEN_KHONG_THAM_SO
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -ArgumentList '%LUA_CHON%' -Verb RunAs"
exit /b
:XIN_QUYEN_KHONG_THAM_SO
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
exit /b

:CO_QUYEN
if /i "%LUA_CHON%"=="mo" goto MO
if /i "%LUA_CHON%"=="tat" goto TAT
if /i "%LUA_CHON%"=="xem" goto XEM_ROI_THOAT
if not "%LUA_CHON%"=="" goto SAI_THAM_SO

call :TRANG_THAI
echo.
echo   1. Mo cong 80 va 443
echo   2. Tat cong 80 va 443
echo   3. Thoat
set "LUA_CHON="
set /p "LUA_CHON=Chon (1/2/3): "
if "%LUA_CHON%"=="1" goto MO
if "%LUA_CHON%"=="2" goto TAT
goto KET_THUC

:MO
netsh advfirewall firewall show rule name="%LUAT%" >nul 2>&1
if %errorlevel% equ 0 goto MO_LUAT_CO_SAN
netsh advfirewall firewall add rule name="%LUAT%" dir=in action=allow protocol=TCP localport=80,443 >nul
goto SAU_KHI_MO
:MO_LUAT_CO_SAN
netsh advfirewall firewall set rule name="%LUAT%" new enable=yes >nul
:SAU_KHI_MO
if errorlevel 1 goto LOI
echo Da MO cong 80 va 443.
call :TRANG_THAI
goto KET_THUC

:TAT
netsh advfirewall firewall show rule name="%LUAT%" >nul 2>&1
if errorlevel 1 goto TAT_KHONG_CO_LUAT
netsh advfirewall firewall set rule name="%LUAT%" new enable=no >nul
if errorlevel 1 goto LOI
:TAT_KHONG_CO_LUAT
echo Da TAT cong 80 va 443: ben ngoai khong vao duoc trang web nua.
echo Luu y: trong luc tat, Caddy khong gia han duoc chung chi HTTPS.
call :TRANG_THAI
goto KET_THUC

:XEM_ROI_THOAT
call :TRANG_THAI
goto KET_THUC

:TRANG_THAI
echo.
netsh advfirewall firewall show rule name="%LUAT%" >nul 2>&1
if errorlevel 1 (
  echo Trang thai: chua co luat mo cong 80/443 ^(dang dong^).
  exit /b 0
)
powershell -NoProfile -Command "$r = Get-NetFirewallRule -DisplayName '%LUAT%'; if ($r.Enabled -eq 'True') { 'Trang thai: cong 80/443 dang MO' } else { 'Trang thai: cong 80/443 dang TAT' }"
exit /b 0

:SAI_THAM_SO
echo Tham so khong hop le: %LUA_CHON%. Dung: mo, tat hoac xem.
pause
exit /b 1

:LOI
echo Thao tac voi tuong lua THAT BAI.
pause
exit /b 1

:KET_THUC
echo.
pause
exit /b 0
