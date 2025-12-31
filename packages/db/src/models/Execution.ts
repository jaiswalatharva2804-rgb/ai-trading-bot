import mongoose, { Schema, Document } from 'mongoose';

export interface IExecution extends Document {
  workflowId: mongoose.Types.ObjectId;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: Date;
  completedAt?: Date;
  error?: string;
  logs: string[];
}

const ExecutionSchema: Schema = new Schema({
  workflowId: {
    type: Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending'
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  error: {
    type: String
  },
  logs: [{
    type: String
  }]
});

export const ExecutionModel = mongoose.model<IExecution>('Execution', ExecutionSchema);
