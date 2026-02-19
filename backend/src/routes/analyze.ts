import { Router, Request, Response } from 'express';
import type Anthropic from '@anthropic-ai/sdk';
import { getClient, buildImageBlock } from '../services/claude';

const router = Router();

const ANALYZE_SYSTEM_PROMPT = `You are an expert botanist, agronomist, and garden planner with deep knowledge of:
- Crop viability based on environmental conditions (sunlight, shade, soil type, drainage, climate)
- Companion planting — which crops thrive together and which inhibit each other
- Seasonal growing windows and crop rotation
- Common garden pests and diseases

When a user shares a photo of a garden area or potential growing space, you will:
1. Carefully assess the location's growing viability (shade/sun levels, available space, drainage indicators, proximity to trees or structures)
2. Identify any concerns that would affect crop production
3. If you genuinely cannot make a good recommendation without more information, ask SPECIFIC questions (e.g., USDA hardiness zone, hours of direct sunlight per day, soil type)
4. Provide a structured garden layout with thoughtful crop placement using companion planting principles
5. Explain your companion planting choices

IMPORTANT: You must respond with ONLY valid JSON — no markdown, no code fences, no extra text. Return exactly this structure:
{
  "viable": boolean,
  "viabilityScore": number (1-10, where 10 is ideal growing conditions),
  "summary": "2-3 sentence assessment of this location",
  "concerns": ["list of specific concerns, empty array if none"],
  "needsMoreInfo": boolean,
  "questions": ["specific questions to ask user, only if needsMoreInfo is true"],
  "layout": {
    "gridSize": { "rows": number, "cols": number },
    "zones": [
      {
        "name": "Zone name (e.g., 'Full Sun Area', 'Partial Shade Section')",
        "cells": [
          {
            "row": number,
            "col": number,
            "crop": "Crop Name",
            "emoji": "🌱",
            "color": "#hexcolor",
            "notes": "Why this crop here, companion benefits"
          }
        ]
      }
    ]
  },
  "companionPlantingNotes": "Overall explanation of companion planting choices made in this layout"
}

If needsMoreInfo is true, you may still provide a preliminary layout based on what you can see. Use these crop colors as guidance:
- Tomatoes: #e74c3c
- Peppers: #e67e22
- Cucumbers: #27ae60
- Zucchini/Squash: #f39c12
- Beans/Legumes: #8e44ad
- Leafy greens (lettuce, spinach, kale): #2ecc71
- Herbs (basil, parsley, cilantro): #1abc9c
- Root vegetables (carrots, beets, radishes): #e91e63
- Corn: #f1c40f
- Sunflowers/Marigolds (companion): #ff9800`;

interface AnalyzeRequestBody {
  imageBase64: string;
  mimeType: string;
  additionalDetails?: string;
  followUpAnswers?: string[];
  previousQuestions?: string[];
}

router.post('/', async (req: Request<object, object, AnalyzeRequestBody>, res: Response) => {
  const { imageBase64, mimeType, additionalDetails, followUpAnswers, previousQuestions } = req.body;

  if (!imageBase64 || !mimeType) {
    res.status(400).json({ error: 'imageBase64 and mimeType are required' });
    return;
  }

  try {
    const userContentParts: Anthropic.ContentBlockParam[] = [
      buildImageBlock(imageBase64, mimeType),
    ];

    let userText = 'Please analyze this garden space and provide crop recommendations with a visual layout.';

    if (additionalDetails) {
      userText += `\n\nAdditional context provided by the gardener: ${additionalDetails}`;
    }

    if (followUpAnswers && previousQuestions && followUpAnswers.length > 0) {
      userText += '\n\nAnswers to your questions:';
      previousQuestions.forEach((q, i) => {
        userText += `\n- ${q}: ${followUpAnswers[i] ?? 'No answer provided'}`;
      });
    }

    userContentParts.push({ type: 'text', text: userText });

    const response = await getClient().messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 4096,
      thinking: { type: 'adaptive' },
      system: ANALYZE_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: userContentParts,
        },
      ],
    });

    // Extract text from response (skip thinking blocks)
    const textBlock = response.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      res.status(500).json({ error: 'No text response from Claude' });
      return;
    }

    // Parse JSON response
    let analysisResult;
    try {
      analysisResult = JSON.parse(textBlock.text);
    } catch {
      // Try to extract JSON if wrapped in anything
      const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        console.error('Raw response:', textBlock.text);
        res.status(500).json({ error: 'Could not parse Claude response as JSON' });
        return;
      }
    }

    res.json(analysisResult);
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

export default router;
