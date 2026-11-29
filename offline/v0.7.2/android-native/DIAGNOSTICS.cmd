@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0BUILD.ps1" -Mode diagnose %*
set RESULT=%ERRORLEVEL%
pause
exit /b %RESULT%
