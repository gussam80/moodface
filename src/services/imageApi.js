/**
 * Image Generation API Client Service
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

    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      throw new Error('서버 응답을 처리하는 중 오류가 발생했습니다.');
    }

    if (!response.ok || !data.success) {
      const errorMsg = data?.error || '이미지 생성 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
      throw new Error(errorMsg);
    }

    return data.image;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('서버에 연결할 수 없습니다. 인터넷 연결과 백엔드 서버 구동 상태를 확인해주세요.');
    }
    throw error;
  }
}
