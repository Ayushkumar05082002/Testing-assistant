"""
FastAPI Backend for AI Test Automation Platform
Connects frontend components to specialized AI agents
"""

import asyncio
import json
import logging
import os
from datetime import datetime
from typing import Dict, Any, List, Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from agents.orchestrator import AgentOrchestrator


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global orchestrator instance
orchestrator: Optional[AgentOrchestrator] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifespan - startup and shutdown"""
    global orchestrator
    
    # Startup
    logger.info("🚀 Starting AI Test Automation Platform API...")
    
    # Check for OpenAI API key
    if not os.getenv("OPENAI_API_KEY"):
        logger.warning("⚠️ OPENAI_API_KEY not found in environment variables")
        logger.warning("⚠️ AI agents will not function without OpenAI API key")
    
    orchestrator = AgentOrchestrator()
    
    try:
        await orchestrator.initialize()
        logger.info("✅ All agents initialized successfully!")
    except Exception as e:
        logger.error(f"❌ Failed to initialize agents: {str(e)}")
        raise
    
    yield
    
    # Shutdown
    logger.info("🧹 Shutting down AI Test Automation Platform API...")
    if orchestrator:
        await orchestrator.cleanup()
    logger.info("👋 Shutdown complete!")


# Create FastAPI app with lifespan management
app = FastAPI(
    title="AI Test Automation Platform API",
    description="Backend API for AI-powered test case generation, execution, and POM creation",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:5173", 
        "http://localhost:8080",  # Frontend Vite dev server
        "http://127.0.0.1:3000", 
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8080"   # Frontend Vite dev server
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic Models
class ChatMessage(BaseModel):
    content: str
    role: str = "user"
    timestamp: Optional[datetime] = None


class ChatRequest(BaseModel):
    message: str
    agent_type: Optional[str] = None


class ChatResponse(BaseModel):
    id: str
    content: str
    role: str = "assistant"
    timestamp: datetime
    agent_used: str


class TestCase(BaseModel):
    id: str
    title: str
    description: str
    priority: str = Field(..., pattern="^(Low|Medium|High|Critical)$")
    status: str = Field(..., pattern="^(Draft|Ready|Running|Passed|Failed)$")
    steps: List[str]
    expectedResult: str
    createdAt: Optional[datetime] = None
    executionTime: Optional[int] = None


class TestExecutionRequest(BaseModel):
    testCaseIds: List[str]
    testCases: List[TestCase]


class TestExecutionResponse(BaseModel):
    executionId: str
    status: str
    results: Dict[str, Any]
    timestamp: datetime


class POMGenerationRequest(BaseModel):
    requirements: str
    projectName: Optional[str] = "test-automation-project"


class POMGenerationResponse(BaseModel):
    projectStructure: Dict[str, Any]
    files: Dict[str, str]
    timestamp: datetime


class HealthResponse(BaseModel):
    status: str
    timestamp: datetime
    agents: Dict[str, Any]


# API Endpoints

@app.get("/", response_model=Dict[str, str])
async def root():
    """Root endpoint with API information"""
    return {
        "message": "AI Test Automation Platform API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    global orchestrator
    
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not initialized")
    
    try:
        agent_status = await orchestrator.get_agent_status()
        return HealthResponse(
            status="healthy",
            timestamp=datetime.now(),
            agents=agent_status
        )
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        raise HTTPException(status_code=503, detail=f"Health check failed: {str(e)}")


@app.options("/api/chat")
async def chat_options():
    """Handle CORS preflight requests for chat endpoint"""
    return {"message": "OK"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_ai(request: ChatRequest):
    """
    Chat with AI agents - connects to QA Agent for test case generation
    This endpoint is used by the AIChatPanel component
    """
    global orchestrator
    
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not initialized")
    
    try:
        logger.info(f"Processing chat request: {request.message}")
        
        # Route to QA agent by default for chat interactions
        agent_type = request.agent_type or "qa"
        
        # Process the request through the orchestrator
        result = await orchestrator.process_request(request.message, agent_type)
        
        response = ChatResponse(
            id=f"msg_{int(datetime.now().timestamp() * 1000)}",
            content=result,
            role="assistant",
            timestamp=datetime.now(),
            agent_used=agent_type
        )
        
        logger.info(f"Chat response generated successfully using {agent_type} agent")
        return response
        
    except Exception as e:
        logger.error(f"Chat request failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Chat request failed: {str(e)}")


@app.options("/api/test-cases/execute")
async def execute_test_cases_options():
    """Handle CORS preflight requests for test execution endpoint"""
    return {"message": "OK"}

@app.post("/api/test-cases/execute", response_model=TestExecutionResponse)
async def execute_test_cases(request: TestExecutionRequest, background_tasks: BackgroundTasks):
    """
    Execute test cases - connects to Test Executor Agent
    This endpoint is used by the TestCaseSection component
    """
    global orchestrator
    
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not initialized")
    
    try:
        logger.info(f"Executing {len(request.testCaseIds)} test cases")
        
        # Prepare test cases for execution
        test_cases_to_execute = [
            tc for tc in request.testCases 
            if tc.id in request.testCaseIds
        ]
        
        if not test_cases_to_execute:
            raise HTTPException(status_code=400, detail="No valid test cases found for execution")
        
        # Convert test cases to JSON format for the executor agent
        test_cases_json = {
            "test_cases": [
                {
                    "id": tc.id,
                    "title": tc.title,
                    "description": tc.description,
                    "priority": tc.priority.lower(),
                    "test_steps": [
                        {
                            "step": i + 1,
                            "action": step,
                            "selector": "[data-testid='element']",  # Default selector
                            "expected_result": "Step should complete successfully"
                        }
                        for i, step in enumerate(tc.steps)
                    ],
                    "expected_outcome": tc.expectedResult,
                    "test_data": {}
                }
                for tc in test_cases_to_execute
            ]
        }
        
        execution_id = f"exec_{int(datetime.now().timestamp() * 1000)}"
        
        # Execute through the Test Executor Agent
        execution_message = json.dumps(test_cases_json)
        result = await orchestrator.process_request(execution_message, "executor")
        
        response = TestExecutionResponse(
            executionId=execution_id,
            status="completed",
            results={
                "execution_summary": {
                    "total_tests": len(test_cases_to_execute),
                    "execution_id": execution_id,
                    "timestamp": datetime.now().isoformat()
                },
                "agent_response": result,
                "test_cases": test_cases_json["test_cases"]
            },
            timestamp=datetime.now()
        )
        
        logger.info(f"Test execution completed: {execution_id}")
        return response
        
    except Exception as e:
        logger.error(f"Test execution failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Test execution failed: {str(e)}")


@app.options("/api/pom/generate")
async def generate_pom_options():
    """Handle CORS preflight requests for POM generation endpoint"""
    return {"message": "OK"}

@app.post("/api/pom/generate", response_model=POMGenerationResponse)
async def generate_pom_framework(request: POMGenerationRequest):
    """
    Generate Page Object Model framework - connects to POM Agent
    This endpoint is used by the PageObjectModelEditor component
    """
    global orchestrator
    
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not initialized")
    
    try:
        logger.info(f"Generating POM framework for: {request.requirements}")
        
        # Process through POM Agent
        result = await orchestrator.process_request(request.requirements, "pom")
        
        # Create a structured response
        response = POMGenerationResponse(
            projectStructure={
                "name": request.projectName,
                "type": "playwright-pom-framework",
                "structure": {
                    "pages": "Page Object classes",
                    "tests": "Test files using page objects",
                    "data": "Test data management",
                    "utils": "Utility functions",
                    "scripts": "Automation scripts",
                    "config": "Configuration files"
                }
            },
            files={
                "framework_content": result,
                "generated_at": datetime.now().isoformat(),
                "requirements": request.requirements
            },
            timestamp=datetime.now()
        )
        
        logger.info("POM framework generated successfully")
        return response
        
    except Exception as e:
        logger.error(f"POM generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"POM generation failed: {str(e)}")


@app.get("/api/agents/status")
async def get_agents_status():
    """Get status of all agents"""
    global orchestrator
    
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not initialized")
    
    try:
        status = await orchestrator.get_agent_status()
        return {
            "status": "success",
            "data": status,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to get agent status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get agent status: {str(e)}")


@app.get("/api/agents/commands")
async def get_available_commands():
    """Get available commands and usage examples"""
    global orchestrator
    
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not initialized")
    
    try:
        commands = orchestrator.get_available_commands()
        examples = orchestrator.get_usage_examples()
        
        return {
            "status": "success",
            "data": {
                "commands": commands,
                "examples": examples
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to get commands: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get commands: {str(e)}")


# Error handlers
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


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": str(exc),
            "timestamp": datetime.now().isoformat(),
            "path": str(request.url)
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "api.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
