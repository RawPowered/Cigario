@echo off
setlocal
cd /d "%~dp0"
echo CIGARIO ATELIER - SOURCE VALIDATION ONLY
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0BUILD.ps1" -Mode preview %*
set RESULT=%ERRORLEVEL%
pause
exit /b %RESULT%
