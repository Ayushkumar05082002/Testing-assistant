#!/usr/bin/env python3
"""
Setup script for AI Test Automation Platform
Handles installation and configuration of both frontend and backend
"""

import os
import sys
import subprocess
import platform
from pathlib import Path

def print_header(title):
    """Print a formatted header"""
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60)

def print_step(step, description):
    """Print a formatted step"""
    print(f"\n{step}. {description}")
    print("-" * 40)

def run_command(command, cwd=None, shell=False):
    """Run a command and handle errors"""
    try:
        if isinstance(command, str):
            command = command.split() if not shell else command
        
        result = subprocess.run(
            command, 
            cwd=cwd, 
            shell=shell,
            check=True, 
            capture_output=True, 
            text=True
        )
        print(f"✅ Command successful: {' '.join(command) if isinstance(command, list) else command}")
        return result
    except subprocess.CalledProcessError as e:
        print(f"❌ Command failed: {' '.join(command) if isinstance(command, list) else command}")
        print(f"Error: {e.stderr}")
        return None

def check_prerequisites():
    """Check if required tools are installed"""
    print_header("Checking Prerequisites")
    
    # Check Python version
    python_version = sys.version_info
    if python_version.major < 3 or (python_version.major == 3 and python_version.minor < 8):
        print("❌ Python 3.8 or higher is required")
        return False
    print(f"✅ Python {python_version.major}.{python_version.minor}.{python_version.micro}")
    
    # Check Node.js
    try:
        result = subprocess.run(["node", "--version"], capture_output=True, text=True, check=True)
        node_version = result.stdout.strip()
        print(f"✅ Node.js {node_version}")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ Node.js is not installed or not in PATH")
        print("Please install Node.js 16+ from https://nodejs.org/")
        return False
    
    # Check npm
    try:
        result = subprocess.run(["npm", "--version"], capture_output=True, text=True, check=True)
        npm_version = result.stdout.strip()
        print(f"✅ npm {npm_version}")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ npm is not installed or not in PATH")
        return False
    
    # Check Git
    try:
        result = subprocess.run(["git", "--version"], capture_output=True, text=True, check=True)
        git_version = result.stdout.strip()
        print(f"✅ {git_version}")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("⚠️ Git is not installed (optional but recommended)")
    
    return True

def setup_backend():
    """Set up the backend environment"""
    print_header("Setting Up Backend")
    
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print("❌ Backend directory not found")
        return False
    
    print_step(1, "Creating Python virtual environment")
    venv_dir = backend_dir / "myenv"
    
    if venv_dir.exists():
        print("Virtual environment already exists, skipping creation")
    else:
        result = run_command([sys.executable, "-m", "venv", "myenv"], cwd=backend_dir)
        if not result:
            return False
    
    print_step(2, "Installing Python dependencies")
    
    # Determine the correct pip path based on OS
    if platform.system() == "Windows":
        pip_path = venv_dir / "Scripts" / "pip.exe"
        python_path = venv_dir / "Scripts" / "python.exe"
    else:
        pip_path = venv_dir / "bin" / "pip"
        python_path = venv_dir / "bin" / "python"
    
    # Install requirements
    result = run_command([str(pip_path), "install", "-r", "requirements.txt"], cwd=backend_dir)
    if not result:
        return False
    
    print_step(3, "Checking environment configuration")
    env_file = backend_dir / ".env"
    env_example = backend_dir / ".env.example"
    
    if not env_file.exists():
        print("⚠️ .env file not found")
        print("Please create a .env file in the backend directory with:")
        print("OPENAI_API_KEY=your_openai_api_key_here")
        
        # Create a template .env file
        with open(env_file, "w") as f:
            f.write("# OpenAI API Configuration\n")
            f.write("OPENAI_API_KEY=your_openai_api_key_here\n")
            f.write("\n# API Configuration\n")
            f.write("API_HOST=0.0.0.0\n")
            f.write("API_PORT=8000\n")
            f.write("API_RELOAD=true\n")
            f.write("\n# Environment\n")
            f.write("NODE_ENV=development\n")
        
        print(f"✅ Created template .env file at {env_file}")
        print("Please edit this file and add your OpenAI API key")
    else:
        print("✅ .env file exists")
    
    return True

def setup_frontend():
    """Set up the frontend environment"""
    print_header("Setting Up Frontend")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend directory not found")
        return False
    
    print_step(1, "Installing Node.js dependencies")
    
    # Try different methods to install npm packages on Windows
    if platform.system() == "Windows":
        # Try using cmd instead of PowerShell to avoid execution policy issues
        result = run_command("npm install", cwd=frontend_dir, shell=True)
        if not result:
            print("⚠️ npm install failed with shell=True, trying alternative method...")
            # Try with explicit cmd
            result = run_command(["cmd", "/c", "npm", "install"], cwd=frontend_dir)
    else:
        result = run_command(["npm", "install"], cwd=frontend_dir)
    
    if not result:
        print("❌ npm install failed. Please install manually:")
        print(f"  1. Open Command Prompt (not PowerShell)")
        print(f"  2. Navigate to: {frontend_dir.absolute()}")
        print(f"  3. Run: npm install")
        print(f"  4. Or double-click install-frontend.bat in the root directory")
        return False
    
    print_step(2, "Setting up environment configuration")
    env_dev = frontend_dir / ".env.development"
    env_prod = frontend_dir / ".env.production"
    
    # Create development environment file
    if not env_dev.exists():
        with open(env_dev, "w") as f:
            f.write("VITE_API_BASE_URL=http://localhost:8000\n")
        print(f"✅ Created {env_dev}")
    else:
        print("✅ Development environment file exists")
    
    # Create production environment file
    if not env_prod.exists():
        with open(env_prod, "w") as f:
            f.write("VITE_API_BASE_URL=http://localhost:8000\n")
        print(f"✅ Created {env_prod}")
    else:
        print("✅ Production environment file exists")
    
    return True

def create_startup_scripts():
    """Create convenient startup scripts"""
    print_header("Creating Startup Scripts")
    
    # Windows batch files
    if platform.system() == "Windows":
        # Backend startup script
        with open("start_backend.bat", "w") as f:
            f.write("@echo off\n")
            f.write("echo Starting AI Test Automation Platform Backend...\n")
            f.write("cd backend\n")
            f.write("call myenv\\Scripts\\activate\n")
            f.write("python start_api.py\n")
            f.write("pause\n")
        
        # Frontend startup script
        with open("start_frontend.bat", "w") as f:
            f.write("@echo off\n")
            f.write("echo Starting AI Test Automation Platform Frontend...\n")
            f.write("cd frontend\n")
            f.write("npm run dev\n")
            f.write("pause\n")
        
        # Combined startup script
        with open("start_full_stack.bat", "w") as f:
            f.write("@echo off\n")
            f.write("echo Starting AI Test Automation Platform (Full Stack)...\n")
            f.write("cd frontend\n")
            f.write("npm run dev:api\n")
            f.write("pause\n")
        
        print("✅ Created Windows startup scripts:")
        print("  - start_backend.bat")
        print("  - start_frontend.bat") 
        print("  - start_full_stack.bat")
    
    # Unix shell scripts
    else:
        # Backend startup script
        with open("start_backend.sh", "w") as f:
            f.write("#!/bin/bash\n")
            f.write("echo 'Starting AI Test Automation Platform Backend...'\n")
            f.write("cd backend\n")
            f.write("source myenv/bin/activate\n")
            f.write("python start_api.py\n")
        
        # Frontend startup script
        with open("start_frontend.sh", "w") as f:
            f.write("#!/bin/bash\n")
            f.write("echo 'Starting AI Test Automation Platform Frontend...'\n")
            f.write("cd frontend\n")
            f.write("npm run dev\n")
        
        # Combined startup script
        with open("start_full_stack.sh", "w") as f:
            f.write("#!/bin/bash\n")
            f.write("echo 'Starting AI Test Automation Platform (Full Stack)...'\n")
            f.write("cd frontend\n")
            f.write("npm run dev:api\n")
        
        # Make scripts executable
        os.chmod("start_backend.sh", 0o755)
        os.chmod("start_frontend.sh", 0o755)
        os.chmod("start_full_stack.sh", 0o755)
        
        print("✅ Created Unix startup scripts:")
        print("  - start_backend.sh")
        print("  - start_frontend.sh")
        print("  - start_full_stack.sh")

def print_completion_message():
    """Print setup completion message with next steps"""
    print_header("Setup Complete!")
    
    print("🎉 AI Test Automation Platform has been set up successfully!")
    print("\n📋 Next Steps:")
    print("1. Edit backend/.env and add your OpenAI API key")
    print("2. Start the application using one of these methods:")
    
    if platform.system() == "Windows":
        print("   • Full stack: start_full_stack.bat")
        print("   • Backend only: start_backend.bat")
        print("   • Frontend only: start_frontend.bat")
    else:
        print("   • Full stack: ./start_full_stack.sh")
        print("   • Backend only: ./start_backend.sh")
        print("   • Frontend only: ./start_frontend.sh")
    
    print("\n🌐 Access Points:")
    print("   • Frontend: http://localhost:5173")
    print("   • Backend API: http://localhost:8000")
    print("   • API Documentation: http://localhost:8000/docs")
    
    print("\n📚 Documentation:")
    print("   • Main README: README.md")
    print("   • Backend README: backend/README.md")
    print("   • Frontend README: frontend/README.md")
    
    print("\n🔧 Manual Commands:")
    print("   • Backend: cd backend && source myenv/bin/activate && python start_api.py")
    print("   • Frontend: cd frontend && npm run dev")
    print("   • Combined: cd frontend && npm run dev:api")

def main():
    """Main setup function"""
    print_header("AI Test Automation Platform Setup")
    print("This script will set up both frontend and backend environments")
    
    # Check prerequisites
    if not check_prerequisites():
        print("\n❌ Prerequisites check failed. Please install required tools and try again.")
        sys.exit(1)
    
    # Setup backend
    if not setup_backend():
        print("\n❌ Backend setup failed. Please check the errors above.")
        sys.exit(1)
    
    # Setup frontend
    if not setup_frontend():
        print("\n❌ Frontend setup failed. Please check the errors above.")
        sys.exit(1)
    
    # Create startup scripts
    create_startup_scripts()
    
    # Print completion message
    print_completion_message()

if __name__ == "__main__":
    main()
