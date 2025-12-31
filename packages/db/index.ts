import mongoose , {Schema} from 'mongoose';
const usernameSchema = new mongoose.Schema({
    username: {
    type: String,
    required: true,
    unique: true
    },
    name: {
    type: String,
    required: true,
    },
    password: {
    type: String,
    required: true
    }
});


const Nodedataschema=new Schema({
        kind: { type: String, enum: ['trigger','action'],},
        metadata: Schema.Types.Mixed
},{ _id : false });


const positionschema=new Schema({
    x: { type: Number, required: true },
    y: { type: Number, required: true }
},{ _id : false });


const NodeSchema = new Schema({ 
    Id: { type: String, required: true },
    position:{positionschema},
    Credential:Schema.Types.Mixed,
   type:{
    type:mongoose.Types.ObjectId,
    ref:'Nodes',
    data: Nodedataschema  
   }
},{ _id : false });


const EdgeSchema = new Schema({
    id: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
},{ _id : false });


const workflowSchema = new Schema({
    UserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
   nodes :[NodeSchema],
   edges :[EdgeSchema]
   
});

const credebtailtypeSchema = new Schema({
    tittle: { type: String, required: true },
    required : { type: Boolean, required: true },
});


const ExecutionSchema = new Schema({
    workflowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow' },
    status: { type: String, enum: ['pending', 'in_progress', 'completed', 'failed'], default: 'pending' },  
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
});


const NodeTypeSchema = new Schema({
   tittle: { type: String, required: true },
    type: { type: String, enum: ['trigger','action'], required: true },
    description : { type: String , required: true },
    credentailtype: [credebtailtypeSchema],
});


export const UserModel = mongoose.model('User', usernameSchema);
export const WorkflowModel = mongoose.model('Workflow', workflowSchema);  
export const NodeType = mongoose.model('NodeType', NodeTypeSchema);
export const Execution = mongoose.model('Execution', ExecutionSchema);