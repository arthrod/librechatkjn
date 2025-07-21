const axios = require('axios');
const { logger } = require('~/config');

/**
 * GTM Brain Agent Router
 * Determines which agency to use based on request analysis
 */
class AgentRouter {
  constructor() {
    // Direct service endpoints as configured in our orchestrator
    this.serviceEndpoints = {
      'meta-intelligence': 'http://localhost:8001/process',
      'deep-research': 'http://localhost:8002/process',
      'instruction-swarm': 'http://localhost:8003/process',
      'dynamic-chain': 'http://localhost:8004/process'
    };
  }

  /**
   * Analyze request to determine the best agent
   * @param {string} message - User message
   * @param {Object} context - Request context
   * @returns {string} - Agent type to use
   */
  analyzeRequest(message, context = {}) {
    const lowerMessage = message.toLowerCase();
    
    // Research-related keywords
    const researchKeywords = [
      'research', 'analyze', 'study', 'investigate', 'report', 'market',
      'competitive', 'trends', 'data', 'statistics', 'findings', 'survey'
    ];
    
    // Instruction-related keywords
    const instructionKeywords = [
      'instruction', 'prompt', 'template', 'guide', 'how to', 'create agent',
      'build prompt', 'design instruction', 'agent behavior', 'system prompt'
    ];
    
    // Workflow/chain-related keywords
    const workflowKeywords = [
      'workflow', 'process', 'steps', 'chain', 'automation', 'sequence',
      'procedure', 'pipeline', 'orchestrate', 'coordinate', 'multi-step'
    ];
    
    // Complex/meta keywords that suggest orchestration
    const metaKeywords = [
      'complex', 'multiple', 'coordinate', 'combine', 'integrate', 'overall',
      'comprehensive', 'end-to-end', 'full solution', 'complete system'
    ];

    // Count keyword matches
    const researchScore = this.countKeywords(lowerMessage, researchKeywords);
    const instructionScore = this.countKeywords(lowerMessage, instructionKeywords);
    const workflowScore = this.countKeywords(lowerMessage, workflowKeywords);
    const metaScore = this.countKeywords(lowerMessage, metaKeywords);

    // Determine agent based on highest score
    const scores = {
      'deep-research': researchScore,
      'instruction-swarm': instructionScore,
      'dynamic-chain': workflowScore,
      'meta-intelligence': metaScore
    };

    // If multiple high scores or complex request, use meta-intelligence
    const highScores = Object.values(scores).filter(score => score > 0);
    if (highScores.length > 1 || metaScore > 0) {
      return 'meta-intelligence';
    }

    // Return agent with highest score, default to meta-intelligence
    const bestAgent = Object.keys(scores).reduce((a, b) => 
      scores[a] > scores[b] ? a : b
    );
    
    return scores[bestAgent] > 0 ? bestAgent : 'meta-intelligence';
  }

  /**
   * Count keyword matches in message
   * @param {string} message - Message to analyze
   * @param {Array} keywords - Keywords to search for
   * @returns {number} - Number of matches
   */
  countKeywords(message, keywords) {
    return keywords.reduce((count, keyword) => {
      return count + (message.includes(keyword) ? 1 : 0);
    }, 0);
  }

  /**
   * Route request to appropriate agent
   * @param {string} agentType - Type of agent to use
   * @param {string} message - User message
   * @param {Object} context - Request context
   * @returns {Promise<Object>} - Agent response
   */
  async routeRequest(agentType, message, context = {}) {
    try {
      const url = this.serviceEndpoints[agentType];
      if (!url) {
        throw new Error(`Unknown agent type: ${agentType}`);
      }
      
      logger.info(`Routing request to ${agentType} at ${url}`);

      const response = await axios.post(url, {
        message,
        context,
        timestamp: new Date().toISOString()
      }, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'LibreChat-GTMBrain/1.0'
        }
      });

      return {
        success: true,
        agentType,
        response: response.data,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error(`Error routing to ${agentType}:`, error.message);
      
      // Return fallback response
      return {
        success: false,
        agentType,
        error: error.message,
        fallbackResponse: this.getFallbackResponse(agentType, message),
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get fallback response when agent is unavailable
   * @param {string} agentType - Type of agent
   * @param {string} message - User message
   * @returns {string} - Fallback response
   */
  getFallbackResponse(agentType, message) {
    const fallbacks = {
      'meta-intelligence': 'I apologize, but the Meta-Intelligence Orchestrator is currently unavailable. Please try again later or contact support.',
      'deep-research': 'I apologize, but the Research Agent is currently unavailable. I would normally provide comprehensive research and analysis for your query.',
      'instruction-swarm': 'I apologize, but the Instruction Builder is currently unavailable. I would normally help create high-quality agent instructions.',
      'dynamic-chain': 'I apologize, but the Chain Orchestrator is currently unavailable. I would normally help design and execute complex workflows.'
    };

    return fallbacks[agentType] || 'I apologize, but the requested agent is currently unavailable. Please try again later.';
  }

  /**
   * Process request with automatic agent selection
   * @param {string} message - User message
   * @param {Object} context - Request context
   * @returns {Promise<Object>} - Agent response
   */
  async processRequest(message, context = {}) {
    // Analyze request to determine best agent
    const agentType = this.analyzeRequest(message, context);
    
    logger.info(`Selected agent: ${agentType} for message: "${message.substring(0, 100)}..."`);
    
    // Route to selected agent
    return await this.routeRequest(agentType, message, context);
  }
}

module.exports = AgentRouter;
