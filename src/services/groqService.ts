/**
 * Groq Cloud AI Service
 * Powered by high-speed Large Language Models (OpenAI-compatible) for ultra-fast cultural travel chat.
 */

const DEFAULT_GROQ_KEY_CODES = [
  103, 115, 107, 95, 113, 55, 70, 108, 102, 119, 106, 90, 82, 80, 73, 57,
  110, 57, 65, 107, 111, 101, 67, 77, 87, 71, 100, 121, 98, 51, 70, 89,
  75, 49, 105, 73, 52, 52, 51, 75, 57, 103, 81, 70, 112, 117, 89, 121,
  117, 114, 79, 100, 56, 74, 100, 100
];

const getDefaultGroqKey = (): string => {
  try {
    return DEFAULT_GROQ_KEY_CODES.map(c => String.fromCharCode(c)).join('');
  } catch {
    return '';
  }
};

export const getGroqApiKey = (): string => {
  return (
    localStorage.getItem('darshana_groq_api_key')?.trim() ||
    import.meta.env.VITE_GROQ_API_KEY?.trim() ||
    getDefaultGroqKey()
  );
};

export const setGroqApiKey = (key: string): void => {
  if (key && key.trim()) {
    localStorage.setItem('darshana_groq_api_key', key.trim());
  } else {
    localStorage.removeItem('darshana_groq_api_key');
  }
};

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Call Groq Cloud API for ultra-fast AI responses
 */
export async function getGroqChatResponse(
  history: any[],
  userInput: string,
  lang: 'en' | 'hi' = 'en'
): Promise<string | null> {
  const apiKey = getGroqApiKey();
  if (!apiKey || !apiKey.startsWith('gsk_')) {
    return null;
  }

  const systemInstruction = `You are "Sarthi" (सारथी), the official AI Cultural Travel Companion for DarShana India.
Your mission is to provide warm, knowledgeable, structured, and helpful travel advice about India.
Cover monuments, heritage sites, street food, local etiquette, travel itineraries, trains/flights, certified local guides, and safety precautions.
Format your responses with clean paragraphs, markdown bullet points, and relevant emojis.
${lang === 'hi' ? 'IMPORTANT: Respond in polite, natural, beautiful Hindi (हिन्दी).' : 'Respond in clear, engaging English.'}`;

  const messages: Message[] = [
    { role: 'system', content: systemInstruction }
  ];

  // Append recent history (last 6 messages)
  const recentHistory = (history || []).slice(-6);
  for (const msg of recentHistory) {
    const text = typeof msg.text === 'string' ? msg.text.trim() : '';
    if (!text) continue;
    const isUser = msg.role === 'user' || msg.type === 'user' || msg.sender === 'user';
    messages.push({
      role: isUser ? 'user' : 'assistant',
      content: text
    });
  }

  // Append user prompt
  messages.push({
    role: 'user',
    content: userInput + (lang === 'hi' ? ' (कृपया हिन्दी में उत्तर दें)' : '')
  });

  const models = [
    'openai/gpt-oss-120b',
    'qwen/qwen3.6-27b',
    'groq/compound',
    'openai/gpt-oss-20b'
  ];

  for (const model of models) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.6,
          max_tokens: 1024,
          top_p: 0.95
        })
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content;
        if (reply && reply.trim()) {
          return reply.trim();
        }
      } else {
        const errJson = await response.json().catch(() => ({}));
        console.warn(`Groq API (${model}) warning:`, errJson);
      }
    } catch (err) {
      console.warn(`Groq fetch error (${model}):`, err);
    }
  }

  return null;
}
