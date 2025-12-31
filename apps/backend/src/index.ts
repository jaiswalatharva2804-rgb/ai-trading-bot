import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import { signupSchema, signinSchema } from '@repo/common';
import { UserModel, WorkflowModel, CredentialModel, ExecutionModel } from '@repo/db';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());

// Disable buffering - don't queue operations
mongoose.set('bufferCommands', false);
mongoose.set('bufferTimeoutMS', 0);

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URL || 'mongodb://localhost:27017/ai-trading-bot';

let isDBConnected = false;

// Connect with proper settings
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    isDBConnected = true;
    console.log('✅ Connected to MongoDB successfully');
    console.log('Database:', mongoose.connection.name);
    console.log('Connection state:', mongoose.connection.readyState);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

connectDB();

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
  isDBConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
  isDBConnected = false;
});

// Middleware to check DB connection
const checkDBConnection = (req: Request, res: Response, next: Function) => {
  if (!isDBConnected || mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database connection not ready. Please try again in a moment.' 
    });
  }
  next();
};

// Root route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'AI Trading Bot Backend API',
    status: 'running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    endpoints: {
      auth: ['/signup', '/signin'],
      workflows: ['/workflows', '/workflows/:id'],
      credentials: ['/credentials', '/credentials/:userId'],
      executions: ['/workflows/executions/:id'],
      nodes: ['/nodes']
    }
  });
});

// Test database write with timeout
app.get('/test-db', async (req: Request, res: Response) => {
  try {
    console.log('🧪 Testing database write...');
    console.log('MongoDB state:', mongoose.connection.readyState);
    
    const testUser = new UserModel({
      username: `test_${Date.now()}`,
      password: 'test123456',
      name: 'Test User'
    });
    
    // Add timeout to the save operation
    const savePromise = testUser.save();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout after 5 seconds')), 5000)
    );
    
    await Promise.race([savePromise, timeoutPromise]);
    
    console.log('✅ Test user created:', testUser._id);
    res.json({ 
      success: true,
      message: 'Database write successful',
      userId: testUser._id
    });
  } catch (error: any) {
    console.error('❌ Database test failed:', error);
    res.status(500).json({ 
      success: false,
      message: 'Database write failed',
      error: error.message,
      readyState: mongoose.connection.readyState
    });
  }
});

app.post('/signin', async (req: Request, res: Response) => { 
     const { success, data } =signinSchema.safeParse(req.body);
    if (!success) {
        res.status(403).json({
            message: "Invalid signup data",
        });
        return;
    }
    
    try {
        const user = await UserModel.findOne({
            username: data.username,
            password: data.password

        });
        if(user){ 
            const token = jwt.sign(
                { userId: user._id, username: user.username },
                process.env.JWT_SECRET || 'default_secret_key',
                { expiresIn: '1h' }
            );
            res.status(200).json({
                message: "User signed in successfully",
                token: token
            });
            return;
        }
        res.status(401).json({
            message: "Invalid username or password",
        });
    } catch (error) {
        res.status(500).json({
            message: "Error signing in user",
            error: error instanceof Error ? error.message : "Unknown error"
        });
    }
})

app.post('/signup', async (req: Request, res: Response) => { 
    console.log('📝 Signup attempt - Body:', JSON.stringify(req.body));
    console.log('📊 MongoDB state:', mongoose.connection.readyState);
    
    try {
        // Validate input
        const parseResult = signupSchema.safeParse(req.body);
        
        if (!parseResult.success) {
            console.log('❌ Validation failed:', parseResult.error.errors);
            return res.status(400).json({
                success: false,
                message: "Invalid input data",
                errors: parseResult.error.errors
            });
        }
        
        const { username, password, name } = parseResult.data;
        console.log(`✅ Validation passed for user: ${username}`);
        
        // Check MongoDB connection
        if (mongoose.connection.readyState !== 1) {
            console.log('❌ MongoDB not connected');
            return res.status(503).json({
                success: false,
                message: "Database connection issue. Please try again."
            });
        }
        
        // Create user directly without checking if exists
        // MongoDB will throw error if username is duplicate (unique index)
        console.log('🔄 Creating user directly...');
        const user = new UserModel({
            username,
            password,
            name
        });
        
        // Set a timeout for the save operation
        const savePromise = user.save();
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Database operation timeout')), 5000)
        );
        
        await Promise.race([savePromise, timeoutPromise]);
        
        console.log(`✅ User created successfully: ${user._id}`);
        
        return res.status(201).json({
            success: true,
            message: "Account created successfully! You can now sign in.",
            userId: user._id
        });
        
    } catch (error: any) {
        console.error('❌ Signup error:', error);
        
        // Handle timeout
        if (error.message === 'Database operation timeout') {
            return res.status(503).json({
                success: false,
                message: "Database connection timeout. Please check your network and try again."
            });
        }
        
        // Handle duplicate username error
        if (error.code === 11000 || error.message?.includes('duplicate key')) {
            return res.status(409).json({
                success: false,
                message: "Username already taken. Please choose another."
            });
        }
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: "Invalid data provided",
                error: error.message
            });
        }
        
        // Generic error
        return res.status(500).json({
            success: false,
            message: "Failed to create account. Please try again.",
            error: error.message
        });
    }
});

app.post('/workflows', async (req: Request, res: Response) => { 
    try {
        const { userId, name, nodes, edges } = req.body;
        
        if (!userId || !name) {
            res.status(400).json({ message: 'userId and name are required' });
            return;
        }

        const workflow = await WorkflowModel.create({
            userId,
            name,
            nodes: nodes || [],
            edges: edges || [],
            isActive: false
        });

        res.status(201).json({
            message: 'Workflow created successfully',
            workflow
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error creating workflow',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
})
app.put('/workflows', async (req: Request, res: Response) => { 
    try {
        const { workflowId, name, nodes, edges, isActive } = req.body;
        
        if (!workflowId) {
            res.status(400).json({ message: 'workflowId is required' });
            return;
        }

        const updateData: any = { updatedAt: new Date() };
        if (name) updateData.name = name;
        if (nodes) updateData.nodes = nodes;
        if (edges) updateData.edges = edges;
        if (typeof isActive === 'boolean') updateData.isActive = isActive;

        const workflow = await WorkflowModel.findByIdAndUpdate(
            workflowId,
            updateData,
            { new: true }
        );

        if (!workflow) {
            res.status(404).json({ message: 'Workflow not found' });
            return;
        }

        res.json({
            message: 'Workflow updated successfully',
            workflow
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error updating workflow',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
})

app.get('/workflows/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const workflow = await WorkflowModel.findById(id);

        if (!workflow) {
            res.status(404).json({ message: 'Workflow not found' });
            return;
        }

        res.json({ workflow });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching workflow',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
})

app.get('/workflows/executions/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const executions = await ExecutionModel.find({ workflowId: id }).sort({ startedAt: -1 });

        res.json({
            workflowId: id,
            executions
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching executions',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
})

app.post('/credentials/', async (req: Request, res: Response) => {
    try {
        const { userId, exchange, apiKey, apiSecret } = req.body;

        if (!userId || !exchange || !apiKey || !apiSecret) {
            res.status(400).json({ message: 'All fields are required' });
            return;
        }

        const credential = await CredentialModel.create({
            userId,
            exchange,
            apiKey,
            apiSecret
        });

        res.status(201).json({
            message: 'Credentials saved successfully',
            credentialId: credential._id
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error saving credentials',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
})

app.get('/credentials/:userId', async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const credentials = await CredentialModel.find({ userId }).select('-apiSecret');

        res.json({ credentials });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching credentials',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
})

app.get('/nodes/', (req: Request, res: Response) => {
    const nodes = {
        triggers: [
            {
                id: 'timer',
                name: 'Timer Trigger',
                description: 'Execute workflow at scheduled time',
                icon: '🕐'
            },
            {
                id: 'price',
                name: 'Price Trigger',
                description: 'Execute when price reaches target',
                icon: '💰'
            }
        ],
        actions: [
            {
                id: 'hyperliquid',
                name: 'Hyperliquid',
                description: 'Execute trade on Hyperliquid',
                icon: '🚀'
            },
            {
                id: 'backpack',
                name: 'Backpack',
                description: 'Execute trade on Backpack',
                icon: '🎒'
            },
            {
                id: 'lighter',
                name: 'Lighter',
                description: 'Execute trade on Lighter',
                icon: '💡'
            }
        ]
    };

    res.json(nodes);
})


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
