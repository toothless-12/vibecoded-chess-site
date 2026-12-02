@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

set PORT=8080
set URL=http://localhost:%PORT%

echo Гамбит — запуск локального сервера
echo.

where python >nul 2>nul
if %errorlevel%==0 (
    echo Сервер: http://localhost:%PORT% ^(остановка — Ctrl+C^)
    start "" %URL%
    python -m http.server %PORT%
    goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
    echo Сервер: http://localhost:%PORT% ^(остановка — Ctrl+C^)
    start "" %URL%
    py -m http.server %PORT%
    goto :eof
)

where npx >nul 2>nul
if %errorlevel%==0 (
    echo Сервер: http://localhost:%PORT% ^(остановка — Ctrl+C^)
    start "" %URL%
    npx --yes serve -l %PORT% .
    goto :eof
)

echo Не найден ни Python, ни Node.js.
echo Установите Python с https://www.python.org/downloads/ ^(отметьте "Add to PATH"^)
echo или откройте index.html двойным кликом без сервера.
pause
