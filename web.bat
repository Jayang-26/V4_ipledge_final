
@echo off
title UCCM SightConnect Server

cd /d "%~dp0"

echo Starting UCCM SightConnect...
echo Project folder: %CD%

start "" http://localhost:8000/

python -m http.server 8000

pause
