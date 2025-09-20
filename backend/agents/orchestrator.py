import asyncio
import json
from typing import Dict, Any, Optional
from .qa_agent import QAAgent
from .test_executor_agent import TestExecutorAgent
from .pom_agent import POMAgent


class AgentOrchestrator:
    """Main orchestrator that coordinates between the 3 specialized AI agents"""
    
    def __init__(self):
        self.qa_agent = QAAgent()
        self.test_executor_agent = TestExecutorAgent()
        self.pom_agent = POMAgent()
        self.initialized = False
    
    async def initialize(self):
        """Initialize all agents"""
        if not self.initialized:
            print("🚀 Initializing Agent Orchestrator...")
            
            # Initialize all agents in parallel for better performance
            await asyncio.gather(
                self.qa_agent.initialize(),
                self.test_executor_agent.initialize(),
                self.pom_agent.initialize()
            )
            
            self.initialized = True
            print("✅ All agents initialized successfully!")
    
    async def process_request(self, message: str, agent_type: Optional[str] = None) -> str:
        """Process request and route to appropriate agent(s)"""
        
        # Ensure all agents are initialized
        await self.initialize()
        
        # Auto-detect agent type if not specified
        if not agent_type:
            agent_type = self._detect_agent_type(message)
        
        print(f"🎯 Routing request to: {agent_type.upper()} Agent")
        
        if agent_type == "qa":
            return await self._handle_qa_request(message)
        elif agent_type == "executor":
            return await self._handle_executor_request(message)
        elif agent_type == "pom":
            return await self._handle_pom_request(message)
        elif agent_type == "workflow":
            return await self._handle_workflow_request(message)
        else:
            return await self._handle_general_request(message)
    
    def _detect_agent_type(self, message: str) -> str:
        """Auto-detect which agent should handle the request"""
        message_lower = message.lower()
        
        # QA Agent keywords
        qa_keywords = [
            "test case", "test cases", "generate test", "qa", "quality assurance",
            "user story", "acceptance criteria", "test scenario", "test plan",
            "http://", "https://", "website", "url", "site"
        ]
        
        # Test Executor keywords
        executor_keywords = [
            "execute test", "run test", "test execution", "test result",
            "pass", "fail", "status", "execute", "run", "verify"
        ]
        
        # POM Agent keywords
        pom_keywords = [
            "page object", "pom", "framework", "structure", "generate framework",
            "page object model", "playwright framework", "test framework"
        ]
        
        # Workflow keywords (multiple agents)
        workflow_keywords = [
            "complete workflow", "end to end", "full process", "generate and execute",
            "create framework and test", "complete testing solution"
        ]
        
        # Check for workflow first (highest priority)
        if any(keyword in message_lower for keyword in workflow_keywords):
            return "workflow"
        
        # Check for specific agent keywords
        if any(keyword in message_lower for keyword in pom_keywords):
            return "pom"
        elif any(keyword in message_lower for keyword in executor_keywords):
            return "executor"
        elif any(keyword in message_lower for keyword in qa_keywords):
            return "qa"
        
        # Default to QA agent for general requests
        return "qa"
    
    async def _handle_qa_request(self, message: str) -> str:
        """Handle QA agent requests"""
        return await self.qa_agent.execute(message)
    
    async def _handle_executor_request(self, message: str) -> str:
        """Handle Test Executor agent requests"""
        return await self.test_executor_agent.execute(message)
    
    async def _handle_pom_request(self, message: str) -> str:
        """Handle POM agent requests"""
        return await self.pom_agent.execute(message)
    
    async def _handle_workflow_request(self, message: str) -> str:
        """Handle complete workflow requests involving multiple agents"""
        workflow_result = {
            "workflow_type": "complete_testing_solution",
            "steps": [],
            "results": {}
        }
        
        try:
            print("🔄 Starting Complete Testing Workflow...")
            
            # Step 1: Generate test cases with QA Agent
            print("📋 Step 1: Generating test cases...")
            qa_result = await self.qa_agent.execute(message)
            workflow_result["steps"].append("test_case_generation")
            workflow_result["results"]["qa_result"] = qa_result
            
            # Step 2: Generate POM framework
            print("🏗️ Step 2: Generating POM framework...")
            pom_message = f"Generate complete POM framework for: {message}"
            pom_result = await self.pom_agent.execute(pom_message)
            workflow_result["steps"].append("pom_generation")
            workflow_result["results"]["pom_result"] = pom_result
            
            # Step 3: Execute tests (if test cases are available)
            print("🧪 Step 3: Preparing test execution...")
            executor_message = f"Prepare test execution environment for the generated test cases and framework. Original request: {message}"
            executor_result = await self.test_executor_agent.execute(executor_message)
            workflow_result["steps"].append("test_execution_prep")
            workflow_result["results"]["executor_result"] = executor_result
            
            # Generate comprehensive workflow summary
            summary = self._generate_workflow_summary(workflow_result)
            
            return f"""
🎉 Complete Testing Workflow Completed!

{summary}

📋 QA Agent Results:
{qa_result}

🏗️ POM Agent Results:
{pom_result}

🧪 Test Executor Results:
{executor_result}

✅ Workflow Status: Complete
🕒 All agents executed successfully
📊 Ready for implementation and testing
            """
            
        except Exception as e:
            return f"❌ Workflow Error: {str(e)}\n\nPartial Results:\n{json.dumps(workflow_result, indent=2)}"
    
    async def _handle_general_request(self, message: str) -> str:
        """Handle general requests by routing to the most appropriate agent"""
        # Default to QA agent for general testing requests
        return await self._handle_qa_request(message)
    
    def _generate_workflow_summary(self, workflow_result: Dict[str, Any]) -> str:
        """Generate a summary of the workflow execution"""
        steps_completed = len(workflow_result["steps"])
        
        summary = f"""
📊 Workflow Summary:
   • Type: {workflow_result["workflow_type"]}
   • Steps Completed: {steps_completed}/3
   • Status: {'✅ Complete' if steps_completed == 3 else '⚠️ Partial'}
   
🔄 Execution Flow:
   1. {'✅' if 'test_case_generation' in workflow_result['steps'] else '❌'} Test Case Generation (QA Agent)
   2. {'✅' if 'pom_generation' in workflow_result['steps'] else '❌'} POM Framework Generation (POM Agent)
   3. {'✅' if 'test_execution_prep' in workflow_result['steps'] else '❌'} Test Execution Preparation (Test Executor Agent)
        """
        
        return summary
    
    async def get_agent_status(self) -> Dict[str, Any]:
        """Get status of all agents"""
        return {
            "orchestrator_initialized": self.initialized,
            "agents": {
                "qa_agent": {
                    "initialized": self.qa_agent.initialized,
                    "name": self.qa_agent.name
                },
                "test_executor_agent": {
                    "initialized": self.test_executor_agent.initialized,
                    "name": self.test_executor_agent.name,
                    "execution_history_count": len(self.test_executor_agent.execution_history)
                },
                "pom_agent": {
                    "initialized": self.pom_agent.initialized,
                    "name": self.pom_agent.name
                }
            }
        }
    
    async def cleanup(self):
        """Cleanup all agents"""
        print("🧹 Cleaning up all agents...")
        
        await asyncio.gather(
            self.qa_agent.cleanup(),
            self.test_executor_agent.cleanup(),
            self.pom_agent.cleanup(),
            return_exceptions=True
        )
        
        print("✅ All agents cleaned up successfully!")
    
    def get_available_commands(self) -> Dict[str, str]:
        """Get list of available commands and their descriptions"""
        return {
            "qa": "Generate test cases from URLs or user stories using QA Agent",
            "executor": "Execute test cases and provide detailed results using Test Executor Agent",
            "pom": "Generate complete Page Object Model framework using POM Agent",
            "workflow": "Execute complete testing workflow using all agents",
            "status": "Get status of all agents",
            "help": "Show available commands and usage examples"
        }
    
    def get_usage_examples(self) -> list[str]:
        """Get usage examples for different agent types"""
        return [
            "QA Agent: 'Generate test cases for https://example.com'",
            "QA Agent: 'Create test scenarios for user login functionality'",
            "Test Executor: 'Execute the following test cases: {...}'",
            "POM Agent: 'Generate complete POM framework for e-commerce website'",
            "Workflow: 'Create complete testing solution for product checkout flow'",
            "Status: 'Show agent status'",
            "Help: 'Show available commands'"
        ]
