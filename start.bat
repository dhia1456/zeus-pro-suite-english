@echo off
cd /d "%~dp0"
if not exist "node_modules\electron" call npm install
if not exist "native\AudioEngine.exe" call npm run engine
npm start
