import mongoose from 'mongoose';
import { WorkflowModel, ExecutionModel, CredentialModel } from '@repo/db';
import dotenv from 'dotenv';

dotenv.config();

// Disable buffering
mongoose.set('bufferCommands', false);
mongoose.set('bufferTimeoutMS', 0);

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URL || 'mongodb://localhost:27017/ai-trading-bot';

let isConnected = false;

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    isConnected = true;
    console.log('✅ Executor connected to MongoDB');
  } catch (error: any) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
}

connectDB();

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected');
  isConnected = false;
});

interface WorkflowNode {
  id: string;
  type: string;
  data: {
    kind: 'TRIGGER' | 'ACTION';
    title: string;
  };
  metadata?: Record<string, any>;
}

// Execute trading action
async function executeAction(node: WorkflowNode, credentials: any, context: any) {
  console.log(`🔄 Executing action: ${node.data.title} (${node.type})`);
  
  try {
    switch (node.type) {
      case 'lighter':
        return await executeLighterTrade(node, credentials, context);
      
      case 'binance':
        return await executeBinanceTrade(node, credentials, context);
      
      case 'coinbase':
        return await executeCoinbaseTrade(node, credentials, context);
      
      default:
        console.log(`⚠️  Unknown action type: ${node.type}`);
        return { success: false, error: 'Unknown action type' };
    }
  } catch (error: any) {
    console.error(`❌ Action execution failed:`, error.message);
    return { success: false, error: error.message };
  }
}

// Execute Lighter Exchange trade
async function executeLighterTrade(node: WorkflowNode, credentials: any, context: any) {
  const { symbol, side, amount, price, orderType } = node.metadata || {};
  
  console.log(`📊 Lighter Trade: ${side} ${amount} ${symbol} @ ${price || 'market'}`);
  
  // Placeholder for actual Lighter API integration
  // In production, you would use Lighter SDK:
  // const lighter = new LighterClient(credentials.apiKey, credentials.apiSecret);
  // const order = await lighter.placeOrder({ symbol, side, amount, price, type: orderType });
  
  return {
    success: true,
    orderId: `LIGHTER_${Date.now()}`,
    symbol,
    side,
    amount,
    price: price || 'market',
    timestamp: new Date()
  };
}

// Execute Binance trade
async function executeBinanceTrade(node: WorkflowNode, credentials: any, context: any) {
  const { symbol, side, amount, price, orderType } = node.metadata || {};
  
  console.log(`📊 Binance Trade: ${side} ${amount} ${symbol} @ ${price || 'market'}`);
  
  // Placeholder for Binance API integration
  return {
    success: true,
    orderId: `BINANCE_${Date.now()}`,
    symbol,
    side,
    amount,
    price: price || 'market',
    timestamp: new Date()
  };
}

// Execute Coinbase trade
async function executeCoinbaseTrade(node: WorkflowNode, credentials: any, context: any) {
  const { symbol, side, amount, price, orderType } = node.metadata || {};
  
  console.log(`📊 Coinbase Trade: ${side} ${amount} ${symbol} @ ${price || 'market'}`);
  
  // Placeholder for Coinbase API integration
  return {
    success: true,
    orderId: `COINBASE_${Date.now()}`,
    symbol,
    side,
    amount,
    price: price || 'market',
    timestamp: new Date()
  };
}

// Execute workflow
async function executeWorkflow(workflow: any) {
  console.log(`\n🚀 Executing workflow: ${workflow.name} (${workflow._id})`);
  
  const executionId = new mongoose.Types.ObjectId();
  const results: any[] = [];
  const context: any = {};
  
  try {
    // Create execution record
    await ExecutionModel.create({
      _id: executionId,
      workflowId: workflow._id,
      status: 'running',
      startedAt: new Date(),
      logs: []
    });
    
    // Get credentials if needed
    const credentials = await CredentialModel.find({
      userId: workflow.userId
    }).lean() as any[];
    
    // Find action nodes (skip trigger)
    const actionNodes = workflow.nodes.filter((n: WorkflowNode) => n.data?.kind === 'ACTION');
    
    // Execute actions in sequence
    for (const node of actionNodes) {
      const nodeCredentials = credentials.find(c => c.type === node.type);
      const result = await executeAction(node, nodeCredentials, context);
      
      results.push({
        nodeId: node.id,
        nodeType: node.type,
        result,
        timestamp: new Date()
      });
      
      // Store result in context for next nodes
      context[node.id] = result;
      
      // Stop if action failed
      if (!result.success) {
        const errorMessage = 'error' in result ? result.error : 'Unknown error';
        throw new Error(`Action ${node.data.title} failed: ${errorMessage}`);
      }
    }
    
    // Update execution as successful
    await ExecutionModel.updateOne(
      { _id: executionId },
      {
        status: 'completed',
        completedAt: new Date(),
        logs: results.map(r => JSON.stringify(r))
      }
    );
    
    console.log(`✅ Workflow completed successfully`);
    
  } catch (error: any) {
    console.error(`❌ Workflow execution failed:`, error.message);
    
    // Update execution as failed
    await ExecutionModel.updateOne(
      { _id: executionId },
      {
        status: 'failed',
        completedAt: new Date(),
        error: error.message,
        logs: results.map(r => JSON.stringify(r))
      }
    );
  }
}

// Check if workflow should be triggered
function shouldTrigger(trigger: WorkflowNode, lastExecution: any): boolean {
  const now = new Date();
  
  switch (trigger.type) {
    case 'timer':
      const interval = trigger.metadata?.interval as number || 60; // seconds
      
      if (!lastExecution) return true;
      
      const lastExecTime = new Date(lastExecution.createdAt);
      const timeSinceLastExec = (now.getTime() - lastExecTime.getTime()) / 1000;
      
      return timeSinceLastExec >= interval;
    
    case 'price':
      // Price trigger logic
      const targetPrice = trigger.metadata?.price;
      const currentPrice = trigger.metadata?.currentPrice; // Would fetch from API
      const condition = trigger.metadata?.condition; // 'above' or 'below'
      
      if (condition === 'above') {
        return currentPrice > targetPrice;
      } else if (condition === 'below') {
        return currentPrice < targetPrice;
      }
      return false;
    
    default:
      return false;
  }
}

// Main executor loop
async function main() {
  console.log('🤖 Trading Bot Executor Started');
  console.log('⏰ Checking for workflows every 5 seconds...\n');
  
  // Wait for DB connection
  while (!isConnected) {
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  while (true) {
    try {
      // Check if still connected
      if (!isConnected || mongoose.connection.readyState !== 1) {
        console.log('⏸️  Waiting for database connection...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        continue;
      }
      
      // Find all active workflows
      const workflows = await WorkflowModel.find({ isActive: true });
      
      for (const workflow of workflows) {
        // Find trigger node
        const trigger = workflow.nodes.find((x: WorkflowNode) => x.data?.kind === 'TRIGGER');
        
        if (!trigger) {
          console.log(`⚠️  Workflow ${workflow.name} has no trigger`);
          continue;
        }
        
        // Get last execution
        const lastExecution = await ExecutionModel.findOne({ 
          workflowId: workflow._id 
        }).sort({ createdAt: -1 });
        
        // Check if workflow should be triggered
        if (shouldTrigger(trigger, lastExecution)) {
          await executeWorkflow(workflow);
        }
      }
      
      // Wait 5 seconds before next check
      await new Promise(resolve => setTimeout(resolve, 5000));
      
    } catch (error: any) {
      console.error('❌ Executor error:', error.message);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

// Start executor
main().catch(console.error);
