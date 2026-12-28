@echo off
cd /d "%~dp0"
where py >nul 2>nul && (start "" http://localhost:8000 & py -m http.server 8000 --bind 127.0.0.1 & goto :eof)
where python >nul 2>nul && (start "" http://localhost:8000 & python -m http.server 8000 --bind 127.0.0.1 & goto :eof)
echo Python bulunamadi. Uygulama dosyadan aciliyor (kurulum butonu cikmaz).
start "" "index.html"
pause
