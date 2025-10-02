import asyncio
import os
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from dotenv import load_dotenv

from mcp_agent.app import MCPApp
from mcp_agent.agents.agent import Agent
from mcp_agent.workflows.llm.augmented_llm_openai import OpenAIAugmentedLLM
from mcp_agent.workflows.llm.augmented_llm import RequestParams


class BaseAgent(ABC):
    """Base class for all specialized AI agents"""
    
    def __init__(self, name: str, instruction: str):
        load_dotenv()
        
        self.name = name
        self.instruction = instruction
        self.mcp_app = MCPApp(name=f"{name}_agent")
        self.mcp_context = None
        self.mcp_agent_app = None
        self.agent = None
        self.llm = None
        self.initialized = False
        
        # Default LLM settings
        self.model = "gpt-4-1106-preview"
        self.temperature = 0.7
        self.max_tokens = 2000
    
    async def initialize(self):
        """Initialize the agent and its components"""
        if not self.initialized:
            try:
                print(f"🚀 Initializing {self.name} Agent...")
                
                # Create context manager
                self.mcp_context = self.mcp_app.run()
                self.mcp_agent_app = await self.mcp_context.__aenter__()
                
                # Create and initialize agent
                # Try with playwright first, fallback to no servers if it fails
                try:
                    self.agent = Agent(
                        name=self.name,
                        instruction=self.instruction,
                        server_names=["playwright"]
                    )
                except Exception as playwright_error:
                    print(f"⚠️ Playwright MCP server not available for {self.name}, continuing without browser automation tools: {str(playwright_error)}")
                    self.agent = Agent(
                        name=self.name,
                        instruction=self.instruction,
                        server_names=[]
                    )
                
                # Initialize agent and attach LLM
                await self.agent.initialize()
                self.llm = await self.agent.attach_llm(OpenAIAugmentedLLM)
                
                # List available tools
                logger = self.mcp_agent_app.logger
                tools = await self.agent.list_tools()
                logger.info(f"{self.name} tools available:", data=tools)
                
                self.initialized = True
                print(f"✅ {self.name} Agent initialized successfully!")
                
            except Exception as e:
                print(f"❌ Error during {self.name} agent initialization: {str(e)}")
                return False
        return True
    
    async def execute(self, message: str, **kwargs) -> str:
        """Execute a command using the agent"""
        if not os.getenv("OPENAI_API_KEY"):
            return "❌ Error: OpenAI API key not provided. Please set OPENAI_API_KEY in your environment."
        
        try:
            # Ensure agent is initialized
            if not await self.initialize():
                return f"❌ Failed to initialize {self.name} agent"
            
            print(f"🔄 {self.name} Agent processing: {message}")
            
            # Process the message through the specific agent logic
            processed_message = await self.process_message(message, **kwargs)
            
            # Generate response
            result = await self.llm.generate_str(
                message=processed_message,
                request_params=RequestParams(
                    use_history=True,
                    temperature=self.temperature,
                    max_tokens=self.max_tokens,
                    frequency_penalty=0.3,
                    presence_penalty=0.3,
                    model=self.model
                )
            )
            
            # Post-process the result
            return await self.post_process_result(result, **kwargs)
            
        except Exception as e:
            return f"❌ {self.name} Agent Error: {str(e)}"
    
    @abstractmethod
    async def process_message(self, message: str, **kwargs) -> str:
        """Process the incoming message according to agent's specialty"""
        pass
    
    async def post_process_result(self, result: str, **kwargs) -> str:
        """Post-process the result before returning"""
        return result
    
    async def cleanup(self):
        """Cleanup resources"""
        if self.mcp_context:
            try:
                await self.mcp_context.__aexit__(None, None, None)
                print(f"🧹 {self.name} Agent cleanup completed")
            except Exception as e:
                print(f"⚠️ {self.name} Agent cleanup warning: {str(e)}")
