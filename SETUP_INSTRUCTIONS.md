# Complete Setup Instructions

## 🚨 Current Issue: TypeScript Errors

You're seeing TypeScript errors because the frontend dependencies haven't been installed yet. This is normal and expected for a fresh setup.

## 🔧 Quick Fix

### Method 1: Automated Setup (Recommended)
```bash
python setup.py
```

### Method 2: Manual Frontend Setup

#### For Windows Users:

**Option A: Command Prompt (Recommended)**
1. Open **Command Prompt** (not PowerShell)
2. Navigate to the project:
   ```cmd
   cd C:\testing-assistant\frontend
   npm install
   ```

**Option B: Use Batch File**
1. Double-click `install-frontend.bat` in the root directory

**Option C: PowerShell with Bypass**
1. Right-click on `install-frontend.ps1` → "Run with PowerShell"
2. Or run: `powershell -ExecutionPolicy Bypass -File install-frontend.ps1`

#### For Linux/Mac Users:
```bash
cd frontend
npm install
```

## 🎯 What This Fixes

After installing dependencies, all these TypeScript errors will be resolved:

✅ `Cannot find module 'react'`  
✅ `Cannot find module 'lucide-react'`  
✅ `Cannot find module '@monaco-editor/react'`  
✅ `This JSX tag requires the module path 'react/jsx-runtime'`  
✅ Badge component prop issues  
✅ All other module resolution errors  

## 🚀 Complete Setup Process

### 1. Backend Setup
```bash
cd backend
python -m venv myenv

# Windows
myenv\Scripts\activate

# Linux/Mac  
source myenv/bin/activate

pip install -r requirements.txt
```

Create `.env` file in backend directory:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

### 3. Start the Application

**Option A: Start Both Together**
```bash
cd frontend
npm run dev:api
```

**Option B: Start Separately**

Terminal 1 (Backend):
```bash
cd backend
# Activate virtual environment first
python start_api.py
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

## 🌐 Access Points

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000  
- **API Docs**: http://localhost:8000/docs

## 🔍 Verification Steps

1. **Check dependencies installed**:
   ```bash
   cd frontend
   ls node_modules  # Should show installed packages
   ```

2. **Restart your IDE** (VS Code, etc.)

3. **Reload TypeScript service**:
   - VS Code: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

4. **Verify no TypeScript errors** in your IDE

5. **Start development server**:
   ```bash
   npm run dev
   ```

## 🛠️ Troubleshooting

### If npm install still fails:

1. **Check Node.js version**:
   ```bash
   node --version  # Should be 16+
   npm --version
   ```

2. **Clear npm cache**:
   ```bash
   npm cache clean --force
   ```

3. **Delete and reinstall**:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### If PowerShell execution policy blocks npm:

1. **Use Command Prompt instead**
2. **Or fix execution policy**:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

### If TypeScript errors persist after installation:

1. **Restart IDE completely**
2. **Clear TypeScript cache**
3. **Verify all packages installed**:
   ```bash
   npm list react @types/react lucide-react
   ```

## 📋 Expected Behavior

After successful setup:

✅ No TypeScript errors in IDE  
✅ Frontend starts without issues  
✅ Backend API responds at http://localhost:8000  
✅ All three components work:
- AI Chat Panel connects to QA Agent
- Test Case Section connects to Test Executor Agent  
- POM Editor connects to POM Agent

## 🎉 Success Indicators

You'll know setup is complete when:

1. **No red TypeScript errors** in your IDE
2. **Frontend starts successfully** with `npm run dev`
3. **Backend API is accessible** at http://localhost:8000/health
4. **All imports resolve** without module errors
5. **Components render** without JSX runtime errors

## 📞 Need Help?

If you continue to see issues:

1. Check `TYPESCRIPT_FIXES.md` for detailed troubleshooting
2. Ensure you're using Node.js 16+ and Python 3.8+
3. Try the automated setup: `python setup.py`
4. Use Command Prompt instead of PowerShell on Windows
