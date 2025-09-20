# Playwright MCP Agent System

A sophisticated multi-agent system for automated testing using Playwright and OpenAI's language models. The system consists of 3 specialized AI agents that work together to provide comprehensive testing solutions.

## 🎯 Architecture Overview

The system is built around 3 specialized AI agents:

### 1. 🔍 QA AI Agent
**Purpose**: Generate comprehensive test cases from URLs or user stories following industry QA standards.

**Capabilities**:
- Analyze websites by navigating to URLs using Playwright
- Parse user stories and extract acceptance criteria
- Generate test cases covering functional, UI, API, performance, and security scenarios
- Follow IEEE 829 test documentation standards
- Output structured JSON format for integration with other agents

**Use Cases**:
- `"Generate test cases for https://example.com"`
- `"Create test scenarios for user login functionality"`
- `"Analyze this user story and create comprehensive test cases"`

### 2. 🧪 Test Executor AI Agent
**Purpose**: Execute test cases with precision and provide detailed QA reporting.

**Capabilities**:
- Execute test cases using Playwright MCP server
- Provide PASS/FAIL status with detailed reasoning
- Capture screenshots and evidence at verification points
- Generate comprehensive test reports with metrics
- Handle dynamic waits and error recovery
- Professional defect reporting with reproduction steps

**Use Cases**:
- `"Execute the following test cases: {...}"`
- `"Run tests and provide detailed execution report"`
- `"Verify test scenarios with evidence capture"`

### 3. 🏗️ Page Object Model AI Agent
**Purpose**: Generate complete POM framework structure in JavaScript.

**Capabilities**:
- Create complete directory structure following POM patterns
- Generate page object classes with proper locators and methods
- Create test files, utilities, and configuration files
- Include automation scripts for setup and execution
- Follow JavaScript/Playwright best practices
- Generate production-ready, maintainable code

**Framework Structure**:
```
├── pages/
│   └── [PageName]Page.js
├── tests/
│   └── [test-name].test.js
├── data/
│   └── TestData.js
├── utils/
│   └── TestUtils.js
├── scripts/
│   ├── quick-setup.bat
│   ├── run-parallel.bat
│   ├── run-sequential.bat
│   └── validate-setup.bat
├── playwright.config.js
├── package.json
├── README.md
└── .gitignore
```

**Use Cases**:
- `"Generate POM framework for e-commerce website"`
- `"Create complete test automation structure"`
- `"Generate Playwright framework with all configurations"`

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js (for Playwright)
- OpenAI API key

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd MCP_OpenAI
```

2. **Install Python dependencies**:
```bash
pip install -r requirements.txt
```

3. **Set up environment variables**:
```bash
# Create .env file
echo "OPENAI_API_KEY=your_openai_api_key_here" > .env
```

4. **Install Playwright**:
```bash
npx playwright install
```

### Running the System

```bash
python main.py
```

## 💡 Usage Examples

### Auto-Detection Mode
The system automatically detects which agent to use based on your request:

```bash
# Automatically routes to QA Agent
"Generate test cases for https://github.com"

# Automatically routes to Test Executor Agent  
"Execute test cases with detailed reporting"

# Automatically routes to POM Agent
"Generate complete POM framework structure"

# Automatically routes to Workflow (all agents)
"Create complete testing solution for checkout flow"
```

### Manual Agent Selection
You can specify which agent to use:

```bash
# Option 2 in the menu allows manual agent selection
1. QA Agent - Generate test cases
2. Test Executor Agent - Execute tests  
3. POM Agent - Generate framework
4. Workflow - Complete solution
5. Auto-detect (default)
```

### Workflow Mode
For complete end-to-end solutions, use workflow mode:

```bash
"Create complete testing solution for user registration flow"
```

This will:
1. Generate test cases (QA Agent)
2. Create POM framework (POM Agent)  
3. Prepare test execution environment (Test Executor Agent)

## 🔧 Configuration

### Agent Configuration
Each agent can be configured independently through the `mcp_agent.config.yaml` file:

```yaml
execution_engine: asyncio
logger:
  transports:
  - console
  - file
  level: debug
  progress_display: true
  path_settings:
    path_pattern: logs/mcp-agent-{unique_id}.jsonl
    unique_id: timestamp
    timestamp_format: '%Y%m%d_%H%M%S'
mcp:
  servers:
    playwright:
      command: npx
      args: 
      - '@playwright/mcp@latest'
openai:
  default_model: gpt-4-1106-preview
```

### Model Settings
- Default model: `gpt-4-1106-preview`
- Temperature: `0.7`
- Max tokens: `2000`

## 📊 System Status

Use option 3 in the menu to check system status:
- Agent initialization status
- Available commands
- Execution history
- System health

## 🎯 Command Reference

| Command | Description | Agent |
|---------|-------------|-------|
| `qa` | Generate test cases from URLs/user stories | QA Agent |
| `executor` | Execute test cases with detailed reporting | Test Executor |
| `pom` | Generate complete POM framework | POM Agent |
| `workflow` | Execute complete testing workflow | All Agents |
| `status` | Show system and agent status | System |
| `help` | Show available commands | System |

## 🏗️ Architecture Details

### Base Agent Class
All agents inherit from `BaseAgent` which provides:
- Common initialization and cleanup
- LLM integration with OpenAI
- Playwright MCP server connection
- Error handling and logging
- Message processing pipeline

### Agent Orchestrator
The `AgentOrchestrator` class:
- Routes requests to appropriate agents
- Manages agent lifecycle
- Handles workflow coordination
- Provides system status and monitoring
- Auto-detects agent requirements

### Message Processing Flow
1. User input received
2. Agent type detection (auto or manual)
3. Message preprocessing by specific agent
4. LLM processing with agent-specific instructions
5. Result post-processing and formatting
6. Response delivery to user

## 🔍 Logging and Monitoring

- All agent activities are logged to `logs/` directory
- JSON-formatted logs with timestamps
- Separate log files per session
- Debug level logging for troubleshooting

## 🚨 Error Handling

The system includes comprehensive error handling:
- Agent initialization failures
- API key validation
- Network connectivity issues
- Playwright browser errors
- LLM processing errors
- Graceful degradation and recovery

## 🤝 Contributing

1. Follow the coding patterns in `.cursor/rules/custom-rules.mdc`
2. Maintain clean, simple solutions
3. Avoid code duplication
4. Include proper error handling
5. Add comprehensive documentation

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the logs in `logs/` directory
2. Verify OpenAI API key is set correctly
3. Ensure Playwright is installed and updated
4. Review system status using option 3 in the menu

## 🔄 Version History

- **v2.0.0**: Multi-agent architecture with QA, Test Executor, and POM agents
- **v1.0.0**: Single agent Playwright automation system
