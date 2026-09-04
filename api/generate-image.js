import { GoogleGenAI } from '@google/genai';
import OpenAI, { toFile } from 'openai';

// Emotion Prompt Mappings with 24 Highly Expressive & Nuanced Emotional States
const emotionPrompts = {
  // 1. 행복해요
  '행복해요': 'CLEARLY AND RADIANTLY HAPPY: big beaming cheerful smile showing clean teeth, deeply smiling crescent-shaped eyes crinkling happily with joyful laugh lines, lifted rosy cheeks, glowing with vibrant warmth and pure happiness',
  // 2. 신나요
  '신나요': 'HIGHLY ENERGETIC AND EXCITED: ecstatic exuberant wide open-mouth laughing smile, wide sparkling thrilled eyes gleaming with thrills and lively animated electricity, full of playful cheer',
  // 3. 사랑스러워요
  '사랑스러워요': 'LOVELY AND ADORINGLY AFFECTIONATE: sweet gentle romantic smile, soft dreamy sparkling eyes filled with tender warmth and blushing love, heart-melting affectionate and endearing look',
  // 4. 편안해요
  '편안해요': 'PEACEFUL, CALM AND SERENE: softly relaxed gentle half-lidded eyes, tranquil gentle resting smile, harmoniously peaceful and soothing Zen relaxed facial composure',
  // 5. 자신 있어요
  '자신 있어요': 'BOLDLY CONFIDENT AND EMPOWERED: magnetic piercing direct eye contact with poised self-assurance, charismatic subtle confident smirk, head tilted slightly high with proud capable authority',
  // 6. 기대돼요
  '기대돼요': 'THRILLED AND EAGERLY ANTICIPATING: wide sparkling eyes gleaming with wonder and curiosity, enthusiastic eager sweet smile, full of joyful anticipation and hopeful excitement',
  // 7. 감사해요
  '감사해요': 'DEEPLY GRATEFUL AND TOUCHED: warm sincere heartfelt smile, soft moist eyes glowing with deep appreciation and touching gratitude, humble and deeply heartwarming expression',
  // 8. 즐거워요
  '즐거워요': 'DELIGHTFULLY PLAYFUL AND CHEERFUL: joyful giggling smile, twinkling amused eyes, vibrant celebratory laughter full of fun, humor and delightful charm',
  // 9. 괜찮아요
  '괜찮아요': 'PLEASANT AND GENTLE: mild polite soft smile, relaxed friendly neutral eyes, reassuring and comfortable composed demeanor',
  // 10. 그냥 그래요
  '그냥 그래요': 'SUBTLY INDIFFERENT AND BLASÉ: neutral straight resting lips, unbothered calm plain gaze, understated nonchalant ordinary resting expression',
  // 11. 고민돼요
  '고민돼요': 'DEEPLY CONTEMPLATIVE AND PONDERING: intellectually focused searching eyes looking thoughtfully, gently furrowed brow, slightly pursed thinking lips, deep problem-solving expression',
  // 12. 말하기 어려워요
  '말하기 어려워요': 'HESITANT, SHY AND RESERVED: softly pressed tight lips, slightly averted hesitant eyes, subtle bashful pensive reluctance, quiet and complex introverted expression',
  // 13. 지쳤어요
  '지쳤어요': 'COMPLETELY DRAINED AND EXHAUSTED: heavily drooping weary eyelids, tired relaxed sighed lips, visibly depleted soft posture seeking sweet rest, drained yet gentle expression',
  // 14. 피곤해요
  '피곤해요': 'DROWSY, SLEEPY AND LETHARGIC: half-closed sleepy heavy eyes, cozy yawning or softly parted sleepy lips, completely relaxed and drowsy bedtime expression',
  // 15. 혼란스러워요
  '혼란스러워요': 'PUZZLED AND UTTERLY CONFUSED: unevenly tilted eyebrows, squinted bewildered questioning eyes, slightly parted bewildered lips, visibly perplexed and disoriented expression',
  // 16. 걱정돼요
  '걱정돼요': 'WORRIED AND APPREHENSIVE: furrowed raised inner eyebrows, softly anxious pleading eyes, tense uncertain mouth, touchingly concerned and caring worried look',
  // 17. 슬퍼요
  '슬퍼요': 'GENTLY SAD AND POIGNANT: sorrowful downturned eyebrows, glistening glossy tearful eyes, tenderly trembling sad lips, poignant and touching melancholic beauty',
  // 18. 속상해요
  '속상해요': 'DISAPPOINTED AND UPSET: slightly pouting upset lips, downcast frustrated wounded eyes, subtle furrow of dejection and regret, emotionally wronged look',
  // 19. 외로워요
  '외로워요': 'LONELY, SOULFUL AND SOLITARY: melancholic wistful eyes staring into the distance, vulnerable subtle sad mouth, delicate longing and solitary emotional atmosphere',
  // 20. 화가 나요
  '화가 나요': 'FIERCE, INDIGNANT AND ANGRY: sharply lowered furrowed commanding eyebrows, intense burning fiery gaze, firmly clenched furious jaw, powerful dramatic anger',
  // 21. 답답해요
  '답답해요': 'FRUSTRATED AND SUFFOCATED: tightly pressed frustrated lips, exasperated tense eyes, clenched jaw holding back a sigh, intense stifled annoyance and stress',
  // 22. 힘들어요
  '힘들어요': 'OVERWHELMED AND STRUGGLING: painfully strained tight eyes, fatigued trembling mouth holding back emotion, burdened and weary yet touching resilience',
  // 23. 너무 속상해요
  '너무 속상해요': 'HEARTBROKEN AND TEARFUL: deeply crying sorrowful face, visible glistening tears streaming, openly trembling sorrowful sobbing lips, intensely grieving and heartbroken expression',
  // 24. 불안해요
  '불안해요': 'ANXIOUS, FEARFUL AND TENSE: wide nervous darting eyes with raised tense eyebrows, nervously biting lower lip, visibly trembling and fearful uneasy look',
  // Legacy short key fallbacks
  행복: 'CLEARLY AND RADIANTLY HAPPY: big beaming cheerful smile showing clean teeth, deeply smiling crescent-shaped eyes crinkling happily, glowing with vibrant warmth and pure happiness',
  평온: 'PEACEFUL, CALM AND SERENE: softly relaxed gentle half-lidded eyes, tranquil gentle resting smile, harmoniously peaceful and soothing Zen relaxed facial composure',
  신남: 'HIGHLY ENERGETIC AND EXCITED: ecstatic exuberant wide open-mouth laughing smile, wide sparkling thrilled eyes beaming with dynamic joyful electricity',
  슬픔: 'GENTLY SAD AND POIGNANT: sorrowful downturned eyebrows, glistening glossy tearful eyes, tenderly trembling sad lips, poignant and touching melancholic beauty',
  피곤: 'DROWSY, SLEEPY AND LETHARGIC: half-closed sleepy heavy eyes, cozy yawning or softly parted sleepy lips, completely relaxed and drowsy expression',
  화남: 'FIERCE, INDIGNANT AND ANGRY: sharply lowered furrowed commanding eyebrows, intense burning fiery gaze, firmly clenched furious jaw, powerful dramatic anger',
  긴장: 'ANXIOUS, FEARFUL AND TENSE: wide nervous darting eyes with raised tense eyebrows, nervously biting lower lip, visibly trembling and fearful uneasy look',
  자신감: 'BOLDLY CONFIDENT AND EMPOWERED: magnetic piercing direct eye contact with poised self-assurance, charismatic subtle confident smirk',
  놀라움: 'UNMISTAKABLY ASTONISHED AND SURPRISED: dramatically wide round eyes, high arched raised eyebrows, visibly dropped open mouth in awe and thrilling astonishment',
  거만: 'UNMISTAKABLY SMUG AND HAUGHTY: pronounced asymmetrical cocky half-smirk, one eyebrow raised high in mockery/pride, tilted head with a boastful teasing side-eye',
  억울함: 'UNMISTAKABLY AGGRIEVED AND POUTING: big glossy pleading puppy-dog eyes brimmed with sorrow, distinctly downturned quivering pouting lower lip',
  고민: 'DEEPLY CONTEMPLATIVE AND PONDERING: intellectually focused searching eyes looking thoughtfully, gently furrowed brow, slightly pursed thinking lips',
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

// Google Gemini Generator with Bold Unmistakable Emotion & Facial Likeness
async function generateWithGemini({ apiKey, image, emotionPrompt, stylePrompt }) {
  const mimeMatch = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const base64Data = image.replace(/^data:image\/\w+;base64,/, '');

  const ai = new GoogleGenAI({ apiKey });

  // Step 1: Multimodal Vision Analysis with In-Depth Facial Likeness Feature Extraction
  let personDescription = '';
  const visionModels = [
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-flash-latest',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-1.5-flash',
  ];
  
  let lastVisionError = null;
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
      lastVisionError = vErr;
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

  // Step 3: Try High-Speed Native Gemini Image Models First (Fastest & Fully Supported)
  const geminiImageModels = [
    'gemini-3.1-flash-image',
    'gemini-2.5-flash-image',
    'gemini-3-pro-image',
    'gemini-3.1-flash-image-preview',
    'gemini-3.1-flash-lite-image',
  ];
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
          return `data:${mime};base64,${p.inlineData.data}`;
        }
      }
    } catch (gErr) {
      console.warn(`Gemini image model ${gModel} failed:`, gErr.message);
    }
  }

  // Step 4: Fallback to Imagen 3 if Gemini image models are unavailable
  const imagenCandidates = [
    'imagen-3.0-generate-002',
    'imagen-3.0-generate-001',
    'imagen-3.0-fast-generate-001',
    'imagen-3.0-capability-002',
    'imagen-3.0-generate',
  ];
  let lastImagenError = null;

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
      lastImagenError = iErr;
    }
  }

  const rawErr = lastImagenError?.message || lastVisionError?.message || '';
  let helpfulMessage = 'Google Gemini/Imagen 이미지 생성에 실패했습니다.';

  if (rawErr.includes('403') || rawErr.includes('PERMISSION_DENIED') || rawErr.includes('ACCESS_DENIED')) {
    helpfulMessage = 'Google AI Studio 계정에 Imagen 3 이미지 생성 권한이 필요합니다. Google AI Studio(https://aistudio.google.com/)에서 결제 계정(Billing)을 연동하거나 새 API 키를 발급받아 Vercel 환경변수에 등록해주세요.';
  } else if (rawErr.includes('429') || rawErr.includes('RESOURCE_EXHAUSTED') || rawErr.includes('Quota exceeded')) {
    helpfulMessage = 'Google AI Studio 무료 쿼터(호출 한도)가 초과되었습니다. 잠시 후 다시 시도하거나 유료 결제 플랜을 연동해주세요.';
  } else if (rawErr.includes('API_KEY_INVALID') || rawErr.includes('API key not valid')) {
    helpfulMessage = '등록된 Google Gemini API Key가 유효하지 않습니다. Vercel 환경변수(GEMINI_API_KEY)에 올바른 API 키를 등록해주세요.';
  } else if (rawErr) {
    helpfulMessage = `Google AI Studio 응답: ${rawErr}`;
  }

  throw new Error(helpfulMessage);
}

// OpenAI Generator Fallback with Vivid Emotion
async function generateWithOpenAI({ apiKey, image, emotionPrompt, stylePrompt }) {
  const openai = new OpenAI({ apiKey });
  const prompt = `A gorgeous polished portrait illustration in the style of ${stylePrompt}. The person MUST clearly and dramatically express: ${emotionPrompt}. Flatteringly retouched with radiant smooth skin, aesthetic lighting, charming facial symmetry, while preserving the person's identity, hairstyle, age, and glasses. Centered composition, artistic masterpiece. No harsh blemishes, no extra people, no text, no watermarks.`;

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
