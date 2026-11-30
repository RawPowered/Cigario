@echo off
setlocal
cd /d "%~dp0"
echo CIGARIO ATELIER 0.8.3 - BUILD + INSTALL ON USB ANDROID
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0BUILD.ps1" -Mode connected %*
set RESULT=%ERRORLEVEL%
echo.
if %RESULT% EQU 0 (
  echo Installed. Inspect APK-OUTPUT\TEST-LOG.txt and DEVICE-LOGCAT.txt
) else (
  echo ERROR: Collect APK-OUTPUT\BUILD-LOG.txt and TEST-LOG.txt
)
pause
exit /b %RESULT%
