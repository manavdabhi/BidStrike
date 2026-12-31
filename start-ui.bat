@echo off
title BidStrike UI

rem Look in the usual places too, in case Windows' PATH setting is missing them.
set "PATH=%PATH%;%SystemRoot%\System32;%ProgramFiles%\nodejs"

cd /d "%~dp0frontend"
if errorlevel 1 goto no_folder

call node -v >nul 2>nul
if errorlevel 1 goto no_node

call npm -v >nul 2>nul
if errorlevel 1 goto no_npm

echo Checking packages...
call npm install
if errorlevel 1 goto install_failed

echo.
echo Starting BidStrike. Keep this window open; press Ctrl+C to stop.
call npm run dev -- --open
pause
exit /b

:no_folder
echo Could not find the "frontend" folder next to this file.
echo If you opened this from inside the zip, extract the whole zip first.
pause
exit /b 1

:no_node
echo Node.js is not installed.
echo Install the LTS version from https://nodejs.org and run this file again.
pause
exit /b 1

:no_npm
echo Node.js is installed, but npm, which comes with it, did not run.
echo Send this message to whoever is helping you:
echo.
call npm -v
echo.
pause
exit /b 1

:install_failed
echo.
echo Could not install the packages. Read the message above.
pause
exit /b 1
