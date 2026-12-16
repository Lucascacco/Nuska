@echo off
setlocal
cd /d "%~dp0"
title NUSKA - Server locale

if not exist "index.html" (
    echo Metti questo file nella cartella nuska, accanto a index.html.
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
echo Python 3 non trovato. Installalo da https://www.python.org/downloads/
echo Durante l'installazione seleziona "Add python.exe to PATH".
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
    echo La porta 8080 e' gia' occupata.
    echo Chiudi il server precedente e riprova.
    pause
    exit /b 1
)
echo NUSKA: http://localhost:8080
echo Lascia aperta questa finestra mentre usi l'app.
echo Per fermare il server premi Ctrl+C oppure chiudi questa finestra.
echo.
start "" /b powershell.exe -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8080'"
%DITHER_PY% -m http.server 8080 --bind 127.0.0.1
if errorlevel 1 (
    echo.
    echo Il server non e' stato avviato correttamente.
    pause
)
endlocal
