import { GoogleGenAI } from '@google/genai';
import OpenAI, { toFile } from 'openai';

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

function getApiKeys() {
  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  return {
    geminiKey: geminiKey !== 'your_gemini_api_key_here' ? geminiKey : '',
    openaiKey: openaiKey !== 'your_openai_api_key_here' ? openaiKey : '',
  };
}

export default async function handler(req, res) {
  // CORS Headers for Vercel Serverless
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'POST 요청만 지원합니다.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (err) {
        return res.status(400).json({ success: false, error: '잘못된 JSON 형식입니다.' });
      }
    }

    const { image, emotion, style = '원본' } = body || {};
    const { geminiKey, openaiKey } = getApiKeys();

    if (!geminiKey && !openaiKey) {
      return res.status(400).json({
        success: false,
        error: 'API Key 설정이 필요합니다. Vercel 대시보드의 Environment Variables에 GEMINI_API_KEY를 등록해주세요.',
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

    // 1. Google Gemini API
    if (geminiKey) {
      try {
        const generatedImage = await generateWithGemini({
          apiKey: geminiKey,
          image,
          emotionPrompt,
          stylePrompt,
        });

        return res.status(200).json({
          success: true,
          image: generatedImage,
          provider: 'Google Gemini',
        });
      } catch (geminiError) {
        console.error('Gemini Generation failed:', geminiError);
        
        // Fallback to OpenAI if key exists
        if (openaiKey) {
          console.warn('Falling back to OpenAI API...');
          try {
            const openaiImage = await generateWithOpenAI({
              apiKey: openaiKey,
              image,
              emotionPrompt,
              stylePrompt,
            });
            return res.status(200).json({
              success: true,
              image: openaiImage,
              provider: 'OpenAI',
            });
          } catch (openaiErr) {
            console.error('OpenAI fallback also failed:', openaiErr);
          }
        }

        let errMsg = geminiError.message || 'Gemini 이미지 생성 중 오류가 발생했습니다.';
        if (errMsg.includes('404') || errMsg.includes('not found')) {
          errMsg = 'Google Gemini 계정에서 Imagen 3 권한이 필요합니다. Google AI Studio(https://aistudio.google.com/)에서 프로젝트 설정을 확인해주세요.';
        } else if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('Quota exceeded')) {
          errMsg = 'Google Gemini API 무료 쿼터가 초과되었습니다. Google AI Studio에서 결제 계정을 연결하거나 잠시 후 다시 시도해주세요.';
        }

        return res.status(500).json({
          success: false,
          error: errMsg,
        });
      }
    }

    // 2. OpenAI API Fallback
    if (openaiKey) {
      try {
        const openaiImage = await generateWithOpenAI({
          apiKey: openaiKey,
          image,
          emotionPrompt,
          stylePrompt,
        });
        return res.status(200).json({
          success: true,
          image: openaiImage,
          provider: 'OpenAI',
        });
      } catch (openaiErr) {
        return res.status(500).json({
          success: false,
          error: `OpenAI 이미지 생성 오류: ${openaiErr.message || '잠시 후 다시 시도해주세요.'}`,
        });
      }
    }

    return res.status(500).json({
      success: false,
      error: '유효한 AI API 설정을 찾을 수 없습니다.',
    });
  } catch (error) {
    console.error('Vercel Serverless Function error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || '서버 오류가 발생했습니다.',
    });
  }
}

// Google Gemini Generator with Vivid Natural Emotion & Flattering Retouching
async function generateWithGemini({ apiKey, image, emotionPrompt, stylePrompt }) {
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
    } catch (vErr) {
      console.warn(`Vision model ${vModel} failed:`, vErr.message);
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
        const bytes = imagenResponse.generatedImages[0].image?.imageBytes;
        if (bytes) {
          return `data:image/jpeg;base64,${bytes}`;
        }
      }
    } catch (iErr) {
      console.warn(`Imagen candidate ${candidate} failed:`, iErr.message);
    }
  }

  // Step 4: Try Gemini image transformation models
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
          return `data:${mime};base64,${p.inlineData.data}`;
        }
      }
    } catch (gErr) {
      console.warn(`Gemini image model ${gModel} failed:`, gErr.message);
    }
  }

  throw new Error('Gemini/Imagen 이미지 생성에 실패했습니다. Google AI Studio에서 Imagen 3 쿼터 및 설정을 확인해주세요.');
}

// OpenAI Generator Fallback with Beautification
async function generateWithOpenAI({ apiKey, image, emotionPrompt, stylePrompt }) {
  const openai = new OpenAI({ apiKey });
  const prompt = `A gorgeous polished portrait illustration in the style of ${stylePrompt}. Clearly and expressively conveying: ${emotionPrompt}. Flatteringly retouched with radiant smooth skin, aesthetic lighting, charming facial symmetry, while preserving the person's identity, hairstyle, age, and glasses. Centered composition, artistic masterpiece. No harsh blemishes, no extra people, no text, no watermarks.`;

  const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
  const imageBuffer = Buffer.from(base64Data, 'base64');
  const imageFile = await toFile(imageBuffer, 'portrait.png', { type: 'image/png' });

  try {
    const editResponse = await openai.images.edit({
      image: imageFile,
      prompt: prompt,
      n: 1,
      size: '1024x1024',
      response_format: 'b64_json',
    });

    if (editResponse.data && editResponse.data[0]?.b64_json) {
      return `data:image/png;base64,${editResponse.data[0].b64_json}`;
    }
  } catch (editError) {
    console.warn('OpenAI images.edit fallback to images.generate:', editError.message);
  }

  const genResponse = await openai.images.generate({
    model: 'dall-e-3',
    prompt: prompt,
    n: 1,
    size: '1024x1024',
    response_format: 'b64_json',
  });

  if (genResponse.data && genResponse.data[0]?.b64_json) {
    return `data:image/png;base64,${genResponse.data[0].b64_json}`;
  }

  throw new Error('OpenAI 이미지 생성에 실패했습니다.');
}
