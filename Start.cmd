@echo off
cd /d "%~dp0"
set "runtime=%~dp0node.exe"
if not exist "%runtime%" set "runtime=node"
"%runtime%" server.mjs
if errorlevel 1 pause
