// Trigger Types
export type TriggerType = 'timer' | 'price';

export interface TimerTriggerConfig {
  time: string; // HH:MM format
}

export interface PriceTriggerConfig {
  amount: string;
  cryptocurrency: string;
}

export type TriggerConfig = TimerTriggerConfig | PriceTriggerConfig;

// Action Types
export type ActionType = 'hyperliquid' | 'backpack' | 'lighter';
export type PositionType = 'long' | 'short';

export interface ActionConfig {
  position: PositionType;
  currency: string;
  quantity: string;
}

// Cryptocurrency options
export const CRYPTOCURRENCIES = [
  'BTC',
  'ETH',
  'SOL',
  'USDT',
  'BNB',
  'XRP',
  'ADA',
  'DOGE'
] as const;

export type Cryptocurrency = typeof CRYPTOCURRENCIES[number];

// Node Types for React Flow
export interface TriggerNodeData {
  type: TriggerType;
  config: TriggerConfig;
  label: string;
}

export interface ActionNodeData {
  type: ActionType;
  config: ActionConfig;
  label: string;
}

export type NodeData = TriggerNodeData | ActionNodeData;

// Workflow Types
export interface WorkflowNode {
  id: string;
  type: 'trigger' | 'action';
  data: NodeData;
  position: {
    x: number;
    y: number;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;
  updatedAt: string;
}

// API Request/Response Types
export interface CreateWorkflowRequest {
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface UpdateWorkflowRequest extends Partial<CreateWorkflowRequest> {
  id: string;
}

export interface WorkflowResponse {
  success: boolean;
  workflow?: Workflow;
  error?: string;
}

export interface WorkflowListResponse {
  success: boolean;
  workflows?: Workflow[];
  error?: string;
}

// Trading Execution Types
export interface TradeExecution {
  id: string;
  workflowId: string;
  actionType: ActionType;
  config: ActionConfig;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: {
    orderId?: string;
    price?: number;
    quantity?: number;
    timestamp?: string;
  };
  error?: string;
  executedAt: string;
}

export interface TradeExecutionResponse {
  success: boolean;
  execution?: TradeExecution;
  error?: string;
}
