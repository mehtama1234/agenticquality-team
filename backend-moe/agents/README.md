# Agents Marketplace

**Available Workers for the MoE System**

This is the marketplace of all available agents that can be deployed across workflow steps:

## Agent Types

### AI Agents (`ai_agents/`)
- **Foundation**: Core AI worker classes and creation tools
- **Quality Checkers**: AI agents specialized in quality assessment
- **Rule Readers**: AI agents that understand guidelines and rules
- **Task Doers**: AI agents that perform specific work tasks
- **Expert Templates**: Templates for creating specialized AI agents

### Human Agents (`human_agents/`)
- **Human Workers**: Integration with real human workers
- **Crowd Workers**: Crowd sourcing human workers
- **Expert Humans**: Domain expert human workers

### Quality Agents (`quality_agents/`)
- **Quality Checkers**: Agents that assess work quality
- **Quality Managers**: Agents that oversee quality processes
- **Rubric Specialists**: Agents that apply quality rubrics

## Usage Across Workflow
- **route_work**: Uses agent registry to find right workers
- **do_work**: Deploys AI and human agents for task execution
- **check_quality**: Deploys quality agents for assessment
- **aggregate_results**: May use specialized aggregation agents