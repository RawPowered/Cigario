@echo off
setlocal
pushd "%~dp0PROJECT"
where node.exe >nul 2>nul
if errorlevel 1 (
 echo Node.js is required for the 3D asset quality gate. Nothing was changed.
 popd & exit /b 2
)
node tools\asset-gate.cjs "%~1" "%~2"
set ret=%errorlevel%
echo.
if not "%ret%"=="0" echo 3D asset is BLOCKED. Inspect GRAND-HUMIDOR-QUALITY-REPORT.json.
if "%ret%"=="0" echo Structural preflight only: visual and real-device approval STILL REQUIRED.
popd
exit /b %ret%
