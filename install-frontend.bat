@echo off
echo Installing Frontend Dependencies...
echo =====================================

cd frontend

echo Installing npm packages...
call npm install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: npm install failed
    echo.
    echo If you see a PowerShell execution policy error, try one of these solutions:
    echo.
    echo 1. Run as Administrator and execute:
    echo    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
    echo.
    echo 2. Or use the Node.js Command Prompt instead of PowerShell
    echo.
    echo 3. Or install dependencies manually:
    echo    - Open Command Prompt or Node.js Command Prompt
    echo    - Navigate to the frontend directory
    echo    - Run: npm install
    echo.
    pause
    exit /b 1
)

echo.
echo =====================================
echo Frontend dependencies installed successfully!
echo =====================================
echo.
echo You can now run:
echo   npm run dev          - Start development server
echo   npm run dev:api      - Start both frontend and backend
echo.
pause
