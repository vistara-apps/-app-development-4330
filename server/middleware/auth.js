import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to authenticate users
export async function authenticateUser(req, res, next) {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token. User not found.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token.'
    });
  }
}

// Middleware to authenticate optional users (doesn't fail if no token)
export async function authenticateOptionalUser(req, res, next) {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.userId);
      
      if (user) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
}

// Generate JWT token for user
export function generateToken(userId) {
  return jwt.sign(
    { userId },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Middleware to check if user owns resource
export function checkResourceOwnership(resourceField = 'userId') {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Check if the resource belongs to the authenticated user
    const resourceUserId = req.params[resourceField] || req.body[resourceField];
    
    if (resourceUserId && resourceUserId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only access your own resources.'
      });
    }

    next();
  };
}

// Middleware to validate Farcaster frame requests
export async function validateFrameRequest(req, res, next) {
  try {
    const { untrustedData, trustedData } = req.body;
    
    if (!untrustedData || !trustedData) {
      return res.status(400).json({
        success: false,
        error: 'Invalid frame request format'
      });
    }

    // Basic validation of frame data structure
    if (!untrustedData.fid || !untrustedData.buttonIndex) {
      return res.status(400).json({
        success: false,
        error: 'Missing required frame data'
      });
    }

    // Add frame data to request for use in handlers
    req.frameData = {
      fid: untrustedData.fid,
      buttonIndex: untrustedData.buttonIndex,
      inputText: untrustedData.inputText,
      castId: untrustedData.castId,
      messageBytes: trustedData.messageBytes
    };

    next();
  } catch (error) {
    console.error('Frame validation error:', error);
    res.status(400).json({
      success: false,
      error: 'Invalid frame request'
    });
  }
}

// Rate limiting middleware for expensive operations
export function rateLimitExpensive(maxRequests = 5, windowMs = 60000) {
  const requests = new Map();

  return (req, res, next) => {
    const identifier = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    // Clean old entries
    for (const [key, data] of requests.entries()) {
      if (now - data.timestamp > windowMs) {
        requests.delete(key);
      }
    }

    const userRequests = requests.get(identifier) || { count: 0, timestamp: now };
    
    if (userRequests.count >= maxRequests && now - userRequests.timestamp < windowMs) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((windowMs - (now - userRequests.timestamp)) / 1000)
      });
    }

    if (now - userRequests.timestamp >= windowMs) {
      userRequests.count = 1;
      userRequests.timestamp = now;
    } else {
      userRequests.count++;
    }

    requests.set(identifier, userRequests);
    next();
  };
}
