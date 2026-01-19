# PRD: Self-Improving Coding Agent

**Project Level:** Intermediate
**Estimated Complexity:** Medium

---

## 1. Overview

Build an autonomous coding agent that can write code, execute tests, analyze failures, debug errors, and iteratively improve its solutions until all tests pass.

## 2. Problem Statement

Current LLM-based coding assistants generate code in a single pass without verification. This leads to:
- Syntax errors and bugs in generated code
- No feedback loop for improvement
- Inability to handle complex multi-step problems
- Reliance on human intervention for debugging

A self-improving agent closes this loop by testing, reflecting, and iterating autonomously.

## 3. Goals & Success Metrics

### Primary Goal
Create an agent that can solve medium-difficulty algorithmic problems (LeetCode-style) with >70% success rate, autonomously.

### Success Metrics
- 70%+ success rate on curated problem set (50+ problems)
- Average iterations to solution: < 5
- Handles edge cases identified through testing
- Produces clean, readable code

## 4. Target Users

- Developers wanting automated code generation with verification
- Teams needing automated problem-solving capabilities
- Educational platforms for coding practice

## 5. Core Features

### 5.1 Problem Understanding
- Parse problem description and constraints
- Extract input/output specifications
- Identify edge cases from problem statement

### 5.2 Code Generation
- Generate initial solution based on problem analysis
- Support multiple programming languages (Python primary)
- Include comments explaining approach

### 5.3 Test Execution
- Run generated code against test cases
- Capture stdout, stderr, and return values
- Handle timeouts and runtime errors safely
- Support both provided and generated test cases

### 5.4 Error Analysis & Reflection
- Parse error messages and stack traces
- Identify root cause of failures
- Generate hypotheses for fixes
- Maintain history of attempted solutions

### 5.5 Iterative Improvement
- Apply targeted fixes based on error analysis
- Avoid repeating failed approaches
- Escalate strategy if simple fixes fail
- Know when to give up (max iterations)

## 6. Technical Architecture

### 6.1 Agent Loop Design

```
┌─────────────────────────────────────────────────────────┐
│                    AGENT LOOP                           │
│                                                         │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐          │
│  │ Analyze  │───▶│ Generate │───▶│ Execute  │          │
│  │ Problem  │    │   Code   │    │  Tests   │          │
│  └──────────┘    └──────────┘    └────┬─────┘          │
│       ▲                               │                 │
│       │         ┌──────────┐          ▼                 │
│       │         │  Reflect │◀────[Failed?]              │
│       │         │ & Debug  │          │                 │
│       │         └────┬─────┘      [Passed]              │
│       │              │                │                 │
│       └──────────────┘                ▼                 │
│                                   SUCCESS               │
└─────────────────────────────────────────────────────────┘
```

### 6.2 Component Breakdown

| Component | Responsibility |
|-----------|---------------|
| Problem Parser | Extract requirements, constraints, examples |
| Code Generator | LLM-based solution generation |
| Sandbox Executor | Safe code execution environment |
| Test Harness | Run tests, collect results |
| Error Analyzer | Parse failures, identify issues |
| Reflection Engine | Decide next action based on history |
| Solution Validator | Final verification of solution |

### 6.3 Technology Stack

**Framework Options:**
- LangGraph (recommended) - Graph-based agent workflows
- CrewAI - Multi-agent patterns
- AutoGen - Microsoft's agent framework
- Custom implementation with function calling

**LLM Options:**
- Claude 3.5 Sonnet (recommended for coding)
- GPT-4o
- DeepSeek Coder
- Local: CodeLlama, DeepSeek-Coder

**Execution Environment:**
- Docker containers for sandboxing
- Subprocess with timeout/memory limits
- E2B or Modal for cloud sandboxes

### 6.4 Tool Definitions

```python
tools = [
    {
        "name": "write_code",
        "description": "Write solution code to a file",
        "parameters": {"code": "string", "filename": "string"}
    },
    {
        "name": "run_tests",
        "description": "Execute code against test cases",
        "parameters": {"filename": "string", "test_cases": "array"}
    },
    {
        "name": "analyze_error",
        "description": "Analyze error output and suggest fixes",
        "parameters": {"error": "string", "code": "string"}
    },
    {
        "name": "submit_solution",
        "description": "Submit final solution",
        "parameters": {"code": "string"}
    }
]
```

## 7. Implementation Phases

### Phase 1: Basic Loop (Week 1)
- [ ] Set up LangGraph or chosen framework
- [ ] Implement basic generate → test → reflect loop
- [ ] Create sandboxed code execution
- [ ] Test with simple problems (FizzBuzz level)

### Phase 2: Error Handling (Week 2)
- [ ] Build robust error parser
- [ ] Implement reflection prompts
- [ ] Add iteration history tracking
- [ ] Handle edge cases (timeouts, infinite loops)

### Phase 3: Advanced Strategies (Week 3)
- [ ] Implement strategy escalation
- [ ] Add test case generation
- [ ] Build solution memory (avoid repeats)
- [ ] Optimize prompts based on failure patterns

### Phase 4: Evaluation & Polish (Week 4)
- [ ] Create evaluation benchmark (50+ problems)
- [ ] Run systematic evaluation
- [ ] Analyze failure modes
- [ ] Document and package

## 8. Evaluation Framework

### Problem Categories
| Category | Examples | Target Success Rate |
|----------|----------|---------------------|
| Easy | Two Sum, Reverse String | 95% |
| Medium | LRU Cache, Valid Parentheses | 75% |
| Hard | Merge K Lists | 40% |

### Metrics to Track
- Success rate by difficulty
- Average iterations to solution
- Time to solution
- Token usage per problem
- Failure mode distribution

## 9. Technical Challenges & Mitigations

| Challenge | Mitigation |
|-----------|------------|
| Infinite loops in generated code | Strict timeout enforcement |
| Security risks from code execution | Docker/sandbox isolation |
| Agent gets stuck in loops | Max iteration limit, strategy diversity |
| High token costs | Caching, smaller models for analysis |
| Test case quality | Generate additional edge cases |

## 10. Safety Considerations

- **Code Isolation:** Never execute generated code on host system
- **Resource Limits:** CPU, memory, time, disk limits
- **Network Isolation:** No network access in sandbox
- **Input Sanitization:** Validate all inputs to executor

## 11. Out of Scope (v1)

- Multi-file project generation
- External library usage
- Interactive debugging
- Code optimization passes
- Multiple language support (beyond Python)

## 12. Future Enhancements (v2+)

- Support for multiple languages
- Integration with real IDEs
- Learning from past solutions
- Competitive programming integration
- Code review and explanation features

## 13. Skills You'll Gain

- Agentic AI loop design
- Tool use and function calling
- Sandboxed code execution
- Error analysis and reflection patterns
- Evaluation framework design

---

## Quick Start

```python
# Example: LangGraph-based agent skeleton
from langgraph.graph import StateGraph, END

def analyze_problem(state):
    # Parse problem and extract requirements
    pass

def generate_code(state):
    # Generate solution using LLM
    pass

def run_tests(state):
    # Execute in sandbox, return results
    pass

def reflect_on_failure(state):
    # Analyze error, plan fix
    pass

def should_continue(state):
    if state["tests_passed"]:
        return END
    if state["iterations"] >= MAX_ITERATIONS:
        return END
    return "reflect"

# Build graph
workflow = StateGraph(AgentState)
workflow.add_node("analyze", analyze_problem)
workflow.add_node("generate", generate_code)
workflow.add_node("test", run_tests)
workflow.add_node("reflect", reflect_on_failure)

workflow.add_edge("analyze", "generate")
workflow.add_edge("generate", "test")
workflow.add_conditional_edges("test", should_continue)
workflow.add_edge("reflect", "generate")

agent = workflow.compile()
```

## Resources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [CrewAI](https://github.com/joaomdmoura/crewAI)
- [E2B Sandboxes](https://e2b.dev/)
- [LeetCode Problems API](https://leetcode.com/problemset/)
