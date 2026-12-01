@echo off
rem GetMerged Chrome extension build wrapper for Windows (double-click friendly).
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0build.ps1" %*
exit /b %errorlevel%
