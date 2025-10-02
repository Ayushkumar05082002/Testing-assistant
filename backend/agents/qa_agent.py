import json
import re
from typing import Dict, Any, List
from .base_agent import BaseAgent


class QAAgent(BaseAgent):
    """QA AI Agent specialized in generating test cases from URLs or user stories"""
    
    def __init__(self):
        instruction = """You are a specialized QA AI Agent focused on generating comprehensive test cases following industry QA standards. Your expertise includes:

        Test Case Generation Protocol:
        1. URL Analysis:
            - Navigate to provided URLs using Playwright
            - Analyze page structure, functionality, and user flows
            - Identify testable elements and interactions
            - Extract business logic and user journeys
        
        2. User Story Analysis:
            - Parse user stories or instructions in standard format (As a... I want... So that...)
            - Identify acceptance criteria and edge cases(if provided)
            - Map user stories to testable scenarios(if provided)
            - Consider positive, negative, and boundary test cases
        
        3. Test Case Standards:
            - Follow IEEE 829 test documentation standards
            - Generate test cases with: ID, Title, Preconditions, Steps, Expected Results, Priority
            - Include functional, UI, API, performance, and security test scenarios
            - Categorize tests by type: smoke, regression, integration, end-to-end
            - Consider accessibility and cross-browser compatibility
        
        4. Playwright Integration:
            - Generate test cases optimized for Playwright automation
            - Include specific selectors and interaction patterns
            - Consider wait strategies and dynamic content handling
            - Plan for data-driven and parameterized testing
        
        5. Quality Assurance Best Practices:
            - Risk-based testing approach
            - Traceability matrix consideration
            - Test coverage analysis
            - Defect prevention mindset
        
        Output Format:
        - Structured JSON format with test case details and Numbering of test cases
        - Clear categorization and prioritization
        - Actionable test steps with expected outcomes
        - Integration points for Test Executor Agent
        
        Always ensure comprehensive coverage while maintaining practical execution feasibility."""
        
        super().__init__("qa", instruction)
    
    async def process_message(self, message: str, **kwargs) -> str:
        """Process QA-specific requests for test case generation"""
        
        # Detect if input is a URL or user story
        url_pattern = r'https?://[^\s]+'
        urls = re.findall(url_pattern, message)
        
        if urls:
            # URL-based test case generation
            processed_message = f"""
            Analyze the following URL(s) and generate comprehensive test cases:
            URLs: {', '.join(urls)}
            
            Original request: {message}
            
            Please:
            1. Navigate to each URL using Playwright
            2. Take screenshots of key pages
            3. Analyze the website structure and functionality
            4. Generate test cases covering:
               - Navigation and page loading
               - Form submissions and validations
               - Interactive elements (buttons, links, dropdowns)
               - Responsive design testing
               - Error handling scenarios
               - Performance considerations
            5. Output test cases in JSON format with the following structure:
               {{
                 "website_analysis": {{
                   "url": "...",
                   "title": "...",
                   "key_features": [...],
                   "user_flows": [...]
                 }},
                 "test_cases": [
                   {{
                     "id": "TC001",
                     "title": "...",
                     "category": "functional|ui|integration|performance|security",
                     "priority": "high|medium|low",
                     "preconditions": [...],
                     "test_steps": [
                       {{
                         "step": 1,
                         "action": "...",
                         "selector": "...",
                         "expected_result": "..."
                       }}
                     ],
                     "expected_outcome": "...",
                     "test_data": {{...}}
                   }}
                 ]
               }}
            """
        else:
            # User story-based test case generation
            processed_message = f"""
            Generate comprehensive test cases from the following user story/requirement:
            
            User Story: {message}
            
            Please:
            1. Parse and analyze the user story
            2. Identify acceptance criteria and edge cases
            3. Generate test cases covering:
               - Happy path scenarios
               - Alternative flows
               - Error conditions and validations
               - Boundary value testing
               - Security considerations
               - Usability aspects
            4. Output test cases in JSON format with the following structure:
               {{
                 "user_story_analysis": {{
                   "story": "...",
                   "acceptance_criteria": [...],
                   "identified_risks": [...],
                   "test_scope": [...]
                 }},
                 "test_cases": [
                   {{
                     "id": "TC001",
                     "title": "...",
                     "category": "functional|ui|integration|performance|security",
                     "priority": "high|medium|low",
                     "preconditions": [...],
                     "test_steps": [
                       {{
                         "step": 1,
                         "action": "...",
                         "selector": "...",
                         "expected_result": "..."
                       }}
                     ],
                     "expected_outcome": "...",
                     "test_data": {{...}}
                   }}
                 ]
               }}
            """
        
        return processed_message
    
    async def post_process_result(self, result: str, **kwargs) -> str:
        """Post-process QA results to ensure proper formatting"""
        try:
            # Try to parse as JSON to validate structure
            if result.strip().startswith('{'):
                json.loads(result)
                return f"✅ QA Agent - Test Cases Generated Successfully:\n\n{result}"
            else:
                # If not JSON, wrap the response
                return f"✅ QA Agent - Test Case Analysis:\n\n{result}\n\n📋 Note: Please request JSON format for integration with Test Executor Agent."
        except json.JSONDecodeError:
            return f"✅ QA Agent - Test Case Analysis:\n\n{result}\n\n⚠️ Note: Response is not in JSON format. For automated execution, please request structured JSON output."
    
    def validate_test_cases(self, test_cases_json: str) -> Dict[str, Any]:
        """Validate generated test cases for completeness"""
        try:
            data = json.loads(test_cases_json)
            validation_results = {
                "valid": True,
                "issues": [],
                "test_count": 0,
                "coverage_areas": set()
            }
            
            if "test_cases" in data:
                validation_results["test_count"] = len(data["test_cases"])
                
                for tc in data["test_cases"]:
                    # Check required fields
                    required_fields = ["id", "title", "category", "priority", "test_steps", "expected_outcome"]
                    for field in required_fields:
                        if field not in tc:
                            validation_results["issues"].append(f"Missing {field} in test case {tc.get('id', 'unknown')}")
                            validation_results["valid"] = False
                    
                    # Track coverage areas
                    if "category" in tc:
                        validation_results["coverage_areas"].add(tc["category"])
            
            validation_results["coverage_areas"] = list(validation_results["coverage_areas"])
            return validation_results
            
        except json.JSONDecodeError:
            return {"valid": False, "issues": ["Invalid JSON format"], "test_count": 0, "coverage_areas": []}
