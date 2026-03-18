import axios from 'axios';
import { OPENROUTER_API_KEY } from '@env';

export const sendMessageToAI = async (message: string) => {
  if (!OPENROUTER_API_KEY) {
    return 'AI chat is not configured yet. Add OPENROUTER_API_KEY in your .env file.';
  }

  try {
    const res = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a fitness coach.' },
          { role: 'user', content: message },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://localhost',
          'X-Title': 'StepTracker',
        },
      },
    );

    return res.data.choices[0].message.content;
  } catch (error: any) {
    console.log('AI Error:', error.response?.data || error.message);
    return 'AI error 😅';
  }
};
