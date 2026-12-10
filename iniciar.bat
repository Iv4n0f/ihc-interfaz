@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Tesis IA - Exploracion por ramas
if exist "node.exe" (
  node.exe server.js
  goto :fin
)
if exist "%USERPROFILE%\.bin\node.exe" (
  "%USERPROFILE%\.bin\node.exe" server.js
  goto :fin
)
where node >nul 2>nul
if %errorlevel%==0 (
  node server.js
  goto :fin
)
where python >nul 2>nul
if %errorlevel%==0 (
  echo Abriendo http://localhost:5173 ...
  start "" cmd /c "timeout /t 2 >nul & start http://localhost:5173"
  python -m http.server 5173
  goto :fin
)
echo No se encontro Node.js ni Python. Abre index.html con doble clic.
:fin
pause
