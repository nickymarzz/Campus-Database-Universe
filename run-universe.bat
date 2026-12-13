@echo off
title Campus-Database-Universe
echo ============================================================
echo   Campus-Database-Universe  ^|  Unified 3D Database Web App
echo ============================================================
echo.

cd /d "%~dp0"

if not exist "apps\campus-universe\frontend\dist\index.html" (
    echo [1/2] Building React + Three.js 3D Frontend...
    pushd "apps\campus-universe\frontend"
    if not exist "node_modules" call npm install
    call npm run build
    popd
)

echo [2/2] Starting Unified FastAPI Backend on http://127.0.0.1:8000 ...
echo       Browser will open automatically once the 407k-row database is ready.
echo       Press Ctrl+C to stop the server.
echo.
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 60;$i++){try{$c=New-Object Net.Sockets.TcpClient('127.0.0.1',8000);$c.Close();Start-Process 'http://127.0.0.1:8000';break}catch{Start-Sleep -Milliseconds 500}}"
cd /d "%~dp0apps\campus-universe\backend"
python -m uvicorn main:app --host 127.0.0.1 --port 8000
