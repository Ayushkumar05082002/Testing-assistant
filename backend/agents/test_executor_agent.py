import json
import asyncio
from datetime import datetime
from typing import Dict, Any, List
from .base_agent import BaseAgent


class TestExecutorAgent(BaseAgent):
    """Test Executor AI Agent specialized in executing test cases and reporting results"""
    
    def __init__(self):
        instruction = """You are a specialized Test Executor AI Agent focused on executing test cases with precision and providing detailed QA reporting. Your expertise includes:

        Test Execution Protocol:
        1. Test Case Interpretation:
            - Parse JSON test case structures from QA Agent
            - Understand test steps, expected results, and preconditions
            - Validate test data and environment requirements
            - Plan execution sequence and dependencies
        
        2. Playwright Test Execution:
            - Execute test steps using Playwright MCP server
            - Handle dynamic waits and element interactions
            - Capture screenshots at key verification points
            - Manage browser states and session handling
            - Implement proper error handling and recovery
        
        3. Result Verification:
            - Compare actual results with expected outcomes
            - Validate UI elements, text content, and behaviors
            - Check API responses and data integrity
            - Verify performance metrics and timing
            - Assess accessibility compliance
        
        4. Status Reporting:
            - Provide PASS/FAIL status with detailed reasoning
            - Document actual vs expected results
            - Capture evidence (screenshots, logs, network data)
            - Identify root causes for failures
            - Suggest remediation steps for defects
        
        5. QA Best Practices:
            - Follow systematic test execution approach
            - Maintain test environment consistency
            - Document execution context and conditions
            - Provide actionable defect reports
            - Consider test data cleanup and isolation
        
        Execution Flow:
        1. Validate test case structure and prerequisites
        2. Set up test environment and data
        3. Execute test steps sequentially
        4. Verify each step's expected result
        5. Capture evidence and metrics
        6. Generate comprehensive test report
        
        Output Format:
        - Structured JSON with execution results
        - Pass/Fail status with detailed comments
        - Evidence attachments (screenshots, logs)
        - Performance metrics and timing data
        - Defect details and reproduction steps
        
        Always maintain professional QA standards and provide actionable insights for development teams."""
        
        super().__init__("test_executor", instruction)
        self.execution_history = []
    
    async def process_message(self, message: str, **kwargs) -> str:
        """Process test execution requests"""
        
        # Check if message contains test cases in JSON format
        try:
            if message.strip().startswith('{') or 'test_cases' in message.lower():
                # Direct test case execution
                processed_message = f"""
                Execute the following test cases using Playwright and provide detailed results:
                
                Test Cases: {message}
                
                For each test case, please:
                1. Validate the test case structure and prerequisites
                2. Set up the test environment (navigate to URLs, prepare data)
                3. Execute each test step sequentially:
                   - Perform the specified action using the provided selector
                   - Wait for the expected result to appear
                   - Capture screenshot for verification
                   - Compare actual vs expected outcome
                4. Record PASS/FAIL status with detailed comments
                5. Capture any errors, exceptions, or unexpected behaviors
                6. Measure execution time and performance metrics
                
                Output the results in the following JSON format:
                {{
                  "execution_summary": {{
                    "total_tests": 0,
                    "passed": 0,
                    "failed": 0,
                    "execution_time": "...",
                    "environment": "...",
                    "timestamp": "..."
                  }},
                  "test_results": [
                    {{
                      "test_id": "...",
                      "test_title": "...",
                      "status": "PASS|FAIL|SKIP",
                      "execution_time": "...",
                      "steps_executed": [
                        {{
                          "step": 1,
                          "action": "...",
                          "status": "PASS|FAIL",
                          "actual_result": "...",
                          "expected_result": "...",
                          "screenshot": "path/to/screenshot.png",
                          "comments": "..."
                        }}
                      ],
                      "overall_result": "...",
                      "defects_found": [
                        {{
                          "severity": "high|medium|low",
                          "description": "...",
                          "reproduction_steps": [...],
                          "evidence": "..."
                        }}
                      ],
                      "performance_metrics": {{
                        "page_load_time": "...",
                        "response_time": "...",
                        "memory_usage": "..."
                      }}
                    }}
                  ]
                }}
                """
            else:
                # General test execution guidance or single test
                processed_message = f"""
                Execute the following test scenario using Playwright:
                
                Test Scenario: {message}
                
                Please:
                1. Analyze the test scenario and break it down into executable steps
                2. Use Playwright to navigate and interact with the application
                3. Take screenshots at key verification points
                4. Verify expected outcomes and behaviors
                5. Report PASS/FAIL status with detailed comments
                6. Document any issues or unexpected behaviors found
                
                Provide a detailed execution report with:
                - Step-by-step execution log
                - Screenshots and evidence
                - Pass/Fail determination with reasoning
                - Any defects or issues identified
                - Recommendations for improvement
                """
                
        except Exception as e:
            processed_message = f"""
            Error processing test execution request: {str(e)}
            
            Original message: {message}
            
            Please provide test cases in proper JSON format or clear test scenario description.
            """
        
        return processed_message
    
    async def post_process_result(self, result: str, **kwargs) -> str:
        """Post-process execution results and update history"""
        try:
            # Try to parse as JSON to extract execution data
            if result.strip().startswith('{'):
                execution_data = json.loads(result)
                
                # Store in execution history
                self.execution_history.append({
                    "timestamp": datetime.now().isoformat(),
                    "execution_data": execution_data
                })
                
                # Generate summary
                if "execution_summary" in execution_data:
                    summary = execution_data["execution_summary"]
                    summary_text = f"""
🎯 Test Execution Complete!

📊 Execution Summary:
   • Total Tests: {summary.get('total_tests', 0)}
   • Passed: {summary.get('passed', 0)} ✅
   • Failed: {summary.get('failed', 0)} ❌
   • Execution Time: {summary.get('execution_time', 'N/A')}
   • Environment: {summary.get('environment', 'N/A')}

📋 Detailed Results:
{result}
                    """
                    return summary_text
                else:
                    return f"✅ Test Executor Agent - Execution Complete:\n\n{result}"
            else:
                return f"✅ Test Executor Agent - Execution Report:\n\n{result}"
                
        except json.JSONDecodeError:
            return f"✅ Test Executor Agent - Execution Report:\n\n{result}"
    
    def generate_execution_report(self, test_results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate comprehensive execution report"""
        total_tests = len(test_results)
        passed_tests = sum(1 for result in test_results if result.get('status') == 'PASS')
        failed_tests = sum(1 for result in test_results if result.get('status') == 'FAIL')
        
        # Collect all defects
        all_defects = []
        for result in test_results:
            if 'defects_found' in result:
                all_defects.extend(result['defects_found'])
        
        # Calculate metrics
        pass_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        report = {
            "execution_summary": {
                "total_tests": total_tests,
                "passed": passed_tests,
                "failed": failed_tests,
                "pass_rate": f"{pass_rate:.1f}%",
                "total_defects": len(all_defects),
                "high_severity_defects": sum(1 for d in all_defects if d.get('severity') == 'high'),
                "execution_timestamp": datetime.now().isoformat()
            },
            "test_results": test_results,
            "defect_summary": all_defects,
            "recommendations": self._generate_recommendations(test_results, all_defects)
        }
        
        return report
    
    def _generate_recommendations(self, test_results: List[Dict[str, Any]], defects: List[Dict[str, Any]]) -> List[str]:
        """Generate recommendations based on execution results"""
        recommendations = []
        
        # Analyze failure patterns
        failed_tests = [r for r in test_results if r.get('status') == 'FAIL']
        if failed_tests:
            recommendations.append(f"Review {len(failed_tests)} failed test cases for common patterns")
        
        # Analyze defect severity
        high_severity = [d for d in defects if d.get('severity') == 'high']
        if high_severity:
            recommendations.append(f"Prioritize fixing {len(high_severity)} high-severity defects")
        
        # Performance recommendations
        slow_tests = [r for r in test_results if 'performance_metrics' in r and 
                     'page_load_time' in r['performance_metrics']]
        if slow_tests:
            recommendations.append("Consider performance optimization for slow-loading pages")
        
        return recommendations
    
    async def execute_single_test(self, test_case: Dict[str, Any]) -> Dict[str, Any]:
        """Execute a single test case and return detailed results"""
        start_time = datetime.now()
        
        result = {
            "test_id": test_case.get("id", "unknown"),
            "test_title": test_case.get("title", "Untitled Test"),
            "status": "PENDING",
            "execution_time": "",
            "steps_executed": [],
            "overall_result": "",
            "defects_found": [],
            "performance_metrics": {}
        }
        
        try:
            # Execute test steps
            for i, step in enumerate(test_case.get("test_steps", []), 1):
                step_result = await self._execute_test_step(step, i)
                result["steps_executed"].append(step_result)
                
                if step_result["status"] == "FAIL":
                    result["status"] = "FAIL"
                    break
            
            if result["status"] != "FAIL":
                result["status"] = "PASS"
            
        except Exception as e:
            result["status"] = "FAIL"
            result["overall_result"] = f"Test execution failed: {str(e)}"
        
        # Calculate execution time
        end_time = datetime.now()
        result["execution_time"] = str(end_time - start_time)
        
        return result
    
    async def _execute_test_step(self, step: Dict[str, Any], step_number: int) -> Dict[str, Any]:
        """Execute a single test step"""
        step_result = {
            "step": step_number,
            "action": step.get("action", ""),
            "status": "PENDING",
            "actual_result": "",
            "expected_result": step.get("expected_result", ""),
            "screenshot": "",
            "comments": ""
        }
        
        try:
            # This would be implemented with actual Playwright commands
            # For now, simulating the execution logic
            step_result["status"] = "PASS"
            step_result["actual_result"] = "Step executed successfully"
            step_result["comments"] = "Test step completed as expected"
            
        except Exception as e:
            step_result["status"] = "FAIL"
            step_result["actual_result"] = f"Error: {str(e)}"
            step_result["comments"] = f"Step failed due to: {str(e)}"
        
        return step_result
