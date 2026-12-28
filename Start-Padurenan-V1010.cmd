@echo off
setlocal
cd /d "%~dp0"
title Jelajah Padurenan V10.10 - Review Lokal
if not exist "docs\index.html" goto damaged
if not exist "docs\data108\supplement-full1011.json.gz" goto damaged
where node.exe >nul 2>&1
if not errorlevel 1 (
  node -e "process.exit(Math.sign(16-Number(process.versions.node.split('.')[0]))===1?1:0)" >nul 2>&1
  if not errorlevel 1 goto node
)
where py.exe >nul 2>&1
if not errorlevel 1 (
  py -3 -c "import sys; raise SystemExit(not (sys.version_info.major==3 and sys.version_info.minor not in range(8)))" >nul 2>&1
  if not errorlevel 1 goto py
)
where python.exe >nul 2>&1
if not errorlevel 1 (
  python -c "import sys; raise SystemExit(not (sys.version_info.major==3 and sys.version_info.minor not in range(8)))" >nul 2>&1
  if not errorlevel 1 goto python
)
echo Node.js 16+ atau Python 3.8+ belum ditemukan.
echo Gunakan instalasi Node.js atau Python 3 yang sudah tepercaya, kemudian jalankan CMD ini lagi.
echo Launcher ini tidak menginstal atau mengambil file apa pun dari internet.
pause
exit /b 1

:node
node "tools\serve108.cjs" --open
goto finished
:py
py -3 "tools\serve108.py" --open
goto finished
:python
python "tools\serve108.py" --open
goto finished
:finished
if errorlevel 1 (
  echo Server lokal berhenti karena kesalahan.
  pause
  exit /b 1
)
exit /b 0
:damaged
echo Folder docs tidak lengkap. Ekstrak seluruh ZIP, bukan hanya file CMD.
pause
exit /b 1
