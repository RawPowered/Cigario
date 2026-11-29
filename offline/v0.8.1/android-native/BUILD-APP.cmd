@echo off
setlocal
cd /d "%~dp0"
echo CIGARIO ATELIER 0.7.1 - BUILD APK
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0BUILD.ps1" -Mode build %*
set RESULT=%ERRORLEVEL%
echo.
if %RESULT% EQU 0 (
  echo APK-OUTPUT\Cigario-Atelier-0.7.1-71-debug.apk
) else (
  echo ERROR: Please share APK-OUTPUT\BUILD-LOG.txt and TEST-LOG.txt
)
pause
exit /b %RESULT%
