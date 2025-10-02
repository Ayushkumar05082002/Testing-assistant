@echo off
echo ========================================
echo   AI Test Automation Platform API
echo ========================================

echo Checking virtual environment...
if exist "myenv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call myenv\Scripts\activate.bat
)

echo Installing/updating dependencies...
pip install -r requirements.txt

echo.
echo Starting FastAPI server on http://localhost:8000
echo Make sure you have set your OPENAI_API_KEY environment variable
echo.

python start_api.py
pause


