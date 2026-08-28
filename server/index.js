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

// Emotion Prompt Mappings with Vivid, Natural Micro-Expressions (12 Emotions)
const emotionPrompts = {
  행복: 'radiant happy and joyful expression, warm smiling eyes crinkling gently with genuine delight, natural attractive smile lifting the cheeks, glowing with pure pleasant warmth and charm',
  평온: 'calm, serene and tranquil facial expression, softly relaxed eyelids, peaceful gentle lips with a subtle harmonious resting smile, perfectly relaxed and graceful aura',
  신남: 'exuberant and vivacious ecstatic expression, wide sparkling animated eyes full of life, bright energetic open smile radiating enthusiastic excitement and cheer',
  슬픔: 'emotive, poignant and deeply sentimental gentle expression, soft glistening soulful eyes with a touch of melancholy, tenderly sorrowful yet aesthetically delicate and touching',
  피곤: 'dreamy, comfortably sleepy and relaxed mellow expression, heavy relaxed eyelids, soft cozy resting lips, peaceful and charming tired look',
  화남: 'fierce, charismatic and intense expression, powerful determined gaze, sharp commanding eyebrows, strong and passionate dramatic presence',
  긴장: 'shy, charming and bashfully tense expression, slightly widened cautious curious eyes, subtle adorable hesitance, cute and expressive look',
  자신감: 'magnetic, poised and self-assured charismatic expression, confident direct gaze with captivating eyes, subtle alluring smirk, radiant stylish composure',
  놀라움: 'delightfully astonished and awe-inspired expression, rounded wide sparkling eyes, gently arched eyebrows, parted lips in wonder and amazed excitement',
  거만: 'chic, playful and confident haughty smirk, one eyebrow slightly raised, stylish proud side-glance, charismatic fashionable aura',
  억울함: 'irresistibly touching and sympathetic aggrieved expression, large tender pleading puppy eyes, subtle adorable pout, emotionally expressive and lovely',
  고민: 'intellectual, deep and captivating contemplative expression, focused reflective gaze, subtly furrowed brow, sharp handsome/beautiful pondering look',
};

// Flattering, Beautified Illustration Style Mappings (12 Styles)
const stylePrompts = {
  원본: 'refined high-end studio portrait with flattering soft lighting, radiant smooth skin, natural beauty retouching, high aesthetic appeal',
  수채화: 'charming and delicate watercolor art illustration, soft painterly pastel washes, graceful and flattering artistic aesthetics',
  연필화: 'elegant masterwork pencil sketch illustration, fine delicate contours, smooth artistic shading, charming facial features',
  만화: 'gorgeous modern trendy anime-style digital character illustration, sparkling clear eyes, stylish and beautiful aesthetic',
  유화: 'classic fine-art oil painting portrait masterpiece, rich textured impasto brushstrokes, warm dramatic lighting, timeless museum quality aesthetic',
  지브리: 'enchanting Studio Ghibli inspired anime aesthetic illustration, lush warm colors, nostalgic fairy-tale atmosphere, charming and gentle beauty',
  사이버펑크: 'futuristic cyberpunk neon glow portrait, vibrant holographic reflections, stylish ambient neon lighting, chic high-tech aesthetic',
  클레이아트: 'cute and adorable 3D claymation miniature figure portrait, charming handcrafted clay texture, playful studio lighting, delightful aesthetic',
  팝아트: 'vibrant stylish Andy Warhol inspired pop art portrait, bold radiant colors, chic and fashionable aesthetic',
  빈티지: 'warm nostalgic aesthetic vintage film portrait, romantic retro tones, soft flattering glow and analog charm',
  파스텔: 'dreamy soft pastel art illustration, fairy-tale color palette, gentle luminous skin tone and lovely aesthetic',
  흑백드로잉: 'sophisticated refined black and white fine-art ink drawing, graceful aesthetic lines, elegant high-fashion portrait',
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
        error: 'Google Gemini API Key 설정이 필요합니다. 배포 환경변수 또는 .env 파일에 GEMINI_API_KEY를 설정해주세요. (발급처: https://aistudio.google.com/app/apikey)',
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

    // Step 1: Multimodal Vision Analysis with In-Depth Facial Likeness Feature Extraction
    let personDescription = '';
    const visionModels = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.7-flash', 'gemini-2.5-flash'];
    
    for (const vModel of visionModels) {
      try {
        const visionResponse = await ai.models.generateContent({
          model: vModel,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType, data: base64Data } },
                { text: 'Perform an in-depth structural facial likeness analysis of the exact person in this photo so an AI portrait generator can reproduce their unmistakable identity and personal likeness. Accurately describe: (1) exact face shape and jawline contours, (2) eye characteristics (eye shape, eyelids, eye size, eyebrow arch and thickness), (3) nose bridge and nose tip shape, (4) lip shape and mouth width, (5) exact hairstyle, bangs, parting, hair volume, color and texture, (6) distinctive features (moles, dimples, facial bone structure, glasses shape/color if present), (7) approximate age and individual facial vibe. Be precise and distinctive.' },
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
      personDescription = 'A charming individual with distinctive eye shape, face contour, and hairstyle';
    }

    // Step 2: Final Masterwork Prompt Prioritizing Personal Likeness + Emotion + Beauty
    const finalPrompt = `An exceptional artistic portrait that captures the unmistakable personal likeness and facial resemblance of this specific individual:
[Subject Facial Likeness & Identity Features]:
${personDescription}

[High-Fidelity Resemblance & Emotion Requirement]:
1. STRICT FACIAL LIKENESS: The portrait must be immediately recognizable as THIS EXACT PERSON. Faithfully preserve their unique eye shape, nose structure, mouth contour, face shape, hairstyle, glasses, and personal facial charm.
2. NATURAL EMOTIONAL EXPRESSION: Infuse the subject's own face with the expressive emotion: ${emotionPrompt}. Adjust facial muscles, eye smile, and lips to reflect this emotion organically without distorting their true identity.
3. FLATTERING BEAUTY ENHANCEMENT: Apply high-end portrait polish with smooth luminous skin, flattering studio lighting, and aesthetic facial symmetry, subtly smoothing unflattering shadows or skin blemishes while keeping 100% likeness.
4. ARTISTIC STYLE: Render in ${stylePrompt}.

[Constraints]: Single subject, centered close-up/bust portrait, masterwork quality, perfect anatomy, no extra people, no text, no watermarks, no warped features.`;

    let generatedImageBase64 = null;
    let lastError = null;

    // Step 3: Try Imagen 3 models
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

    // Step 4: Try Gemini image transformation models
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
                  { inlineData: { mimeType, data: base64Data } },
                  { text: `Transform this exact person into a stunning ${stylePrompt} while strictly preserving their exact facial likeness, eye shape, face structure, hairstyle, and unique identity. Apply the expressive emotion: ${emotionPrompt}. Provide natural beauty retouching so they look their best while remaining 100% recognizable as themselves. Return the generated portrait image.` },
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

    if (!generatedImageBase64) {
      console.error('All image generation models failed. Last error:', lastError);
      const errMsg = lastError?.message || '';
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
    return res.status(500).json({
      success: false,
      error: error.message || '이미지 생성 중 문제가 발생했습니다.',
    });
  }
});

// Single Page Application Fallback Route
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
