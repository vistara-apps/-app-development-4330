import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import queryRoutes from './routes/queries.js';
import templateRoutes from './routes/templates.js';
import legalInfoRoutes from './routes/legalInfo.js';
import frameRoutes from './routes/frame.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.openai.com", "https://openrouter.ai"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://legalease-frame.vercel.app', 'https://warpcast.com']
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parsing middleware
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/legal-info', legalInfoRoutes);
app.use('/api/frame', frameRoutes);

// Frame metadata endpoint
app.get('/frame', (req, res) => {
  const frameHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>LegalEase Frame</title>
        
        <!-- Frame metadata -->
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/image" />
        <meta property="fc:frame:button:1" content="Get Legal Advice" />
        <meta property="fc:frame:button:2" content="Browse Templates" />
        <meta property="fc:frame:button:3" content="Know Your Rights" />
        <meta property="fc:frame:post_url" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/action" />
        
        <!-- Open Graph metadata -->
        <meta property="og:title" content="LegalEase Frame" />
        <meta property="og:description" content="Understand your rights, act with confidence. Get instant legal guidance powered by AI." />
        <meta property="og:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/image" />
        
        <!-- Twitter metadata -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="LegalEase Frame" />
        <meta name="twitter:description" content="Understand your rights, act with confidence." />
        <meta name="twitter:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/image" />
      </head>
      <body>
        <h1>LegalEase Frame</h1>
        <p>Understand your rights, act with confidence.</p>
        <p>This is a Farcaster Frame. View it in a compatible client like Warpcast.</p>
      </body>
    </html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.send(frameHtml);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.message
    });
  }
  
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid ID format'
    });
  }
  
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/legalease', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  
  // Start server
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Frame endpoint: http://localhost:${PORT}/frame`);
    console.log(`Health check: http://localhost:${PORT}/health`);
  });
})
.catch((error) => {
  console.error('Database connection error:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  mongoose.connection.close(() => {
    console.log('Database connection closed');
    process.exit(0);
  });
});

export default app;
