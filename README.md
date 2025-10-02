# AI Test Automation Platform

A comprehensive test automation platform powered by specialized AI agents for test case generation, execution, and Page Object Model creation.

## Architecture Overview

### Backend (FastAPI + AI Agents)
- **QA Agent**: Generates comprehensive test cases from URLs or user stories
- **Test Executor Agent**: Executes test cases with detailed reporting
- **POM Agent**: Creates complete Page Object Model frameworks
- **Orchestrator**: Coordinates between agents and manages workflows

### Frontend (React + TypeScript)
- **AI Chat Panel**: Interface for interacting with QA Agent
- **Test Case Section**: Manages and executes test cases via Test Executor Agent
- **Page Object Model Editor**: Generates POM frameworks via POM Agent

## Features

### 🤖 AI-Powered Test Generation
- Generate test cases from website URLs
- Create test scenarios from user stories
- Industry-standard QA practices
- Comprehensive test coverage

### 🧪 Intelligent Test Execution
- Execute test cases with Playwright
- Detailed pass/fail reporting
- Screenshot and evidence capture
- Performance metrics

### 🏗️ Complete POM Framework Generation
- Full project structure creation
- JavaScript/Playwright integration
- Configuration files and scripts
- Best practices implementation

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- OpenAI API Key

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv myenv
   # Windows
   myenv\Scripts\activate
   # Linux/Mac
   source myenv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   Create a `.env` file in the backend directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

5. **Start the API server:**
   ```bash
   python start_api.py
   ```

   The API will be available at: http://localhost:8000
   API documentation at: http://localhost:8000/docs

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   
   **Option A - Command Prompt (Recommended for Windows):**
   ```cmd
   npm install
   ```
   
   **Option B - PowerShell (if execution policy allows):**
   ```powershell
   npm install
   ```
   
   **Option C - PowerShell with bypass (if Option B fails):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File ../install-frontend.ps1
   ```
   
   **Option D - Use provided batch file:**
   Double-click `install-frontend.bat` in the root directory

3. **Start the development server:**
   ```bash
   npm run dev
   ```

#### Troubleshooting TypeScript Errors

If you see TypeScript errors like "Cannot find module 'react'", this means dependencies haven't been installed:

1. **Install dependencies** using one of the methods above
2. **Restart your IDE** (VS Code, etc.)
3. **Reload TypeScript service** in VS Code: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

See `TYPESCRIPT_FIXES.md` for detailed troubleshooting steps.

   The frontend will be available at: http://localhost:5173

### Combined Development

To run both frontend and backend simultaneously:

```bash
cd frontend
npm run dev:api
```

## API Endpoints

### Health Check
- `GET /health` - Check API and agent status

### Chat with AI (QA Agent)
- `POST /api/chat` - Generate test cases through conversation

### Test Execution (Test Executor Agent)  
- `POST /api/test-cases/execute` - Execute test cases with detailed results

### POM Generation (POM Agent)
- `POST /api/pom/generate` - Generate complete POM framework

### Agent Management
- `GET /api/agents/status` - Get status of all agents
- `GET /api/agents/commands` - Get available commands and examples

## Usage Examples

### 1. Generate Test Cases from URL
```bash
curl -X POST "http://localhost:8000/api/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Generate test cases for https://example.com",
    "agent_type": "qa"
  }'
```

### 2. Execute Test Cases
```bash
curl -X POST "http://localhost:8000/api/test-cases/execute" \
  -H "Content-Type: application/json" \
  -d '{
    "testCaseIds": ["tc1", "tc2"],
    "testCases": [...]
  }'
```

### 3. Generate POM Framework
```bash
curl -X POST "http://localhost:8000/api/pom/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "requirements": "E-commerce website with login, product catalog, and checkout",
    "projectName": "ecommerce-tests"
  }'
```

## Component Connections

### AI Chat Panel ↔ QA Agent
- **Purpose**: Generate test cases from natural language descriptions
- **Connection**: `/api/chat` endpoint with `agent_type: "qa"`
- **Features**: URL analysis, user story parsing, comprehensive test scenarios

### Test Case Section ↔ Test Executor Agent
- **Purpose**: Execute test cases and provide detailed results
- **Connection**: `/api/test-cases/execute` endpoint
- **Features**: Playwright execution, pass/fail reporting, evidence capture

### Page Object Model Editor ↔ POM Agent
- **Purpose**: Generate complete POM framework structures
- **Connection**: `/api/pom/generate` endpoint
- **Features**: Full project generation, configuration files, best practices

## Development

### Backend Development
- FastAPI with automatic OpenAPI documentation
- Async/await patterns for better performance
- Comprehensive error handling and logging
- Agent orchestration and lifecycle management

### Frontend Development
- React with TypeScript for type safety
- Tailwind CSS with custom design system
- Component-based architecture
- Real-time API integration

### Code Quality
- ESLint and TypeScript for frontend
- Python type hints and error handling
- Comprehensive error messages and user feedback
- Clean, maintainable code structure

## Environment Variables

### Backend (.env)
```env
OPENAI_API_KEY=your_openai_api_key_here
API_HOST=0.0.0.0
API_PORT=8000
API_RELOAD=true
NODE_ENV=development
```

### Frontend (.env.development)
```env
VITE_API_BASE_URL=http://localhost:8000
```

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Ensure backend is running on port 8000
   - Check OPENAI_API_KEY is set correctly
   - Verify CORS settings allow frontend origin

2. **Agent Initialization Failed**
   - Check OpenAI API key validity
   - Ensure all dependencies are installed
   - Check network connectivity

3. **Test Execution Errors**
   - Verify test case format is correct
   - Check Playwright installation
   - Ensure target URLs are accessible

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the API documentation at `/docs`
- Review the troubleshooting section
- Create an issue in the repository
