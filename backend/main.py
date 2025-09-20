import asyncio
import os
import json
from textwrap import dedent
from dotenv import load_dotenv

from agents.orchestrator import AgentOrchestrator

class PlaywrightMCPAgentSystem:
    def __init__(self):
        # Load environment variables
        load_dotenv()
        
        # Initialize orchestrator
        self.orchestrator = AgentOrchestrator()
        self.initialized = False
        
    async def setup_system(self):
        """Initialize the agent system"""
        if not self.initialized:
            try:
                print("🚀 Initializing Playwright MCP Agent System...")
                
                # Initialize the orchestrator (which initializes all agents)
                await self.orchestrator.initialize()
                
                self.initialized = True
                print("✅ Agent System initialized successfully!")
                
            except Exception as e:
                print(f"❌ Error during system initialization: {str(e)}")
                return False
        return True
    
    async def run_command(self, message, agent_type=None):
        """Execute a command using the appropriate agent"""
        if not os.getenv("OPENAI_API_KEY"):
            return "❌ Error: OpenAI API key not provided. Please set OPENAI_API_KEY in your environment."
        
        try:
            # Ensure system is initialized
            if not await self.setup_system():
                return "❌ Failed to initialize agent system"
            
            print(f"🔄 Processing command: {message}")
            
            # Route to appropriate agent through orchestrator
            result = await self.orchestrator.process_request(message, agent_type)
            return result
            
        except Exception as e:
            return f"❌ System Error: {str(e)}"
    
    async def cleanup(self):
        """Cleanup resources"""
        try:
            await self.orchestrator.cleanup()
            print("🧹 System cleanup completed")
        except Exception as e:
            print(f"⚠️ Cleanup warning: {str(e)}")
    
    async def get_system_status(self):
        """Get status of all agents in the system"""
        return await self.orchestrator.get_agent_status()
    
    def get_available_commands(self):
        """Get available commands and usage examples"""
        return self.orchestrator.get_available_commands()
    
    def get_usage_examples(self):
        """Get usage examples for different agent types"""
        return self.orchestrator.get_usage_examples()

def print_welcome():
    """Print welcome message and usage examples"""
    print("""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    🎯 Playwright MCP Agent System                           ║
║                      3 Specialized AI Agents                                ║
╚══════════════════════════════════════════════════════════════════════════════╝

Welcome to the Playwright MCP Agent System! This system includes 3 specialized agents:

🔍 QA AI Agent:
  • Generate test cases from URLs or user stories
  • Follow industry QA standards
  • Create comprehensive test scenarios

🧪 Test Executor AI Agent:
  • Execute test cases with detailed reporting
  • Provide PASS/FAIL status with evidence
  • Generate professional QA reports

🏗️ Page Object Model AI Agent:
  • Generate complete POM framework structure
  • Create JavaScript/Playwright test architecture
  • Include all necessary configuration files

📋 Example commands:
  • "Generate test cases for https://example.com"
  • "Create test scenarios for user login functionality"
  • "Execute test cases: {...}"
  • "Generate POM framework for e-commerce site"
  • "Create complete testing solution for checkout flow"

💡 Tips:
  • The system auto-detects which agent to use
  • You can specify agent type: qa, executor, pom, workflow
  • Use 'workflow' for complete end-to-end solutions
  • Make sure you have your OpenAI API key set

═══════════════════════════════════════════════════════════════════════════════
""")

def get_user_input():
    """Get command input from user"""
    print("💬 Enter your command (or 'quit' to exit):")
    return input(">>> ").strip()

def show_agent_menu():
    """Show agent selection menu"""
    print("\n🎯 Select Agent Type:")
    print("  1. QA Agent - Generate test cases")
    print("  2. Test Executor Agent - Execute tests")
    print("  3. POM Agent - Generate framework")
    print("  4. Workflow - Complete solution")
    print("  5. Auto-detect (default)")
    
    choice = input("\nSelect agent (1-5) [default: 5]: ").strip()
    
    agent_map = {
        "1": "qa",
        "2": "executor", 
        "3": "pom",
        "4": "workflow",
        "5": None
    }
    
    return agent_map.get(choice, None)

def show_system_status(agent_system):
    """Show system status"""
    print("\n📊 System Status:")
    print("=" * 50)
    
    try:
        # This would need to be called in async context
        print("System initialized:", agent_system.initialized)
        print("Available commands:", list(agent_system.get_available_commands().keys()))
        print("Usage examples available:", len(agent_system.get_usage_examples()))
    except Exception as e:
        print(f"Error getting status: {str(e)}")
    
    print("=" * 50)

async def main():
    """Main application loop"""
    agent_system = PlaywrightMCPAgentSystem()
    
    try:
        print_welcome()
        
        while True:
            print("\n" + "═" * 80)
            print("Options:")
            print("  1. Run a command")
            print("  2. Select specific agent")
            print("  3. Show system status")
            print("  4. Show usage examples")
            print("  5. Quit")
            
            choice = input("\nSelect option (1-5): ").strip()
            
            if choice == "1":
                command = get_user_input()
                
                if command.lower() in ['quit', 'exit', 'q']:
                    break
                
                if not command:
                    print("⚠️ Please enter a command")
                    continue
                
                print(f"\n🔄 Executing: {command}")
                print("-" * 60)
                
                result = await agent_system.run_command(command)
                
                print("\n📄 Response:")
                print("=" * 60)
                print(result)
                print("=" * 60)
            
            elif choice == "2":
                agent_type = show_agent_menu()
                command = get_user_input()
                
                if command.lower() in ['quit', 'exit', 'q']:
                    break
                
                if not command:
                    print("⚠️ Please enter a command")
                    continue
                
                print(f"\n🔄 Executing with {agent_type or 'auto-detect'}: {command}")
                print("-" * 60)
                
                result = await agent_system.run_command(command, agent_type)
                
                print("\n📄 Response:")
                print("=" * 60)
                print(result)
                print("=" * 60)
            
            elif choice == "3":
                show_system_status(agent_system)
                try:
                    status = await agent_system.get_system_status()
                    print("\nDetailed Status:")
                    print(json.dumps(status, indent=2))
                except Exception as e:
                    print(f"Error getting detailed status: {str(e)}")
            
            elif choice == "4":
                print("\n📋 Usage Examples:")
                examples = agent_system.get_usage_examples()
                for i, example in enumerate(examples, 1):
                    print(f"  {i}. {example}")
                
                commands = agent_system.get_available_commands()
                print("\n🎯 Available Commands:")
                for cmd, desc in commands.items():
                    print(f"  • {cmd}: {desc}")
            
            elif choice == "5" or choice.lower() in ['quit', 'exit', 'q']:
                break
            
            else:
                print("⚠️ Invalid option. Please select 1-5.")
    
    except KeyboardInterrupt:
        print("\n\n⚠️ Interrupted by user")
    
    except Exception as e:
        print(f"\n❌ Unexpected error: {str(e)}")
    
    finally:
        print("\n🧹 Cleaning up...")
        await agent_system.cleanup()
        print("👋 Goodbye!")

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n👋 Goodbye!")
    except Exception as e:
        print(f"❌ Fatal error: {str(e)}")