@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title Гамбит — сервер и туннель

set PORT=8080
set URL=http://localhost:%PORT%

echo ================================================
echo   Гамбит — запуск сайта (localhost + туннель)
echo ================================================
echo.

set PY=
where python >nul 2>nul
if %errorlevel%==0 set PY=python
if not defined PY (
    where py >nul 2>nul
    if %errorlevel%==0 set PY=py -3
)
if not defined PY (
    echo [ОШИБКА] Python не найден.
    echo Установите его с https://www.python.org/downloads/
    echo и отметьте галочку "Add Python to PATH" при установке.
    pause
    exit /b 1
)

echo [1/3] Запуск локального сервера на порту %PORT% ...
start "Гамбит · сервер" cmd /k %PY% -m http.server %PORT%
timeout /t 1 >nul

where cloudflared >nul 2>nul
if not %errorlevel%==0 goto :no-tunnel

echo [2/3] Запуск Cloudflare-туннеля ...
echo ВНИМАНИЕ: туннель делает сайт доступным из интернета.
start "Гамбит · cloudflare tunnel" cmd /k cloudflared tunnel --url http://localhost:%PORT%
timeout /t 3 >nul
echo [3/3] Открываю браузер ...
start "" %URL%
echo.
echo ГОТОВО. У вас два окна консоли:
echo   - "Гамбит · сервер"            - локальный сайт: %URL%
echo   - "Гамбит · cloudflare tunnel" - там ищите строку
echo     https://XXXX.trycloudflare.com - это публичный адрес сайта.
echo.
echo Остановка: закройте оба окна (или Ctrl+C в каждом).
echo.
pause
goto :eof

:no-tunnel
echo [2/3] cloudflared не найден — туннель пропущен.
echo   Сайт работает только локально: %URL%
echo   Чтобы дать доступ снаружи, скачайте cloudflared.exe:
echo   https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
echo   и положите его рядом с start.bat, затем запустите снова.
echo [3/3] Открываю браузер ...
start "" %URL%
echo.
pause