import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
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

// Serve built frontend assets directly (production web service)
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

function getGeminiApiKey() {
  dotenv.config({ override: true });
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  return key.trim();
}

// Health Check API
app.get('/api/health', (req, res) => {
  const key = getGeminiApiKey();
  res.json({
    status: 'ok',
    hasApiKey: Boolean(key && key !== 'your_gemini_api_key_here'),
    provider: 'Google Gemini',
    port: PORT,
  });
});

// Image Generation API using Google Gemini & Imagen 3
app.post('/api/generate-image', async (req, res) => {
  try {
    const { image, emotion, style = '원본' } = req.body;
    const apiKey = getGeminiApiKey();

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return res.status(400).json({
        success: false,
        error: 'Google Gemini API Key 설정이 필요합니다. 배포 환경변수(Environment Variables) 또는 .env 파일에 GEMINI_API_KEY를 설정해주세요. (발급처: https://aistudio.google.com/app/apikey)',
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

    // Clean base64 image data
    const mimeMatch = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');

    const ai = new GoogleGenAI({ apiKey });

    // Step 1: Multimodal Vision Analysis with Gemini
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
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: 'Analyze the facial features, eye shape, nose shape, lip shape, face structure, hairstyle, hair color, approximate age, skin tone, accessories (such as glasses), and distinct physical appearance of the person in this image. Write a concise descriptive summary focused on preserving this exact person\'s identity in an artistic portrait.',
                },
              ],
            },
          ],
        });

        if (visionResponse.text) {
          personDescription = visionResponse.text;
          break;
        }
      } catch (visionError) {
        console.warn(`Vision model ${vModel} failed:`, visionError.message);
      }
    }

    if (!personDescription) {
      personDescription = 'A recognizable person with individual facial proportions, hair style, and facial characteristics';
    }

    // Step 2: Generate stylized portrait with Google Imagen 3 or Gemini image models
    const finalPrompt = `A high quality, masterwork ${stylePrompt} of a person with the following distinctive features: ${personDescription}.
Expression: ${emotionPrompt}.
Style: ${stylePrompt}.
Key constraints: Single subject portrait, centered composition, preserve identical facial characteristics, age, hairstyle, and skin tone. Perfectly polished artwork. No text, no captions, no logos, no watermarks, no duplicate people.`;

    let generatedImageBase64 = null;
    let lastError = null;

    // 1. Try Imagen 3 models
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
          const imgObj = imagenResponse.generatedImages[0];
          const bytes = imgObj.image?.imageBytes;
          if (bytes) {
            generatedImageBase64 = `data:image/jpeg;base64,${bytes}`;
            break;
          }
        }
      } catch (err) {
        console.warn(`Imagen candidate ${candidate} failed:`, err.message);
        lastError = err;
      }
    }

    // 2. If Imagen direct generation is not found (404) or quota is limited on free tier, try Gemini image models
    if (!generatedImageBase64) {
      const geminiImageModels = ['gemini-3.1-flash-image', 'gemini-2.5-flash-image', 'gemini-3-pro-image'];
      for (const gModel of geminiImageModels) {
        try {
          const res = await ai.models.generateContent({
            model: gModel,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    inlineData: {
                      mimeType: mimeType,
                      data: base64Data,
                    },
                  },
                  {
                    text: `Edit and transform this portrait into a ${stylePrompt} with expression ${emotionPrompt}. Preserve identity. Return the generated portrait image.`,
                  },
                ],
              },
            ],
          });

          const parts = res.candidates?.[0]?.content?.parts || [];
          for (const p of parts) {
            if (p.inlineData?.data) {
              const mime = p.inlineData.mimeType || 'image/jpeg';
              generatedImageBase64 = `data:${mime};base64,${p.inlineData.data}`;
              break;
            }
          }
          if (generatedImageBase64) break;
        } catch (err) {
          console.warn(`Gemini image model ${gModel} failed:`, err.message);
          lastError = err;
        }
      }
    }

    // Diagnostic error explanation if all direct image generation models failed
    if (!generatedImageBase64) {
      console.error('All image generation models failed. Last error:', lastError);
      
      const errMsg = lastError?.message || '';
      if (errMsg.includes('404') || errMsg.includes('not found') || errMsg.includes('NOT_FOUND')) {
        return res.status(400).json({
          success: false,
          error: `Google Gemini API 키의 프로젝트에서 Imagen 3 이미지 모델이 활성화되지 않았습니다. Google AI Studio (https://aistudio.google.com/)에서 프로젝트에 Imagen 3 권한 또는 결제 계정(Pay-as-you-go)을 설정해주세요.`,
        });
      } else if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('Quota exceeded')) {
        return res.status(429).json({
          success: false,
          error: `Google Gemini API의 이미지 생성 모델 무료 쿼터가 초과되었습니다 (Free Tier limit: 0). Google AI Studio (https://aistudio.google.com/)에서 결제 계정을 연결하여 이미지 생성을 활성화해주세요.`,
        });
      }

      return res.status(500).json({
        success: false,
        error: `이미지 생성에 실패했습니다: ${errMsg || '유효한 이미지 결과를 받지 못했습니다.'}`,
      });
    }

    return res.json({
      success: true,
      image: generatedImageBase64,
      provider: 'Google Gemini',
    });
  } catch (error) {
    console.error('Gemini image generation error:', error);
    let errorMessage = '이미지 생성 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';

    const msg = error?.message || '';
    if (msg.includes('API_KEY_INVALID') || msg.includes('API key not valid') || error?.status === 401 || error?.status === 403) {
      errorMessage = 'Google Gemini API Key가 유효하지 않습니다. 환경변수 또는 .env 파일의 GEMINI_API_KEY를 확인해주세요.';
    } else if (msg.includes('RESOURCE_EXHAUSTED') || error?.status === 429) {
      errorMessage = 'Google Gemini API 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.';
    } else if (msg) {
      errorMessage = `Gemini 이미지 생성 오류: ${msg}`;
    }

    return res.status(500).json({
      success: false,
      error: errorMessage,
    });
  }
});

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
  console.log(`🤖 AI 엔진:   Google Gemini`);
  console.log(`🌐 포트 번호:   ${PORT}`);
  console.log(`💻 로컬 접속:   http://localhost:${PORT}`);
  console.log(`====================================================`);
});

export default app;
