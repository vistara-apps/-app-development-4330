import express from 'express';
import { createCanvas, loadImage } from 'canvas';
import { generateLegalAdvice } from '../services/openai.js';
import { validateFrameMessage } from '../services/farcaster.js';

const router = express.Router();

// Generate frame image
router.get('/image', async (req, res) => {
  try {
    const canvas = createCanvas(1200, 630);
    const ctx = canvas.getContext('2d');

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, '#1e1b4b');
    gradient.addColorStop(0.5, '#7c3aed');
    gradient.addColorStop(1, '#ec4899');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 630);

    // Add decorative elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(200, 150, 100, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(1000, 480, 80, 0, Math.PI * 2);
    ctx.fill();

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('LegalEase Frame', 600, 200);

    // Tagline
    ctx.font = '36px Arial';
    ctx.fillText('Understand your rights, act with confidence', 600, 280);

    // Features
    ctx.font = '24px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('✓ Plain-language legal advice', 200, 380);
    ctx.fillText('✓ Jurisdiction-specific guidance', 200, 420);
    ctx.fillText('✓ Actionable next steps', 200, 460);
    ctx.fillText('✓ Document templates', 200, 500);

    // Call to action
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Click below to get started!', 600, 580);

    const buffer = canvas.toBuffer('image/png');
    
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buffer);
  } catch (error) {
    console.error('Error generating frame image:', error);
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

// Handle frame actions
router.post('/action', async (req, res) => {
  try {
    const { untrustedData, trustedData } = req.body;
    
    // Validate frame message (in production, verify with Farcaster)
    const isValid = await validateFrameMessage(trustedData);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid frame message' });
    }

    const buttonIndex = untrustedData.buttonIndex;
    const fid = untrustedData.fid;

    let responseHtml = '';

    switch (buttonIndex) {
      case 1: // Get Legal Advice
        responseHtml = generateAdviceFrame();
        break;
      case 2: // Browse Templates
        responseHtml = generateTemplatesFrame();
        break;
      case 3: // Know Your Rights
        responseHtml = generateRightsFrame();
        break;
      default:
        responseHtml = generateDefaultFrame();
    }

    res.setHeader('Content-Type', 'text/html');
    res.send(responseHtml);
  } catch (error) {
    console.error('Error handling frame action:', error);
    res.status(500).json({ error: 'Failed to process action' });
  }
});

// Generate advice input frame
function generateAdviceFrame() {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>LegalEase - Get Advice</title>
        
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/advice-image" />
        <meta property="fc:frame:input:text" content="Describe your legal situation..." />
        <meta property="fc:frame:button:1" content="Get Advice ($0.01)" />
        <meta property="fc:frame:button:2" content="← Back" />
        <meta property="fc:frame:post_url" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/advice" />
      </head>
      <body>
        <h1>Describe Your Legal Situation</h1>
        <p>Enter your question to get personalized legal guidance.</p>
      </body>
    </html>
  `;
}

// Generate templates frame
function generateTemplatesFrame() {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>LegalEase - Templates</title>
        
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/templates-image" />
        <meta property="fc:frame:button:1" content="Demand Letter" />
        <meta property="fc:frame:button:2" content="Lease Agreement" />
        <meta property="fc:frame:button:3" content="Employment" />
        <meta property="fc:frame:button:4" content="← Back" />
        <meta property="fc:frame:post_url" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/template" />
      </head>
      <body>
        <h1>Legal Document Templates</h1>
        <p>Choose a template category to get started.</p>
      </body>
    </html>
  `;
}

// Generate rights information frame
function generateRightsFrame() {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>LegalEase - Know Your Rights</title>
        
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/rights-image" />
        <meta property="fc:frame:button:1" content="Housing Rights" />
        <meta property="fc:frame:button:2" content="Employment Rights" />
        <meta property="fc:frame:button:3" content="Consumer Rights" />
        <meta property="fc:frame:button:4" content="← Back" />
        <meta property="fc:frame:post_url" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/rights" />
      </head>
      <body>
        <h1>Know Your Rights</h1>
        <p>Learn about your legal rights in common situations.</p>
      </body>
    </html>
  `;
}

// Generate default frame
function generateDefaultFrame() {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>LegalEase Frame</title>
        
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/image" />
        <meta property="fc:frame:button:1" content="Get Legal Advice" />
        <meta property="fc:frame:button:2" content="Browse Templates" />
        <meta property="fc:frame:button:3" content="Know Your Rights" />
        <meta property="fc:frame:post_url" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/action" />
      </head>
      <body>
        <h1>LegalEase Frame</h1>
        <p>Understand your rights, act with confidence.</p>
      </body>
    </html>
  `;
}

// Handle advice requests
router.post('/advice', async (req, res) => {
  try {
    const { untrustedData, trustedData } = req.body;
    const inputText = untrustedData.inputText;
    
    if (!inputText || inputText.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide a legal question' });
    }

    // Generate advice using OpenAI
    const advice = await generateLegalAdvice(inputText, 'United States');
    
    // Create response frame with advice
    const responseHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>LegalEase - Your Advice</title>
          
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/advice-result?advice=${encodeURIComponent(advice.substring(0, 200))}" />
          <meta property="fc:frame:button:1" content="Get More Advice" />
          <meta property="fc:frame:button:2" content="Browse Templates" />
          <meta property="fc:frame:button:3" content="← Home" />
          <meta property="fc:frame:post_url" content="${process.env.BASE_URL || 'http://localhost:3001'}/api/frame/action" />
        </head>
        <body>
          <h1>Your Legal Advice</h1>
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
              <strong>⚠️ Disclaimer:</strong> This is general legal information, not legal advice. 
              Consult with a qualified attorney for specific legal matters.
            </div>
            <div style="white-space: pre-wrap; line-height: 1.6;">
              ${advice}
            </div>
          </div>
        </body>
      </html>
    `;

    res.setHeader('Content-Type', 'text/html');
    res.send(responseHtml);
  } catch (error) {
    console.error('Error generating advice:', error);
    res.status(500).json({ error: 'Failed to generate advice' });
  }
});

export default router;
