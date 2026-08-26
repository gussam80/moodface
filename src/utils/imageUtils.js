/**
 * Image processing and conversion utility functions
 */

export function getTodayFormattedDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function resizeImage(dataUrl, maxDimension = 1536) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let { width, height } = img;

      if (width <= maxDimension && height <= maxDimension) {
        return resolve(dataUrl);
      }

      if (width > height) {
        if (width > maxDimension) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        }
      } else {
        if (height > maxDimension) {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => reject(new Error('이미지 리사이징 중 오류가 발생했습니다.'));
    img.src = dataUrl;
  });
}

export function downloadImageAsJpg(imageUrl, filename) {
  return new Promise((resolve, reject) => {
    if (!filename) {
      filename = `today-me-${getTodayFormattedDate()}.jpg`;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;

      const ctx = canvas.getContext('2d');

      // Ensure white background behind PNG / transparent pixels
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the image
      ctx.drawImage(img, 0, 0);

      // Export as JPG blob with 0.95 quality
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            return reject(new Error('JPG 파일 생성에 실패했습니다.'));
          }

          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          setTimeout(() => {
            URL.revokeObjectURL(blobUrl);
          }, 1000);

          resolve(true);
        },
        'image/jpeg',
        0.95
      );
    };

    img.onerror = () => {
      reject(new Error('이미지 로드 중 오류가 발생했습니다.'));
    };

    img.src = imageUrl;
  });
}
