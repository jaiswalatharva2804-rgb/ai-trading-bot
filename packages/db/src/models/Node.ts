import mongoose, { Schema, Document } from 'mongoose';

export interface INode extends Document {
  title: string;
  description: string;
  credentialsType: Array<{
    name: string;
    type: string;
    required: boolean;
  }>;
  metadataSchema: Array<{
    name: string;
    type: string;
    required: boolean;
    label: string;
    placeholder?: string;
  }>;
  kind: 'TRIGGER' | 'ACTION';
  type: string;
  createdAt: Date;
}

const NodeSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  credentialsType: [{
    name: { type: String, required: true },
    type: { type: String, required: true },
    required: { type: Boolean, default: false }
  }],
  metadataSchema: [{
    name: { type: String, required: true },
    type: { type: String, required: true },
    required: { type: Boolean, default: false },
    label: { type: String, required: true },
    placeholder: { type: String }
  }],
  kind: {
    type: String,
    enum: ['TRIGGER', 'ACTION'],
    required: true
  },
  type: {
    type: String,
    required: true,
    unique: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const NodeModel = mongoose.model<INode>('Node', NodeSchema);
