# AI Test Automation Platform - Backend

FastAPI backend with specialized AI agents for comprehensive test automation.

## Architecture

### Agent System
- **QA Agent**: Specialized in generating test cases from URLs or user stories
- **Test Executor Agent**: Executes test cases with detailed reporting using Playwright
- **POM Agent**: Generates complete Page Object Model frameworks
- **Orchestrator**: Coordinates agent interactions and manages workflows

### Technology Stack
- **FastAPI**: Modern, fast web framework for building APIs
- **MCP (Model Context Protocol)**: Agent framework for AI interactions
- **OpenAI GPT-4**: Large language model for intelligent responses
- **Playwright**: Browser automation for test execution
- **Pydantic**: Data validation and serialization
- **Uvicorn**: ASGI server for production deployment

## Features

### 🤖 Intelligent QA Agent
- Analyzes websites and generates comprehensive test cases
- Parses user stories into actionable test scenarios
- Follows IEEE 829 test documentation standards
- Supports functional, UI, API, and performance testing

### 🧪 Advanced Test Executor
- Executes test cases using Playwright automation
- Provides detailed pass/fail reporting with evidence
- Captures screenshots and performance metrics
- Handles dynamic content and wait strategies

### 🏗️ Complete POM Generator
- Creates full Page Object Model framework structure
- Generates JavaScript/Playwright test architecture
- Includes configuration files and automation scripts
- Follows industry best practices and patterns

## Quick Start

### Prerequisites
- Python 3.8 or higher
- Node.js and npm (for Playwright MCP server)
- OpenAI API key
- Git

### Installation

1. **Clone and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Check dependencies (recommended):**
   ```bash
   python check_dependencies.py
   ```

3. **Create virtual environment:**
   ```bash
   python -m venv myenv
   
   # Windows
   myenv\Scripts\activate
   
   # Linux/Mac
   source myenv/bin/activate
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Set up environment variables:**
   Create a `.env` file:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

6. **Start the server:**
   ```bash
   python start_api.py
   ```

   Server will be available at:
   - API: http://localhost:8000
   - Documentation: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

## API Endpoints

### Health and Status
```http
GET /health
GET /api/agents/status
GET /api/agents/commands
```

### QA Agent (Test Case Generation)
```http
POST /api/chat
Content-Type: application/json

{
  "message": "Generate test cases for https://example.com",
  "agent_type": "qa"
}
```

### Test Executor Agent
```http
POST /api/test-cases/execute
Content-Type: application/json

{
  "testCaseIds": ["tc1", "tc2"],
  "testCases": [
    {
      "id": "tc1",
      "title": "Login Test",
      "description": "Test user login functionality",
      "priority": "High",
      "status": "Ready",
      "steps": ["Navigate to login", "Enter credentials", "Click login"],
      "expectedResult": "User should be logged in"
    }
  ]
}
```

### POM Agent (Framework Generation)
```http
POST /api/pom/generate
Content-Type: application/json

{
  "requirements": "E-commerce website with login, product catalog, and checkout",
  "projectName": "ecommerce-tests"
}
```

## Agent Details

### QA Agent (`agents/qa_agent.py`)
**Specialization**: Test case generation and analysis

**Capabilities**:
- URL analysis with Playwright navigation
- User story parsing and breakdown
- Test case generation following industry standards
- Risk-based testing approach
- Comprehensive coverage analysis

**Input Formats**:
- Website URLs for analysis
- User stories in standard format
- Feature descriptions
- Business requirements

**Output Format**:
```json
{
  "website_analysis": {
    "url": "https://example.com",
    "title": "Example Site",
    "key_features": ["login", "search", "checkout"],
    "user_flows": ["registration", "purchase"]
  },
  "test_cases": [
    {
      "id": "TC001",
      "title": "User Login Validation",
      "category": "functional",
      "priority": "high",
      "preconditions": ["User account exists"],
      "test_steps": [
        {
          "step": 1,
          "action": "Navigate to login page",
          "selector": "[data-testid='login-form']",
          "expected_result": "Login form is displayed"
        }
      ],
      "expected_outcome": "User successfully logs in",
      "test_data": {"username": "test@example.com"}
    }
  ]
}
```

### Test Executor Agent (`agents/test_executor_agent.py`)
**Specialization**: Test case execution and reporting

**Capabilities**:
- Playwright-based test execution
- Screenshot and evidence capture
- Performance metrics collection
- Detailed pass/fail reporting
- Error analysis and debugging

**Execution Flow**:
1. Parse test case JSON structure
2. Set up test environment
3. Execute test steps sequentially
4. Capture evidence at each step
5. Generate comprehensive report

**Output Format**:
```json
{
  "execution_summary": {
    "total_tests": 5,
    "passed": 4,
    "failed": 1,
    "execution_time": "00:02:30",
    "environment": "Chrome 119.0"
  },
  "test_results": [
    {
      "test_id": "TC001",
      "status": "PASS",
      "execution_time": "00:00:15",
      "steps_executed": [
        {
          "step": 1,
          "status": "PASS",
          "actual_result": "Login form displayed",
          "screenshot": "screenshots/step1.png"
        }
      ],
      "performance_metrics": {
        "page_load_time": "1.2s",
        "response_time": "0.3s"
      }
    }
  ]
}
```

### POM Agent (`agents/pom_agent.py`)
**Specialization**: Page Object Model framework generation

**Capabilities**:
- Complete project structure creation
- JavaScript/Playwright integration
- Configuration file generation
- Best practices implementation
- Cross-browser compatibility setup

**Generated Structure**:
```
project-name/
├── pages/              # Page Object classes
├── tests/              # Test files
├── data/               # Test data management
├── utils/              # Utility functions
├── scripts/            # Automation scripts
├── playwright.config.js
├── package.json
└── README.md
```

## Configuration

### Environment Variables
```env
# Required
OPENAI_API_KEY=your_openai_api_key_here

# Optional
API_HOST=0.0.0.0
API_PORT=8000
API_RELOAD=true
NODE_ENV=development
```

### Agent Configuration
Each agent can be configured through the orchestrator:

```python
# Custom agent settings
agent.model = "gpt-4-1106-preview"
agent.temperature = 0.7
agent.max_tokens = 2000
```

## Development

### Project Structure
```
backend/
├── agents/             # AI agent implementations
│   ├── base_agent.py  # Base agent class
│   ├── qa_agent.py    # QA specialist agent
│   ├── test_executor_agent.py # Test execution agent
│   ├── pom_agent.py   # POM generation agent
│   └── orchestrator.py # Agent coordination
├── api/               # FastAPI application
│   └── main.py       # API endpoints and server
├── logs/             # Application logs
├── requirements.txt  # Python dependencies
└── start_api.py     # Server startup script
```

### Adding New Endpoints

1. **Define Pydantic models:**
```python
class NewRequest(BaseModel):
    parameter: str
    optional_param: Optional[int] = None

class NewResponse(BaseModel):
    result: str
    timestamp: datetime
```

2. **Create endpoint:**
```python
@app.post("/api/new-endpoint", response_model=NewResponse)
async def new_endpoint(request: NewRequest):
    # Implementation
    return NewResponse(result="success", timestamp=datetime.now())
```

3. **Add agent integration:**
```python
result = await orchestrator.process_request(request.parameter, "agent_type")
```

### Error Handling

The API implements comprehensive error handling:

```python
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "timestamp": datetime.now().isoformat(),
            "path": str(request.url)
        }
    )
```

### Logging

Structured logging is implemented throughout:

```python
import logging
logger = logging.getLogger(__name__)

logger.info("Processing request", extra={"user_id": user_id})
logger.error("Request failed", extra={"error": str(e)})
```

## Deployment

### Development
```bash
python start_api.py
```

### Production
```bash
uvicorn api.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Docker (Optional)
```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Testing

### Unit Tests
```bash
pytest tests/
```

### API Testing
```bash
# Test health endpoint
curl http://localhost:8000/health

# Test chat endpoint
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Generate test cases for login"}'
```

### Load Testing
```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:8000/health
```

## Monitoring

### Health Checks
The `/health` endpoint provides comprehensive system status:
- Agent initialization status
- OpenAI API connectivity
- System resource usage
- Recent error rates

### Logging
Logs are stored in the `logs/` directory with rotation:
- Application logs: `app.log`
- Error logs: `error.log`
- Agent logs: `agent.log`

## Troubleshooting

### Common Issues

1. **OpenAI API Key Issues**
   ```bash
   # Verify key is set
   echo $OPENAI_API_KEY
   
   # Test API connectivity
   curl -H "Authorization: Bearer $OPENAI_API_KEY" \
        https://api.openai.com/v1/models
   ```

2. **Agent Initialization Failures**
   - Check MCP server configuration
   - Verify Playwright installation
   - Review agent logs for specific errors

3. **Performance Issues**
   - Monitor memory usage during agent operations
   - Check OpenAI API rate limits
   - Review concurrent request handling

### Debug Mode
Enable debug logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## Contributing

1. Follow PEP 8 style guidelines
2. Add type hints to all functions
3. Include comprehensive docstrings
4. Write unit tests for new features
5. Update API documentation

## Security Considerations

- **API Key Protection**: Never commit API keys to version control
- **Input Validation**: All inputs are validated with Pydantic
- **Rate Limiting**: Implement rate limiting for production use
- **CORS Configuration**: Properly configure CORS for frontend domains