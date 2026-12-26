# Запускает локальный HTTP-сервер для HTML-книги с тренажёром и открывает её в браузере
$port = 8080
$bookDir = Join-Path $PSScriptRoot "_build\html"

if (-not (Test-Path (Join-Path $bookDir "index.html"))) {
    Write-Host "Сборка _build\html не найдена. Собираю книгу..." -ForegroundColor Yellow
    jupyter-book build $PSScriptRoot
}

$url = "http://localhost:$port/index.html"
Write-Host "Открываю учебник с тренажёром: $url" -ForegroundColor Green
Write-Host "Для остановки нажми Ctrl+C" -ForegroundColor DarkGray
Start-Process $url
python -m http.server $port --directory $bookDir
