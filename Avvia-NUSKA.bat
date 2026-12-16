@echo off
setlocal
cd /d "%~dp0"
title NUSKA - Local server

if not exist "index.html" (
    echo Place this file in the NUSKA folder next to index.html.
    pause
    exit /b 1
)

where py >nul 2>nul
if not errorlevel 1 (
    py -3 -c "import http.server" >nul 2>nul
    if not errorlevel 1 goto launch_py
)
where python >nul 2>nul
if not errorlevel 1 (
    python -c "import http.server" >nul 2>nul
    if not errorlevel 1 goto launch_python
)
where python3 >nul 2>nul
if not errorlevel 1 (
    python3 -c "import http.server" >nul 2>nul
    if not errorlevel 1 goto launch_python3
)
echo Python 3 not found. Download it from https://www.python.org/downloads/
echo Select "Add python.exe to PATH" during setup.
pause
exit /b 1

:launch_py
set "DITHER_PY=py -3"
goto serve
:launch_python
set "DITHER_PY=python"
goto serve
:launch_python3
set "DITHER_PY=python3"

:serve
%DITHER_PY% -c "import socket; s=socket.socket(); s.bind(('127.0.0.1',8080)); s.close()" >nul 2>nul
if errorlevel 1 (
    echo Port 8080 is already in use.
    echo Close the previous server and try again.
    pause
    exit /b 1
)
echo NUSKA: http://localhost:8080
echo Keep this window open while you use NUSKA.
echo Press Ctrl+C or close this window to stop the server.
echo.
start "" /b powershell.exe -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8080'"
%DITHER_PY% -m http.server 8080 --bind 127.0.0.1
if errorlevel 1 (
    echo.
    echo The server failed to start.
    pause
)
endlocal
