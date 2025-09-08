import express from 'express';
import { body, validationResult } from 'express-validator';
import Template from '../models/Template.js';
import { generateTemplate } from '../services/openai.js';

const router = express.Router();

// Get all templates
router.get('/', async (req, res) => {
  try {
    const { 
      jurisdiction, 
      category, 
      isPremium, 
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

    if (isPremium !== undefined) {
      query.isPremium = isPremium === 'true';
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { usageContext: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const templates = await Template.find(query)
      .sort({ usageCount: -1, title: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('id title usageContext category jurisdiction cost isPremium tags difficulty usageCount');

    const total = await Template.countDocuments(query);

    res.json({
      success: true,
      templates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Templates fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch templates'
    });
  }
});

// Get template by ID
router.get('/:templateId', async (req, res) => {
  try {
    const { templateId } = req.params;

    const template = await Template.findOne({ 
      $or: [{ _id: templateId }, { id: templateId }],
      isActive: true 
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Template not found'
      });
    }

    res.json({
      success: true,
      template
    });
  } catch (error) {
    console.error('Template fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch template'
    });
  }
});

// Generate template with user data
router.post('/:templateId/generate', [
  body('userData').isObject().withMessage('User data must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { templateId } = req.params;
    const { userData } = req.body;

    const template = await Template.findOne({ 
      $or: [{ _id: templateId }, { id: templateId }],
      isActive: true 
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Template not found'
      });
    }

    // Validate required fields
    const missingFields = template.requiredFields
      .filter(field => field.required && !userData[field.fieldName])
      .map(field => field.fieldName);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        missingFields
      });
    }

    // Generate the document
    const generatedContent = template.generateWithData(userData);

    // Increment usage count
    await template.incrementUsage();

    res.json({
      success: true,
      generatedDocument: {
        title: template.title,
        content: generatedContent,
        disclaimer: template.disclaimer,
        generatedAt: new Date(),
        templateId: template.id
      }
    });
  } catch (error) {
    console.error('Template generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate document'
    });
  }
});

// Get template categories
router.get('/categories', async (req, res) => {
  try {
    const { jurisdiction } = req.query;

    let matchQuery = { isActive: true };
    if (jurisdiction) {
      matchQuery.jurisdiction = jurisdiction;
    }

    const categories = await Template.aggregate([
      { $match: matchQuery },
      { 
        $group: { 
          _id: '$category', 
          count: { $sum: 1 },
          avgCost: { $avg: '$cost' },
          premiumCount: { 
            $sum: { $cond: ['$isPremium', 1, 0] } 
          }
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

// Create AI-generated template
router.post('/ai-generate', [
  body('templateType').notEmpty().withMessage('Template type is required'),
  body('description').isLength({ min: 10, max: 500 }).withMessage('Description must be between 10 and 500 characters'),
  body('jurisdiction').notEmpty().withMessage('Jurisdiction is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { templateType, description, jurisdiction, userDetails = {} } = req.body;

    // Generate template using AI
    const generatedTemplate = await generateTemplate(templateType, {
      description,
      jurisdiction,
      ...userDetails
    }, jurisdiction);

    res.json({
      success: true,
      generatedTemplate: {
        type: templateType,
        content: generatedTemplate,
        jurisdiction,
        generatedAt: new Date(),
        disclaimer: 'This AI-generated template is for informational purposes only and does not constitute legal advice. Please review carefully and consult with a qualified attorney before use.'
      }
    });
  } catch (error) {
    console.error('AI template generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate AI template'
    });
  }
});

// Get popular templates
router.get('/popular', async (req, res) => {
  try {
    const { jurisdiction, limit = 10 } = req.query;

    let query = { isActive: true };
    if (jurisdiction) {
      query.jurisdiction = jurisdiction;
    }

    const popularTemplates = await Template.find(query)
      .sort({ usageCount: -1 })
      .limit(parseInt(limit))
      .select('id title usageContext category usageCount cost isPremium');

    res.json({
      success: true,
      templates: popularTemplates
    });
  } catch (error) {
    console.error('Popular templates error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch popular templates'
    });
  }
});

// Search templates
router.get('/search', async (req, res) => {
  try {
    const { q, jurisdiction, category, page = 1, limit = 20 } = req.query;

    let searchQuery = { isActive: true };

    if (q) {
      searchQuery.$or = [
        { title: { $regex: q, $options: 'i' } },
        { usageContext: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    if (jurisdiction) {
      searchQuery.jurisdiction = jurisdiction;
    }

    if (category) {
      searchQuery.category = category;
    }

    const templates = await Template.find(searchQuery)
      .sort({ usageCount: -1, title: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('id title usageContext category jurisdiction cost isPremium tags usageCount');

    const total = await Template.countDocuments(searchQuery);

    res.json({
      success: true,
      templates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Template search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search templates'
    });
  }
});

export default router;
