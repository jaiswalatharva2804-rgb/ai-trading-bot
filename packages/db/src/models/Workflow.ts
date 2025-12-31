import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkflow extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  nodes: any[];
  edges: any[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WorkflowSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  nodes: [{
    type: Schema.Types.Mixed
  }],
  edges: [{
    type: Schema.Types.Mixed
  }],
  isActive: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export const WorkflowModel = mongoose.model<IWorkflow>('Workflow', WorkflowSchema);
