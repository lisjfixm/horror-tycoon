import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

app.post('/api/generate-review', async (req, res) => {
  if (!ai) {
    res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
    return;
  }
  try {
    const {
      venueName = '廢棄醫院',
      satisfaction = 80,
      balanceAtRun = '剛好',
      bottleneckRoom = '藥劑室',
      favoriteFeature = '主走廊機關',
      manualComboPeak = 0,
    } = req.body ?? {};

    const prompt = [
      '你是剛體驗完台灣密室逃脫鬼屋《驚魂館》的遊客，請用繁體中文寫一則 45-70 字的社群打卡心得（不要用任何 Emoji）。',
      `體驗分館：${venueName}`,
      `滿意度：${satisfaction}/100，體驗節奏：${balanceAtRun}`,
      `亮點：${favoriteFeature}，瓶頸房間：${bottleneckRoom}，連擊驚嚇次數：${manualComboPeak}`,
      '只回傳純文字貼文內容，語氣自然生動。',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const text = response.text?.trim();
    if (!text) {
      res.status(502).json({ error: 'Empty Gemini response' });
      return;
    }
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Generation failed' });
  }
});

const port = Number(process.env.API_PORT || 3001);
app.listen(port, () => {
  console.log(`[驚魂館 Tycoon API] listening on http://localhost:${port}`);
});
