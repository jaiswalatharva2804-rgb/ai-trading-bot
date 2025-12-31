import mongoose, { Schema, Document } from 'mongoose';

export interface ICredential extends Document {
  userId: mongoose.Types.ObjectId;
  exchange: 'hyperliquid' | 'backpack' | 'lighter';
  apiKey: string;
  apiSecret: string;
  createdAt: Date;
}

const CredentialSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  exchange: {
    type: String,
    enum: ['hyperliquid', 'backpack', 'lighter'],
    required: true
  },
  apiKey: {
    type: String,
    required: true
  },
  apiSecret: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const CredentialModel = mongoose.model<ICredential>('Credential', CredentialSchema);
