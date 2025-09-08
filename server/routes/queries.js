import express from 'express';
import { body, validationResult } from 'express-validator';
import Query from '../models/Query.js';
import User from '../models/User.js';
import { generateLegalAdvice } from '../services/openai.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// Create a new legal query
router.post('/', [
  body('queryString').isLength({ min: 10, max: 1000 }).withMessage('Query must be between 10 and 1000 characters'),
  body('jurisdiction').notEmpty().withMessage('Jurisdiction is required'),
  body('farcasterId').optional().isString(),
  body('walletAddress').optional().isEthereumAddress()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { queryString, jurisdiction, farcasterId, walletAddress, responseType = 'advice' } = req.body;

    // Find or create user
    let user = null;
    if (farcasterId && walletAddress) {
      user = await User.findOneAndUpdate(
        { $or: [{ farcasterId }, { walletAddress: walletAddress.toLowerCase() }] },
        { 
          farcasterId, 
          walletAddress: walletAddress.toLowerCase(), 
          jurisdiction,
          lastActive: new Date()
        },
        { upsert: true, new: true }
      );
    }

    // Create query
    const query = new Query({
      userId: user?._id,
      queryString,
      jurisdiction,
      responseType,
      status: 'pending'
    });

    await query.save();

    // Generate response based on type
    let response = {};
    
    try {
      if (responseType === 'advice') {
        const advice = await generateLegalAdvice(queryString, jurisdiction);
        
        // Parse the advice into structured format
        const lines = advice.split('\n').filter(line => line.trim());
        const summary = lines[0] || advice.substring(0, 200);
        const actionableSteps = lines.filter(line => 
          line.includes('1.') || line.includes('2.') || line.includes('3.') ||
          line.includes('•') || line.includes('-')
        );

        response = {
          summary,
          detailedInfo: advice,
          actionableSteps,
          resources: [
            {
              title: 'Legal Aid Directory',
              url: 'https://www.lsc.gov/find-legal-aid',
              type: 'contact'
            },
            {
              title: 'Court Self-Help Resources',
              url: 'https://www.courts.gov/self-help',
              type: 'guide'
            }
          ]
        };
      }

      // Update query with response
      query.response = response;
      query.status = 'completed';
      await query.save();

      // Update user stats
      if (user) {
        await user.incrementQueryCount();
      }

      res.status(201).json({
        success: true,
        query: {
          id: query._id,
          queryString: query.queryString,
          jurisdiction: query.jurisdiction,
          response: query.response,
          status: query.status,
          timestamp: query.timestamp
        }
      });

    } catch (aiError) {
      console.error('AI generation error:', aiError);
      query.status = 'failed';
      await query.save();
      
      res.status(500).json({
        success: false,
        error: 'Failed to generate legal advice',
        queryId: query._id
      });
    }

  } catch (error) {
    console.error('Query creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process query'
    });
  }
});

// Get user's query history
router.get('/history/:userId', authenticateUser, async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const queries = await Query.find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('queryString jurisdiction response.summary status timestamp cost');

    const total = await Query.countDocuments({ userId });

    res.json({
      success: true,
      queries,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Query history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch query history'
    });
  }
});

// Get specific query details
router.get('/:queryId', async (req, res) => {
  try {
    const { queryId } = req.params;

    const query = await Query.findById(queryId)
      .populate('userId', 'farcasterId jurisdiction');

    if (!query) {
      return res.status(404).json({
        success: false,
        error: 'Query not found'
      });
    }

    res.json({
      success: true,
      query
    });
  } catch (error) {
    console.error('Query fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch query'
    });
  }
});

// Search queries by tags or content
router.get('/search', async (req, res) => {
  try {
    const { q, jurisdiction, tags, category, page = 1, limit = 10 } = req.query;

    let searchQuery = { status: 'completed' };

    if (q) {
      searchQuery.$text = { $search: q };
    }

    if (jurisdiction) {
      searchQuery.jurisdiction = jurisdiction;
    }

    if (tags) {
      searchQuery.tags = { $in: tags.split(',') };
    }

    const queries = await Query.find(searchQuery)
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('queryString jurisdiction response.summary tags timestamp');

    const total = await Query.countDocuments(searchQuery);

    res.json({
      success: true,
      queries,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Query search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search queries'
    });
  }
});

// Get popular queries/topics
router.get('/popular', async (req, res) => {
  try {
    const { jurisdiction, limit = 10 } = req.query;

    let matchQuery = { status: 'completed' };
    if (jurisdiction) {
      matchQuery.jurisdiction = jurisdiction;
    }

    const popularTopics = await Query.aggregate([
      { $match: matchQuery },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) }
    ]);

    const recentQueries = await Query.find(matchQuery)
      .sort({ timestamp: -1 })
      .limit(5)
      .select('queryString response.summary timestamp');

    res.json({
      success: true,
      popularTopics,
      recentQueries
    });
  } catch (error) {
    console.error('Popular queries error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch popular queries'
    });
  }
});

export default router;
