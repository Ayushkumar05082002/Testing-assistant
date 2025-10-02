# PowerShell script to install frontend dependencies
# This script can be run with: powershell -ExecutionPolicy Bypass -File install-frontend.ps1

Write-Host "Installing Frontend Dependencies..." -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

# Check if we're in the correct directory
if (-not (Test-Path "frontend")) {
    Write-Host "Error: frontend directory not found. Please run this script from the project root." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Navigate to frontend directory
Set-Location frontend

Write-Host "Installing npm packages..." -ForegroundColor Yellow

try {
    # Install dependencies
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "=====================================" -ForegroundColor Green
        Write-Host "Frontend dependencies installed successfully!" -ForegroundColor Green
        Write-Host "=====================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "You can now run:" -ForegroundColor Cyan
        Write-Host "  npm run dev          - Start development server" -ForegroundColor White
        Write-Host "  npm run dev:api      - Start both frontend and backend" -ForegroundColor White
        Write-Host ""
        Write-Host "TypeScript errors should now be resolved." -ForegroundColor Green
    } else {
        throw "npm install failed with exit code $LASTEXITCODE"
    }
} catch {
    Write-Host ""
    Write-Host "ERROR: npm install failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting steps:" -ForegroundColor Yellow
    Write-Host "1. Try using Command Prompt instead of PowerShell" -ForegroundColor White
    Write-Host "2. Or run: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser" -ForegroundColor White
    Write-Host "3. Or use Node.js Command Prompt from Start Menu" -ForegroundColor White
    Write-Host ""
    Write-Host "Manual installation:" -ForegroundColor Yellow
    Write-Host "  cd frontend" -ForegroundColor White
    Write-Host "  npm install" -ForegroundColor White
}

# Return to original directory
Set-Location ..

Read-Host "Press Enter to exit"
