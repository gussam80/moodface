export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  res.status(200).json({
    status: 'ok',
    environment: 'Vercel Serverless Function',
    hasGeminiKey: Boolean(geminiKey && geminiKey !== 'your_gemini_api_key_here'),
    hasOpenAIKey: Boolean(openaiKey && openaiKey !== 'your_openai_api_key_here'),
    activeProvider: geminiKey ? 'Google Gemini' : openaiKey ? 'OpenAI' : 'None',
  });
}
