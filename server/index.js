import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI, { toFile } from 'openai';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for CORS and large payload base64 images
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve built frontend assets directly (Render production web service)
app.use(express.static(distPath));

// Emotion & Style Prompt Mappings
const emotionPrompts = {
  행복: 'happy, joyful, warm and friendly facial expression with a bright smile',
  평온: 'calm, peaceful, relaxed and serene facial expression',
  신남: 'excited, energetic, cheerful and lively enthusiastic facial expression',
  슬픔: 'gentle sadness, melancholic and emotional nostalgic facial expression',
  피곤: 'tired, sleepy and slightly exhausted soft facial expression',
  화남: 'angry, intense, passionate and determined facial expression',
  긴장: 'slightly nervous, tense and cautiously curious facial expression',
  자신감: 'confident, composed, poised and self-assured facial expression',
};

const stylePrompts = {
  원본: 'natural realistic photographic portrait',
  수채화: 'beautiful delicate watercolor painting illustration with soft brush strokes',
  연필화: 'detailed intricate pencil sketch drawing with elegant graphite shading',
  만화: 'clean modern trendy anime/cartoon illustration with vibrant coloring',
  팝아트: 'bold colorful Andy Warhol style pop art illustration with high contrast',
  빈티지: 'warm nostalgic vintage retro illustration with analog texture',
  파스텔: 'dreamy soft pastel artwork with gentle color palette',
  흑백드로잉: 'refined elegant black and white ink drawing with fine line art',
};

function getApiKeys() {
  dotenv.config({ override: true });
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  return {
    openaiKey: openaiKey !== 'your_openai_api_key_here' ? openaiKey : '',
    geminiKey: geminiKey !== 'your_gemini_api_key_here' ? geminiKey : '',
  };
}

// Health Check API
app.get('/api/health', (req, res) => {
  const { openaiKey, geminiKey } = getApiKeys();
  res.json({
    status: 'ok',
    hasOpenAIKey: Boolean(openaiKey),
    hasGeminiKey: Boolean(geminiKey),
    activeProvider: openaiKey ? 'OpenAI' : geminiKey ? 'Google Gemini' : 'None',
    port: PORT,
  });
});

// Image Generation API supporting both OpenAI and Google Gemini
app.post('/api/generate-image', async (req, res) => {
  try {
    const { image, emotion, style = '원본' } = req.body;
    const { openaiKey, geminiKey } = getApiKeys();

    if (!openaiKey && !geminiKey) {
      return res.status(400).json({
        success: false,
        error: 'API Key 설정이 필요합니다. 배포 환경변수(Environment Variables) 또는 서버 .env 파일에 OPENAI_API_KEY 또는 GEMINI_API_KEY를 설정해주세요.',
      });
    }

    if (!image) {
      return res.status(400).json({
        success: false,
        error: '이미지 데이터가 전달되지 않았습니다.',
      });
    }

    if (!emotion) {
      return res.status(400).json({
        success: false,
        error: '감정 정보가 전달되지 않았습니다.',
      });
    }

    const emotionPrompt = emotionPrompts[emotion] || emotion;
    const stylePrompt = stylePrompts[style] || style;

    // 1. If OpenAI API Key is present, generate image via OpenAI Image API
    if (openaiKey) {
      try {
        const generatedImage = await generateWithOpenAI({
          apiKey: openaiKey,
          image,
          emotionPrompt,
          stylePrompt,
        });
        return res.json({
          success: true,
          image: generatedImage,
          provider: 'OpenAI',
        });
      } catch (openaiErr) {
        console.error('OpenAI generation error:', openaiErr);
        // If Gemini key is also available, fallback to Gemini
        if (!geminiKey) {
          return res.status(500).json({
            success: false,
            error: `OpenAI 이미지 생성 오류: ${openaiErr.message || '잠시 후 다시 시도해주세요.'}`,
          });
        }
        console.warn('Falling back to Gemini API...');
      }
    }

    // 2. If Gemini API Key is present, generate image via Google Gemini / Imagen
    if (geminiKey) {
      try {
        const generatedImage = await generateWithGemini({
          apiKey: geminiKey,
          image,
          emotionPrompt,
          stylePrompt,
        });
        return res.json({
          success: true,
          image: generatedImage,
          provider: 'Google Gemini',
        });
      } catch (geminiErr) {
        console.error('Gemini generation error:', geminiErr);
        return res.status(500).json({
          success: false,
          error: `Gemini 이미지 생성 오류: ${geminiErr.message || '잠시 후 다시 시도해주세요.'}`,
        });
      }
    }

    return res.status(500).json({
      success: false,
      error: '이미지 생성에 실패했습니다. 유효한 API 설정을 확인해주세요.',
    });
  } catch (error) {
    console.error('Server error during image generation:', error);
    return res.status(500).json({
      success: false,
      error: error.message || '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    });
  }
});

// OpenAI Image Generation Handler
async function generateWithOpenAI({ apiKey, image, emotionPrompt, stylePrompt }) {
  const openai = new OpenAI({ apiKey });
  const prompt = `A polished single-subject portrait illustration of the person in the style of ${stylePrompt}. Facial expression: ${emotionPrompt}. Preserve identity, facial structure, hairstyle, approximate age, and skin tone. High quality masterpiece, centered portrait. No extra people, no text, no watermarks, no logos.`;

  const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
  const imageBuffer = Buffer.from(base64Data, 'base64');
  const imageFile = await toFile(imageBuffer, 'portrait.png', { type: 'image/png' });

  // 1. Try OpenAI image edit
  try {
    const editResponse = await openai.images.edit({
      image: imageFile,
      prompt: prompt,
      n: 1,
      size: '1024x1024',
      response_format: 'b64_json',
    });

    if (editResponse.data && editResponse.data[0]) {
      if (editResponse.data[0].b64_json) {
        return `data:image/png;base64,${editResponse.data[0].b64_json}`;
      }
      if (editResponse.data[0].url) {
        return editResponse.data[0].url;
      }
    }
  } catch (editError) {
    console.warn('OpenAI images.edit fallback to images.generate:', editError.message);
  }

  // 2. Fallback to OpenAI DALL-E 3 image generation
  const genResponse = await openai.images.generate({
    model: 'dall-e-3',
    prompt: prompt,
    n: 1,
    size: '1024x1024',
    response_format: 'b64_json',
  });

  if (genResponse.data && genResponse.data[0]) {
    if (genResponse.data[0].b64_json) {
      return `data:image/png;base64,${genResponse.data[0].b64_json}`;
    }
    if (genResponse.data[0].url) {
      return genResponse.data[0].url;
    }
  }

  throw new Error('OpenAI에서 이미지를 생성하지 못했습니다.');
}

// Google Gemini & Imagen 3 Generation Handler
async function generateWithGemini({ apiKey, image, emotionPrompt, stylePrompt }) {
  const mimeMatch = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const base64Data = image.replace(/^data:image\/\w+;base64,/, '');

  const ai = new GoogleGenAI({ apiKey });

  // Step 1: Multimodal Vision Analysis
  let personDescription = '';
  const visionModels = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.7-flash'];
  
  for (const vModel of visionModels) {
    try {
      const visionResponse = await ai.models.generateContent({
        model: vModel,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType, data: base64Data } },
              { text: 'Analyze facial features, hairstyle, age, skin tone, and key recognizable characteristics in detail to preserve this person\'s identity in an artistic portrait. Be concise.' },
            ],
          },
        ],
      });
      if (visionResponse.text) {
        personDescription = visionResponse.text;
        break;
      }
    } catch (vErr) {
      console.warn(`Vision model ${vModel} failed:`, vErr.message);
    }
  }

  if (!personDescription) {
    personDescription = 'A recognizable person with individual facial proportions and hairstyle';
  }

  const finalPrompt = `A high quality, masterwork ${stylePrompt} of a person with the following distinctive features: ${personDescription}. Expression: ${emotionPrompt}. Style: ${stylePrompt}. Single subject portrait, centered composition, preserve identical facial characteristics, age, hairstyle, and skin tone. No text, no captions, no logos, no watermarks, no duplicate people.`;

  // Step 2: Generate with Imagen 3
  const imagenCandidates = ['imagen-3.0-generate-002', 'imagen-3.0-capability-002', 'imagen-3.0-generate'];
  for (const candidate of imagenCandidates) {
    try {
      const imagenResponse = await ai.models.generateImages({
        model: candidate,
        prompt: finalPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      if (imagenResponse.generatedImages && imagenResponse.generatedImages[0]) {
        const bytes = imagenResponse.generatedImages[0].image?.imageBytes;
        if (bytes) {
          return `data:image/jpeg;base64,${bytes}`;
        }
      }
    } catch (iErr) {
      console.warn(`Imagen candidate ${candidate} failed:`, iErr.message);
    }
  }

  // Step 3: Try Gemini image transformation models
  const geminiImageModels = ['gemini-3.1-flash-image', 'gemini-2.5-flash-image', 'gemini-3-pro-image'];
  for (const gModel of geminiImageModels) {
    try {
      const res = await ai.models.generateContent({
        model: gModel,
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: { mimeType, data: base64Data } },
              { text: `Edit and transform this portrait into a ${stylePrompt} with expression ${emotionPrompt}. Preserve identity. Return the generated portrait image.` },
            ],
          },
        ],
      });

      const parts = res.candidates?.[0]?.content?.parts || [];
      for (const p of parts) {
        if (p.inlineData?.data) {
          const mime = p.inlineData.mimeType || 'image/jpeg';
          return `data:${mime};base64,${p.inlineData.data}`;
        }
      }
    } catch (gErr) {
      console.warn(`Gemini image model ${gModel} failed:`, gErr.message);
    }
  }

  throw new Error('Gemini/Imagen 이미지 생성에 실패했습니다. 유효한 API 플랜 및 쿼터를 확인해주세요.');
}

// Single Page Application Fallback Route: Serve index.html for all non-API web traffic
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`🎨 moodface 웹앱 서버가 성공적으로 실행되었습니다!`);
  console.log(`🌐 포트 번호:   ${PORT}`);
  console.log(`💻 로컬 접속:   http://localhost:${PORT}`);
  console.log(`====================================================`);
});
