@echo off
setlocal
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe py -3 -m venv .venv
if errorlevel 1 goto failed
.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
if errorlevel 1 goto failed
.venv\Scripts\python.exe backend\manage.py migrate
if errorlevel 1 goto failed
pushd frontend
call npm ci
if errorlevel 1 goto failed
call npm run build
if errorlevel 1 goto failed
popd
echo Open http://127.0.0.1:8002 in your browser.
.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8002
exit /b %errorlevel%
:failed
echo Setup failed. Install Python 3.12 and Node.js 24 and review the error above.
pause
exit /b 1
