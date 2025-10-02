#!/usr/bin/env python3
"""
Dependency checker for AI Test Automation Platform
Checks for required dependencies and provides installation instructions
"""

import subprocess
import sys
import os
from pathlib import Path

def check_command(command, name):
    """Check if a command is available"""
    try:
        result = subprocess.run([command, '--version'], 
                              capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            print(f"✅ {name} is available: {result.stdout.strip()}")
            return True
        else:
            print(f"❌ {name} command failed: {result.stderr.strip()}")
            return False
    except (subprocess.TimeoutExpired, FileNotFoundError, subprocess.SubprocessError):
        print(f"❌ {name} is not installed or not in PATH")
        return False

def check_python_packages():
    """Check if required Python packages are installed"""
    required_packages = [
        'fastapi', 'uvicorn', 'mcp_agent', 'openai', 
        'python-dotenv', 'pydantic', 'httpx'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"✅ Python package '{package}' is installed")
        except ImportError:
            print(f"❌ Python package '{package}' is missing")
            missing_packages.append(package)
    
    return missing_packages

def check_openai_key():
    """Check if OpenAI API key is set"""
    api_key = os.getenv('OPENAI_API_KEY')
    if api_key:
        print(f"✅ OPENAI_API_KEY is set (length: {len(api_key)} characters)")
        return True
    else:
        print("❌ OPENAI_API_KEY environment variable is not set")
        return False

def main():
    """Main dependency check function"""
    print("🔍 Checking AI Test Automation Platform Dependencies...")
    print("=" * 60)
    
    all_good = True
    
    # Check Node.js and npm
    print("\n📦 Checking Node.js and npm...")
    node_ok = check_command('node', 'Node.js')
    npm_ok = check_command('npm', 'npm')
    
    if not node_ok or not npm_ok:
        all_good = False
        print("\n💡 To install Node.js and npm:")
        print("   - Windows: Download from https://nodejs.org/")
        print("   - macOS: brew install node")
        print("   - Ubuntu/Debian: sudo apt install nodejs npm")
        print("   - Or use Node Version Manager (nvm)")
    
    # Check Python packages
    print("\n🐍 Checking Python packages...")
    missing_packages = check_python_packages()
    
    if missing_packages:
        all_good = False
        print(f"\n💡 To install missing Python packages:")
        print(f"   pip install {' '.join(missing_packages)}")
        print("   Or run: pip install -r requirements.txt")
    
    # Check OpenAI API key
    print("\n🔑 Checking OpenAI API key...")
    openai_ok = check_openai_key()
    
    if not openai_ok:
        all_good = False
        print("\n💡 To set OpenAI API key:")
        print("   - Create a .env file in the backend directory")
        print("   - Add: OPENAI_API_KEY=your_api_key_here")
        print("   - Or set as environment variable")
    
    # Check playwright MCP package availability
    print("\n🎭 Checking Playwright MCP package...")
    if node_ok and npm_ok:
        try:
            result = subprocess.run(['npx', '@playwright/mcp@latest', '--help'], 
                                  capture_output=True, text=True, timeout=30)
            if result.returncode == 0:
                print("✅ Playwright MCP package is available")
            else:
                print("⚠️ Playwright MCP package may need to be installed")
                print("   It will be installed automatically on first use")
        except (subprocess.TimeoutExpired, subprocess.SubprocessError):
            print("⚠️ Could not verify Playwright MCP package")
            print("   It will be installed automatically on first use")
    else:
        print("❌ Cannot check Playwright MCP package (Node.js/npm not available)")
        all_good = False
    
    # Summary
    print("\n" + "=" * 60)
    if all_good:
        print("🎉 All dependencies are satisfied!")
        print("✅ You can start the API server with: python start_api.py")
    else:
        print("⚠️ Some dependencies are missing or not configured")
        print("📋 Please follow the installation instructions above")
        print("🔄 Run this script again after installing dependencies")
    
    return 0 if all_good else 1

if __name__ == "__main__":
    sys.exit(main())
