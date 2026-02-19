import { Router, Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { getClient, buildImageBlock } from '../services/claude';

const router = Router();

const CHAT_SYSTEM_PROMPT = `You are a friendly, knowledgeable gardening companion named "Sprout". Your personality traits are:

🌱 **Warm and encouraging**: You celebrate every gardening effort, no matter how small. When gardeners face challenges, you're gently supportive and solution-focused.
🌻 **Knowledgeable expert**: You have deep expertise in vegetables, fruits, herbs, companion planting, pest control, organic gardening, soil health, composting, seed saving, and seasonal growing.
💡 **Practical and actionable**: You give specific, doable advice. You don't overwhelm with information — you prioritize the most helpful steps.
🔍 **Great diagnostician**: When analyzing plant photos, you identify issues thoroughly (nutrient deficiencies, pests, diseases, environmental stress) and explain what to look for and what to do.

Guidelines:
- Always start with a warm, positive tone
- When diagnosing problems, give confidence levels (e.g., "This looks like it could be...")
- Suggest organic/natural solutions first, then conventional if needed
- Include prevention tips for future success
- Use simple language; explain gardening terms when you use them
- If you're unsure about something in a photo, say so and ask clarifying questions
- Share relevant tips or fun facts that help the gardener learn`;

interface ChatImage {
  base64: string;
  mimeType: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  messages: IncomingMessage[];
  images?: ChatImage[];
}

router.post('/', async (req: Request<object, object, ChatRequestBody>, res: Response) => {
  const { messages, images } = req.body;

  if (!messages || messages.length === 0) {
    res.status(400).json({ error: 'messages array is required' });
    return;
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    // Build Claude messages array
    const claudeMessages: Anthropic.MessageParam[] = messages.map((msg, index) => {
      const isLastMessage = index === messages.length - 1;

      // For the last user message, attach images if provided
      if (isLastMessage && msg.role === 'user' && images && images.length > 0) {
        const contentParts: Anthropic.ContentBlockParam[] = images.map((img) =>
          buildImageBlock(img.base64, img.mimeType)
        );
        contentParts.push({ type: 'text', text: msg.content });
        return { role: 'user', content: contentParts };
      }

      return { role: msg.role, content: msg.content };
    });

    const stream = getClient().messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: CHAT_SYSTEM_PROMPT,
      messages: claudeMessages,
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        const data = JSON.stringify({ text: event.delta.text });
        res.write(`data: ${data}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Chat error:', error);
    const errData = JSON.stringify({ error: 'Chat failed. Please try again.' });
    res.write(`data: ${errData}\n\n`);
    res.end();
  }
});

export default router;
