@echo off
cd /d "%~dp0"
if not exist public\app.js node scripts\build.mjs
start "" /min node scripts\server.mjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:4377
