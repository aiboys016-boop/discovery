import express from 'express';
import rateLimit from 'express-rate-limit';
import { answerCompass } from '../services/compassService.js';

export function createCompassRouter(answer = answerCompass) {
  const router = express.Router();
  const limit = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests. Please try again later.' } });
  router.post('/chat', limit, async (req, res) => {
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || !messages.length || messages.length > 12 || messages.some(m => !m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim() || m.content.length > 2000) || messages.at(-1).role !== 'user') {
      return res.status(400).json({ success: false, message: 'Please send a valid message of up to 2,000 characters.' });
    }
    try {
      const reply = await answer(messages.map(({ role, content }) => ({ role, content: content.trim() })));
      return res.json({ success: true, reply });
    } catch (error) {
      if (error.code === 'NOT_CONFIGURED') return res.status(503).json({ success: false, message: 'AI chat is not configured yet. Please try again later.' });
      console.error('[compass] AI provider request failed:', error.status || error.code || error.name);
      return res.status(503).json({ success: false, message: 'The travel assistant is temporarily unavailable. Please try again later.' });
    }
  });
  return router;
}
export default createCompassRouter();
