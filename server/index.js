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

// Emotion Prompt Mappings with Vivid, Highly Unmistakable Expressions (12 Emotions)
const emotionPrompts = {
  행복: 'UNMISTAKABLY HAPPY AND JOYFUL: big beaming radiant smile showing clean teeth, deeply smiling crescent-shaped eyes crinkling happily with joyful laugh lines, lifted blushing cheeks, glowing with pure vibrant cheerfulness',
  평온: 'UNMISTAKABLY CALM AND SERENE: peacefully closed or gently relaxed half-lidded soft eyes, serene blissful subtle resting smile, perfectly tranquil and harmoniously relaxed Zen facial composure',
  신남: 'UNMISTAKABLY EXCITED AND ECSTATIC: wide open laughing mouth with joyful exuberant teeth smile, wide sparkling energetic eyes gleaming with thrills and lively animated cheer, glowing with dynamic happy energy',
  슬픔: 'UNMISTAKABLY SAD AND POIGNANT: distinctly sorrowful downward-angled eyebrows, glistening glassy tear-filled eyes, tenderly trembling downturned sad lips, profoundly emotional, touchingly sentimental and melancholic expression',
  피곤: 'UNMISTAKABLY TIRED AND DROWSY: heavy drooping sleepy eyelids, deeply relaxed yawning or soft open drowsy mouth, delightfully cozy, sleepy, exhausted and dreamy resting expression',
  화남: 'UNMISTAKABLY ANGRY AND FIERCE: sharply lowered furrowed commanding eyebrows, intense piercing fiery gaze, firmly clenched determined jaw, powerful dramatic passionate anger and fierce intensity',
  긴장: 'UNMISTAKABLY NERVOUS AND ANXIOUS: wide apprehensive darting eyes with raised tense eyebrows, nervously biting or pressing lower lip, visibly shy, tense, cute and flustered bashful expression',
  자신감: 'UNMISTAKABLY CONFIDENT AND CHARISMATIC: magnetic seductive confident direct gaze, bold captivating smirk, chin held up with poised regal pride, radiating irresistible attractive authority and stylish self-assurance',
  놀라움: 'UNMISTAKABLY ASTONISHED AND SURPRISED: dramatically wide round eyes, high arched raised eyebrows, visibly dropped open mouth in awe and thrilling astonishment, stunningly expressive shock and wonder',
  거만: 'UNMISTAKABLY SMUG AND HAUGHTY: pronounced asymmetrical cocky half-smirk, one eyebrow raised high in mockery/pride, tilted head with a boastful teasing side-eye, stylish and aristocratic arrogance',
  억울함: 'UNMISTAKABLY AGGRIEVED AND POUTING: big glossy pleading puppy-dog eyes brimmed with sorrow, distinctly downturned quivering pouting lower lip, adorable, wronged, unfairly treated and deeply sympathetic look',
  고민: 'UNMISTAKABLY THOUGHTFUL AND PONDERING: intensely focused pondering gaze, deeply furrowed contemplative brow, mouth slightly pursed in deep concentration, intellectual, serious and intriguing problem-solving countenance',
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

    // Step 2: Final Masterwork Prompt with Bold Distinct Emotion Transformation + Likeness
    const finalPrompt = `An extraordinary masterwork artistic portrait capturing the subject with an UNMISTAKABLE, BOLD, AND CLEAR EMOTIONAL EXPRESSION:

[PRIMARY DIRECTIVE - VIVID EMOTIONAL TRANSFORMATION]:
The person MUST explicitly, clearly, and unmistakably express this emotion:
>>> ${emotionPrompt} <<<
DO NOT produce a neutral or flat expression. The facial muscles, mouth shape, eye widening/narrowing, eyebrow position, and smile lines must clearly and dramatically convey this specific emotion so anyone immediately recognizes what the person is feeling.

[SUBJECT IDENTITY & LIKENESS - MUST PRESERVE]:
Subject facial features: ${personDescription}.
Faithfully preserve this exact person's identity: eye shape, nose bridge, face structure, hairstyle, hair color, glasses/accessories, and age. Apply the emotion onto THIS individual's unique face.

[ARTISTIC STYLE & FLATTERING BEAUTY RETOUCHING]:
Style: ${stylePrompt}.
Quality: Flattering portrait retouching, smooth luminous porcelain skin, radiant studio lighting, concealing unflattering blemishes and harsh shadows, perfectly centered single-subject bust portrait, high aesthetic appeal, masterpiece quality.

[Constraints]: Single subject, no extra people, no text, no watermarks, no distorted anatomy.`;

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
                  { text: `Transform this exact person into a stunning ${stylePrompt} while strictly preserving their exact facial likeness and identity. Apply a CLEAR, BOLD, AND DRAMATIC EMOTIONAL EXPRESSION: ${emotionPrompt}. Flatteringly smooth skin, enhance facial charm and symmetry while ensuring the emotion is immediately recognizable. Return the generated portrait image.` },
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
