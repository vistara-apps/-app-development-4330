import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { verifyFarcasterSignature } from '../services/farcaster.js';

const router = express.Router();

// Authenticate user with Farcaster
router.post('/farcaster', [
  body('farcasterId').notEmpty().withMessage('Farcaster ID is required'),
  body('walletAddress').isEthereumAddress().withMessage('Valid wallet address is required'),
  body('signature').optional().isString(),
  body('message').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { farcasterId, walletAddress, signature, message, jurisdiction = 'United States' } = req.body;

    // Verify signature if provided (for production)
    if (signature && message) {
      const isValidSignature = await verifyFarcasterSignature(message, signature, walletAddress);
      if (!isValidSignature) {
        return res.status(401).json({
          success: false,
          error: 'Invalid signature'
        });
      }
    }

    // Find or create user
    let user = await User.findOne({
      $or: [
        { farcasterId },
        { walletAddress: walletAddress.toLowerCase() }
      ]
    });

    if (user) {
      // Update existing user
      user.farcasterId = farcasterId;
      user.walletAddress = walletAddress.toLowerCase();
      user.jurisdiction = jurisdiction;
      user.lastActive = new Date();
      await user.save();
    } else {
      // Create new user
      user = new User({
        farcasterId,
        walletAddress: walletAddress.toLowerCase(),
        jurisdiction
      });
      await user.save();
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        farcasterId: user.farcasterId,
        walletAddress: user.walletAddress,
        jurisdiction: user.jurisdiction,
        queryCount: user.queryCount,
        totalSpent: user.totalSpent,
        createdAt: user.createdAt,
        lastActive: user.lastActive
      }
    });
  } catch (error) {
    console.error('Farcaster auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
});

// Get user profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('-__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

// Update user profile
router.put('/profile/:userId', [
  body('jurisdiction').optional().isString(),
  body('preferences').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.params;
    const { jurisdiction, preferences } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update fields
    if (jurisdiction) {
      user.jurisdiction = jurisdiction;
    }

    if (preferences) {
      user.preferences = { ...user.preferences, ...preferences };
    }

    await user.save();

    res.json({
      success: true,
      user: {
        id: user._id,
        farcasterId: user.farcasterId,
        walletAddress: user.walletAddress,
        jurisdiction: user.jurisdiction,
        queryCount: user.queryCount,
        totalSpent: user.totalSpent,
        preferences: user.preferences,
        lastActive: user.lastActive
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile'
    });
  }
});

// Get user statistics
router.get('/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get additional stats from queries
    const Query = (await import('../models/Query.js')).default;
    
    const queryStats = await Query.aggregate([
      { $match: { userId: user._id } },
      {
        $group: {
          _id: null,
          totalQueries: { $sum: 1 },
          completedQueries: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          totalSpent: { $sum: '$cost' },
          avgCost: { $avg: '$cost' },
          recentQueries: { $push: '$$ROOT' }
        }
      }
    ]);

    const stats = queryStats[0] || {
      totalQueries: 0,
      completedQueries: 0,
      totalSpent: 0,
      avgCost: 0
    };

    res.json({
      success: true,
      stats: {
        user: {
          id: user._id,
          farcasterId: user.farcasterId,
          jurisdiction: user.jurisdiction,
          memberSince: user.createdAt,
          lastActive: user.lastActive
        },
        queries: {
          total: stats.totalQueries,
          completed: stats.completedQueries,
          successRate: stats.totalQueries > 0 ? (stats.completedQueries / stats.totalQueries * 100).toFixed(1) : 0
        },
        spending: {
          total: stats.totalSpent,
          average: stats.avgCost || 0
        }
      }
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics'
    });
  }
});

// Verify wallet ownership
router.post('/verify-wallet', [
  body('walletAddress').isEthereumAddress().withMessage('Valid wallet address is required'),
  body('signature').notEmpty().withMessage('Signature is required'),
  body('message').notEmpty().withMessage('Message is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { walletAddress, signature, message } = req.body;

    // Verify the signature
    const isValid = await verifyFarcasterSignature(message, signature, walletAddress);

    res.json({
      success: true,
      verified: isValid,
      walletAddress: walletAddress.toLowerCase()
    });
  } catch (error) {
    console.error('Wallet verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Wallet verification failed'
    });
  }
});

export default router;
