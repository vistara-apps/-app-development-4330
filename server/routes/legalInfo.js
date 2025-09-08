import express from 'express';
import LegalInformation from '../models/LegalInformation.js';

const router = express.Router();

// Get all legal information
router.get('/', async (req, res) => {
  try {
    const { 
      jurisdiction, 
      category, 
      difficulty,
      tags,
      page = 1, 
      limit = 20,
      search 
    } = req.query;

    let query = { isActive: true };

    if (jurisdiction) {
      query.jurisdiction = jurisdiction;
    }

    if (category) {
      query.category = category;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const legalInfo = await LegalInformation.find(query)
      .sort({ viewCount: -1, lastUpdated: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('id title summary category jurisdiction tags difficulty viewCount lastUpdated');

    const total = await LegalInformation.countDocuments(query);

    res.json({
      success: true,
      legalInfo,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Legal info fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch legal information'
    });
  }
});

// Get legal information by ID
router.get('/:infoId', async (req, res) => {
  try {
    const { infoId } = req.params;

    const legalInfo = await LegalInformation.findOne({ 
      $or: [{ _id: infoId }, { id: infoId }],
      isActive: true 
    });

    if (!legalInfo) {
      return res.status(404).json({
        success: false,
        error: 'Legal information not found'
      });
    }

    // Increment view count
    await legalInfo.incrementViews();

    res.json({
      success: true,
      legalInfo
    });
  } catch (error) {
    console.error('Legal info fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch legal information'
    });
  }
});

// Get legal information by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { jurisdiction, page = 1, limit = 20 } = req.query;

    let query = { category, isActive: true };
    
    if (jurisdiction) {
      query.jurisdiction = jurisdiction;
    }

    const legalInfo = await LegalInformation.find(query)
      .sort({ viewCount: -1, lastUpdated: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('id title summary jurisdiction tags difficulty viewCount');

    const total = await LegalInformation.countDocuments(query);

    res.json({
      success: true,
      category,
      legalInfo,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Category fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch category information'
    });
  }
});

// Get popular legal topics
router.get('/popular', async (req, res) => {
  try {
    const { jurisdiction, limit = 10 } = req.query;

    let query = { isActive: true };
    if (jurisdiction) {
      query.jurisdiction = jurisdiction;
    }

    const popularTopics = await LegalInformation.find(query)
      .sort({ viewCount: -1 })
      .limit(parseInt(limit))
      .select('id title summary category viewCount');

    // Get popular categories
    const popularCategories = await LegalInformation.aggregate([
      { $match: query },
      { 
        $group: { 
          _id: '$category', 
          count: { $sum: 1 },
          totalViews: { $sum: '$viewCount' }
        } 
      },
      { $sort: { totalViews: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      popularTopics,
      popularCategories
    });
  } catch (error) {
    console.error('Popular topics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch popular topics'
    });
  }
});

// Search legal information
router.get('/search', async (req, res) => {
  try {
    const { q, jurisdiction, category, difficulty, page = 1, limit = 20 } = req.query;

    let searchQuery = { isActive: true };

    if (q) {
      searchQuery.$or = [
        { title: { $regex: q, $options: 'i' } },
        { summary: { $regex: q, $options: 'i' } },
        { detailedInfo: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    if (jurisdiction) {
      searchQuery.jurisdiction = jurisdiction;
    }

    if (category) {
      searchQuery.category = category;
    }

    if (difficulty) {
      searchQuery.difficulty = difficulty;
    }

    const legalInfo = await LegalInformation.find(searchQuery)
      .sort({ viewCount: -1, lastUpdated: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('id title summary category jurisdiction tags difficulty viewCount');

    const total = await LegalInformation.countDocuments(searchQuery);

    res.json({
      success: true,
      legalInfo,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Legal info search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search legal information'
    });
  }
});

// Get related legal information
router.get('/:infoId/related', async (req, res) => {
  try {
    const { infoId } = req.params;
    const { limit = 5 } = req.query;

    const currentInfo = await LegalInformation.findOne({ 
      $or: [{ _id: infoId }, { id: infoId }],
      isActive: true 
    });

    if (!currentInfo) {
      return res.status(404).json({
        success: false,
        error: 'Legal information not found'
      });
    }

    // Find related information based on category and tags
    const relatedInfo = await LegalInformation.find({
      _id: { $ne: currentInfo._id },
      isActive: true,
      $or: [
        { category: currentInfo.category },
        { tags: { $in: currentInfo.tags } },
        { jurisdiction: currentInfo.jurisdiction }
      ]
    })
    .sort({ viewCount: -1 })
    .limit(parseInt(limit))
    .select('id title summary category tags');

    res.json({
      success: true,
      relatedInfo
    });
  } catch (error) {
    console.error('Related info error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch related information'
    });
  }
});

// Get legal information categories
router.get('/categories', async (req, res) => {
  try {
    const { jurisdiction } = req.query;

    let matchQuery = { isActive: true };
    if (jurisdiction) {
      matchQuery.jurisdiction = jurisdiction;
    }

    const categories = await LegalInformation.aggregate([
      { $match: matchQuery },
      { 
        $group: { 
          _id: '$category', 
          count: { $sum: 1 },
          totalViews: { $sum: '$viewCount' },
          avgDifficulty: { $avg: { 
            $switch: {
              branches: [
                { case: { $eq: ['$difficulty', 'beginner'] }, then: 1 },
                { case: { $eq: ['$difficulty', 'intermediate'] }, then: 2 },
                { case: { $eq: ['$difficulty', 'advanced'] }, then: 3 }
              ],
              default: 1
            }
          }}
        } 
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories'
    });
  }
});

export default router;
