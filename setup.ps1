# RYVEX Backend Setup Script
# Run this script to set up the development environment

Write-Host "=== RYVEX Backend Setup ===" -ForegroundColor Cyan

# Step 1: Generate Prisma Client
Write-Host "`n[1/4] Generating Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error generating Prisma client" -ForegroundColor Red
    exit 1
}

# Step 2: Start Docker containers
Write-Host "`n[2/4] Starting Docker containers..." -ForegroundColor Yellow
docker-compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "Warning: Docker compose failed. Make sure Docker is running or update .env with your database connection." -ForegroundColor Yellow
}

# Wait for database to be ready
Write-Host "`nWaiting for database to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Step 3: Run database migrations
Write-Host "`n[3/4] Running database migrations..." -ForegroundColor Yellow
npm run prisma:migrate
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error running migrations. Check your database connection." -ForegroundColor Red
    exit 1
}

# Step 4: Build the project
Write-Host "`n[4/4] Building the project..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed" -ForegroundColor Red
    exit 1
}

Write-Host "`n=== Setup Complete! ===" -ForegroundColor Green
Write-Host "`nYou can now start the development server with:" -ForegroundColor Cyan
Write-Host "  npm run start:dev" -ForegroundColor White
Write-Host "`nAPI will be available at: http://localhost:3000/api/v1" -ForegroundColor Cyan
Write-Host "Swagger docs at: http://localhost:3000/api/docs" -ForegroundColor Cyan
