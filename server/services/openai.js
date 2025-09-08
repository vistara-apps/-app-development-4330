import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://openrouter.ai/api/v1",
});

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'google/gemini-2.0-flash-001';

export async function generateLegalAdvice(query, jurisdiction = 'United States') {
  try {
    const prompt = `You are a helpful legal assistant providing plain-language legal information for ${jurisdiction}.

Query: ${query}

Please provide a comprehensive response that includes:

1. **Legal Rights Summary**: A clear, concise explanation of the relevant legal rights and protections

2. **Actionable Steps**: Specific, numbered steps the person should take, prioritized by importance

3. **Important Considerations**: Key factors, deadlines, or requirements they should be aware of

4. **When to Seek Help**: Clear guidance on when professional legal assistance is necessary

5. **Resources**: Mention relevant laws, regulations, or official resources (but don't include specific URLs)

Format your response in clear sections with headers. Keep the language accessible and avoid legal jargon where possible. Include appropriate disclaimers about this being general information, not legal advice.

Remember to tailor your advice specifically to ${jurisdiction} laws and procedures.`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800,
      temperature: 0.3,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate advice at this time.';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate legal advice');
  }
}

export async function generateTemplate(templateType, details, jurisdiction = 'United States') {
  try {
    const prompt = `Generate a professional ${templateType} template for ${jurisdiction} with the following requirements:

Details: ${JSON.stringify(details)}

Requirements:
1. Make it legally appropriate and professional
2. Include clear placeholders for customization (use {{FIELD_NAME}} format)
3. Include proper legal disclaimers
4. Follow standard formatting for this type of document
5. Ensure compliance with ${jurisdiction} requirements where applicable

The template should be ready to use with minimal modifications. Include guidance comments where helpful.

Add a disclaimer at the end stating this is a template for informational purposes only and legal review is recommended.`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
      temperature: 0.2,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate template at this time.';
  } catch (error) {
    console.error('Template generation error:', error);
    throw new Error('Failed to generate template');
  }
}

export async function generateLegalSummary(topic, jurisdiction = 'United States') {
  try {
    const prompt = `Create a comprehensive but accessible legal information summary about "${topic}" for ${jurisdiction}.

Structure your response as follows:

1. **Overview**: Brief explanation of what this legal area covers

2. **Key Rights & Protections**: Main legal rights and protections available

3. **Common Situations**: Typical scenarios where this applies

4. **Important Steps**: What someone should do if they encounter this situation

5. **Red Flags**: Warning signs that indicate immediate legal attention is needed

6. **Resources**: Types of help available (legal aid, government agencies, etc.)

Keep the language clear and accessible. Focus on practical, actionable information. Include appropriate disclaimers.

Target length: 400-600 words.`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 700,
      temperature: 0.3,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate summary at this time.';
  } catch (error) {
    console.error('Legal summary generation error:', error);
    throw new Error('Failed to generate legal summary');
  }
}

export async function categorizeQuery(query) {
  try {
    const prompt = `Analyze this legal query and categorize it. Return only the category name from this list:

Categories: housing, employment, consumer, family, criminal, immigration, business, personal-injury, bankruptcy, estate-planning, other

Query: "${query}"

Return only the most appropriate category name, nothing else.`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 10,
      temperature: 0.1,
    });

    const category = completion.choices[0]?.message?.content?.trim().toLowerCase();
    
    // Validate category
    const validCategories = [
      'housing', 'employment', 'consumer', 'family', 
      'criminal', 'immigration', 'business', 'personal-injury',
      'bankruptcy', 'estate-planning', 'other'
    ];
    
    return validCategories.includes(category) ? category : 'other';
  } catch (error) {
    console.error('Query categorization error:', error);
    return 'other';
  }
}

export async function extractKeywords(text) {
  try {
    const prompt = `Extract 3-5 relevant legal keywords/tags from this text. Return them as a comma-separated list, lowercase, no extra formatting:

Text: "${text}"

Focus on legal concepts, areas of law, and key terms that would help categorize or search for this content.`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 50,
      temperature: 0.2,
    });

    const keywords = completion.choices[0]?.message?.content?.trim();
    return keywords ? keywords.split(',').map(k => k.trim()) : [];
  } catch (error) {
    console.error('Keyword extraction error:', error);
    return [];
  }
}

export async function generateFollowUpQuestions(query, advice) {
  try {
    const prompt = `Based on this legal query and advice, generate 3 relevant follow-up questions someone might have:

Original Query: "${query}"

Advice Given: "${advice.substring(0, 300)}..."

Generate 3 specific, practical follow-up questions that would naturally arise from this situation. Return them as a simple numbered list.`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
      temperature: 0.4,
    });

    const questions = completion.choices[0]?.message?.content?.trim();
    return questions ? questions.split('\n').filter(q => q.trim()) : [];
  } catch (error) {
    console.error('Follow-up questions generation error:', error);
    return [];
  }
}

export async function validateLegalContent(content) {
  try {
    const prompt = `Review this legal content for potential issues. Check for:
1. Inappropriate legal advice (vs. information)
2. Jurisdiction-specific accuracy concerns
3. Missing important disclaimers
4. Potentially harmful guidance

Content: "${content}"

Return a JSON object with: {"isValid": boolean, "concerns": ["list of concerns"], "suggestions": ["list of improvements"]}`;

    const completion = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
      temperature: 0.1,
    });

    try {
      return JSON.parse(completion.choices[0]?.message?.content || '{"isValid": true, "concerns": [], "suggestions": []}');
    } catch (parseError) {
      return { isValid: true, concerns: [], suggestions: [] };
    }
  } catch (error) {
    console.error('Content validation error:', error);
    return { isValid: true, concerns: [], suggestions: [] };
  }
}
