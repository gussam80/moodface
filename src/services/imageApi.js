/**
 * Image Generation API Client Service
 * Fully compatible with Vercel Serverless Functions and local Express server
 */

export async function generateEmotionImage({ image, emotion }) {
  return generateImage({
    image,
    emotion,
    style: '원본',
  });
}

export async function generateStyleImage({ image, emotion, style }) {
  return generateImage({
    image,
    emotion,
    style,
  });
}

async function generateImage({ image, emotion, style }) {
  try {
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image,
        emotion,
        style,
      }),
    });

    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Non-JSON server response:', response.status, responseText);
      if (response.status === 404) {
        throw new Error('API 엔드포인트를 찾을 수 없습니다 (404). 배포 설정을 확인해주세요.');
      } else if (response.status === 413) {
        throw new Error('전송한 사진 크기가 너무 큽니다. 다시 촬영해주세요.');
      } else if (response.status === 504) {
        throw new Error('AI 생성 시간이 초과되었습니다 (504 Gateway Timeout). 잠시 후 다시 시도해주세요.');
      }
      throw new Error(`서버 응답 오류 (${response.status}): ${responseText.substring(0, 120) || '응답 없음'}`);
    }

    if (!response.ok || !data.success) {
      const errorMsg = data?.error || '이미지 생성 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
      throw new Error(errorMsg);
    }

    return data.image;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('서버에 연결할 수 없습니다. 인터넷 연결과 서버 상태를 확인해주세요.');
    }
    throw error;
  }
}
