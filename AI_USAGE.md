# AI Integration Guide — Pandit Ji Consultancy CRM

This document describes the AI service layer architecture and how to integrate OpenAI (or other LLM providers) into the Astrologer CRM.

## Architecture Overview

The AI functionality is isolated in a dedicated service layer, following clean architecture principles:

```
frontend/src/pages/AITools.jsx          → UI for AI tools
frontend/src/pages/consultations/       → Per-consultation AI actions
frontend/src/services/index.js          → aiAPI client

backend/src/routes/aiRoutes.js          → API routes
backend/src/controllers/aiController.js → Request handling
backend/src/services/aiService.js       → ★ Core AI logic (swap point)
```

## Current Implementation

The `aiService.js` currently provides **intelligent mock responses** based on:
- Consultation type (Horoscope, Kundli, Career, etc.)
- Problems discussed (keyword matching)
- Client context from consultation records

This allows full end-to-end testing without API costs while maintaining the same interface as a real LLM integration.

### Available Functions

| Function | Input | Output |
|----------|-------|--------|
| `generateConsultationSummary()` | Client name, notes, problems, remedies, type | Formatted markdown summary |
| `suggestRemedies()` | Problems, consultation type | Array of Vedic remedies + reasoning |
| `generateFollowUpNotes()` | Client context, follow-up date | Structured follow-up agenda |
| `suggestGemstones()` | Problems, consultation type | Planet-gemstone recommendations |

## API Endpoints

All endpoints require JWT authentication.

### Generate Consultation Summary
```http
POST /api/ai/summary/:consultationId
Authorization: Bearer <token>
```
Generates and saves an AI summary to the consultation record.

### Suggest Remedies
```http
POST /api/ai/remedies
Authorization: Bearer <token>
Content-Type: application/json

{
  "problemsDiscussed": "Career stagnation and financial difficulties",
  "consultationType": "CAREER"
}
```

### Generate Follow-up Notes
```http
POST /api/ai/follow-up
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientName": "Rahul Verma",
  "consultationNotes": "Discussed Saturn dasha effects",
  "problemsDiscussed": "Job change timing",
  "remediesSuggested": "Chant Shani mantra on Saturdays",
  "followUpDate": "2026-07-15"
}
```

### Suggest Gemstones
```http
POST /api/ai/gemstones
Authorization: Bearer <token>
Content-Type: application/json

{
  "problemsDiscussed": "Marriage delay",
  "consultationType": "MATCHMAKING"
}
```

## OpenAI Integration Guide

### Step 1: Install OpenAI SDK

```bash
cd backend
npm install openai
```

### Step 2: Add Environment Variables

```env
# backend/.env
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-4o-mini
AI_ENABLED=true
```

### Step 3: Create OpenAI Client

Create `backend/src/config/openai.js`:

```javascript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default openai;
```

### Step 4: Update aiService.js

Replace mock logic with OpenAI calls. Example for `generateConsultationSummary`:

```javascript
import openai from '../config/openai.js';

const SYSTEM_PROMPT = `You are an expert Vedic astrologer assistant for Pandit Ji Consultancy.
Generate professional consultation summaries in markdown format.
Include: session overview, key concerns, remedial measures, astrological assessment, and next steps.
Use respectful, traditional Indian astrology terminology.`;

export const generateConsultationSummary = async (data) => {
  if (process.env.AI_ENABLED !== 'true') {
    // Fall back to mock implementation
    return mockGenerateSummary(data);
  }

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Generate a consultation summary for:
Client: ${data.clientName}
Type: ${data.consultationType}
Notes: ${data.consultationNotes}
Problems: ${data.problemsDiscussed}
Remedies: ${data.remediesSuggested}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 1000,
  });

  return {
    summary: response.choices[0].message.content,
    generatedAt: new Date().toISOString(),
    model: process.env.OPENAI_MODEL,
    tokens: response.usage,
  };
};
```

### Step 5: Prompt Templates

Recommended system prompts for each function:

**Remedies:**
```
You are a Vedic astrology remedy specialist. Suggest traditional remedies including
mantras, pujas, gemstones, donations, and lifestyle changes. Always provide reasoning
based on planetary influences. Return JSON: { "remedies": [], "reasoning": "" }
```

**Follow-up Notes:**
```
Generate structured follow-up consultation notes including: previous session recap,
issues to review, remedy compliance checklist, follow-up agenda, and recommended questions.
```

**Gemstones:**
```
Recommend gemstones based on Vedic astrology principles. Include planet, gemstone name
(Hindi + English), and reason. Add disclaimer about proper horoscope analysis.
Return JSON: { "gemstones": [{ "planet", "gemstone", "reason" }], "disclaimer": "" }
```

### Step 6: Error Handling

Add graceful fallback in `aiService.js`:

```javascript
const withFallback = async (openAIFn, mockFn, data) => {
  try {
    if (process.env.AI_ENABLED === 'true') {
      return await openAIFn(data);
    }
    return await mockFn(data);
  } catch (error) {
    console.error('AI service error, falling back to mock:', error.message);
    return await mockFn(data);
  }
};
```

### Step 7: Rate Limiting (Recommended)

Add rate limiting middleware for AI endpoints:

```javascript
// backend/src/middleware/rateLimit.js
const aiRequestCounts = new Map();

export const aiRateLimit = (req, res, next) => {
  const userId = req.user.id;
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 10;

  const userRequests = aiRequestCounts.get(userId) || [];
  const recentRequests = userRequests.filter((t) => now - t < windowMs);

  if (recentRequests.length >= maxRequests) {
    return res.status(429).json({ success: false, message: 'AI rate limit exceeded' });
  }

  recentRequests.push(now);
  aiRequestCounts.set(userId, recentRequests);
  next();
};
```

Apply in `aiRoutes.js`:
```javascript
import { aiRateLimit } from '../middleware/rateLimit.js';
router.use(aiRateLimit);
```

## Cost Optimization

1. **Use `gpt-4o-mini`** for most tasks (cost-effective)
2. **Cache responses** — Store AI summaries in `consultation.aiSummary` field (already implemented)
3. **Token limits** — Set `max_tokens` per function (500-1000)
4. **Batch processing** — Queue non-urgent AI tasks

## Security Considerations

- Never expose `OPENAI_API_KEY` to the frontend
- All AI calls go through authenticated backend endpoints
- Sanitize user input before sending to LLM
- Log AI usage per user for audit trails
- Implement per-user rate limits

## Testing

The mock implementation serves as the test baseline. When integrating OpenAI:

1. Set `AI_ENABLED=false` for development without API costs
2. Set `AI_ENABLED=true` with a test API key for integration testing
3. Compare mock vs. OpenAI output quality
4. Monitor token usage in OpenAI dashboard

## Future Enhancements

- [ ] Streaming responses for real-time summary generation
- [ ] Kundli chart analysis with vision models
- [ ] Multi-language support (Hindi, Sanskrit)
- [ ] RAG integration with astrology knowledge base
- [ ] Client-facing AI chatbot for basic queries
- [ ] Automated WhatsApp follow-up message generation
