Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   Starting Skill Chain - Time Credit Skill Exchange     " -ForegroundColor DarkCyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Tagline: Teach One Hour. Earn One Credit. Learn Any Skill." -ForegroundColor White
Write-Host ""

# Start Django Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python manage.py runserver 8000"
Write-Host "[1/2] Django REST API Backend started at http://127.0.0.1:8000" -ForegroundColor Green

# Start Vite React Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"
Write-Host "[2/2] React Frontend started at http://localhost:5173" -ForegroundColor Green

Write-Host ""
Write-Host "Ready! Open your browser at: http://localhost:5173" -ForegroundColor Cyan
