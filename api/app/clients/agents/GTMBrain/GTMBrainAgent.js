const { Agent } = require('langchain/agents');
const { logger } = require('~/config');
const AgentRouter = require('./AgentRouter');

/**
 * GTM Brain Agent - Main agent that routes to specialized agencies
 */
class GTMBrainAgent extends Agent {
  constructor(input) {
    super(input);
    this.router = new AgentRouter();
    this.agentType = input.agentType || 'meta-intelligence';
  }

  _agentType() {
    return 'gtm-brain-agent';
  }

  /**
   * Plan the next action based on the input
   * @param {Array} steps - Previous steps
   * @param {Array} inputs - Input data
   * @returns {Object} - Next action to take
   */
  async plan(steps, inputs) {
    try {
      const { input } = inputs;
      
      logger.info(`GTM Brain Agent processing: ${input.substring(0, 100)}...`);

      // If specific agent type is set, use it directly
      let agentType = this.agentType;
      let context = {
        previousSteps: steps,
        conversationHistory: inputs.chat_history || []
      };

      // For meta-intelligence, analyze and route automatically
      if (agentType === 'meta-intelligence') {
        const routingResult = await this.router.processRequest(input, context);
        
        if (routingResult.success) {
          return {
            tool: 'agency_response',
            toolInput: {
              agentType: routingResult.agentType,
              response: routingResult.response,
              timestamp: routingResult.timestamp
            },
            log: `Routed to ${routingResult.agentType} agent`
          };
        } else {
          return {
            tool: 'fallback_response',
            toolInput: {
              agentType: routingResult.agentType,
              error: routingResult.error,
              fallbackResponse: routingResult.fallbackResponse,
              timestamp: routingResult.timestamp
            },
            log: `Failed to route to ${routingResult.agentType}: ${routingResult.error}`
          };
        }
      } else {
        // Direct routing to specific agent
        const routingResult = await this.router.routeRequest(agentType, input, context);
        
        if (routingResult.success) {
          return {
            tool: 'agency_response',
            toolInput: {
              agentType: routingResult.agentType,
              response: routingResult.response,
              timestamp: routingResult.timestamp
            },
            log: `Direct routing to ${routingResult.agentType} agent`
          };
        } else {
          return {
            tool: 'fallback_response',
            toolInput: {
              agentType: routingResult.agentType,
              error: routingResult.error,
              fallbackResponse: routingResult.fallbackResponse,
              timestamp: routingResult.timestamp
            },
            log: `Failed direct routing to ${routingResult.agentType}: ${routingResult.error}`
          };
        }
      }

    } catch (error) {
      logger.error('GTM Brain Agent error:', error);
      
      return {
        tool: 'error_response',
        toolInput: {
          error: error.message,
          timestamp: new Date().toISOString()
        },
        log: `Error in GTM Brain Agent: ${error.message}`
      };
    }
  }

  /**
   * Create a prompt for the agent
   * @param {Array} tools - Available tools
   * @param {Object} options - Additional options
   * @returns {string} - Formatted prompt
   */
  static createPrompt(tools, options = {}) {
    const { currentDateString, model } = options;
    
    return `You are the GTM Brain Agent, an intelligent coordinator for specialized market research and workflow automation agencies.

Current date: ${currentDateString || new Date().toISOString().split('T')[0]}
Model: ${model || 'Unknown'}

You have access to four specialized agencies:

1. **Meta-Intelligence Orchestrator**: Master coordinator for complex, multi-step requests requiring multiple agencies
2. **Agency Swarm Research**: Professional research with 4-phase methodology (clarify → build → research → analyze)
3. **Instruction Swarm**: High-quality agent instruction creation with systematic methodology
4. **Dynamic Chain Orchestrator**: Complex workflow execution with adaptive complexity (2-15+ steps)

Your role is to:
- Analyze user requests to determine the most appropriate agency
- Route requests to the correct specialized agent
- Coordinate multi-agency workflows when needed
- Provide intelligent responses based on agency outputs

Always be helpful, professional, and focused on delivering high-quality results through the appropriate specialized agency.

Available tools: ${tools.map(tool => tool.name).join(', ')}`;
  }

  /**
   * Get the agent's observation prefix
   * @returns {string} - Observation prefix
   */
  observationPrefix() {
    return 'Agency Response: ';
  }

  /**
   * Get the agent's LLM prefix
   * @returns {string} - LLM prefix
   */
  llmPrefix() {
    return 'GTM Brain: ';
  }
}

module.exports = GTMBrainAgent;
