import React, { useState } from 'react';
import { downloadImageAsJpg, getTodayFormattedDate } from '../utils/imageUtils';

export default function ImagePreview({
  finalImage,
  emotion,
  style,
  onChangeStyle,
  onRetake,
  onError,
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const getEmotionEmoji = (emo) => {
    const map = {
      '행복해요': '😊',
      '신나요': '😆',
      '사랑스러워요': '🥰',
      '편안해요': '😌',
      '자신 있어요': '😎',
      '기대돼요': '🤩',
      '감사해요': '💖',
      '즐거워요': '🥳',
      '괜찮아요': '🙂',
      '그냥 그래요': '😐',
      '고민돼요': '🤔',
      '말하기 어려워요': '😶',
      '지쳤어요': '🫠',
      '피곤해요': '😴',
      '혼란스러워요': '😵‍💫',
      '걱정돼요': '😟',
      '슬퍼요': '😢',
      '속상해요': '😞',
      '외로워요': '🥺',
      '화가 나요': '😡',
      '답답해요': '😤',
      '힘들어요': '😫',
      '너무 속상해요': '😭',
      '불안해요': '😰',
      // Legacy fallback support
      행복: '😊',
      평온: '😌',
      신남: '🤩',
      슬픔: '😢',
      피곤: '😴',
      화남: '😡',
      긴장: '😰',
      자신감: '😎',
      놀라움: '😲',
      거만: '😏',
      억울함: '🥺',
      고민: '🤔',
    };
    return map[emo] || '✨';
  };

  const getStyleIcon = (stl) => {
    const map = {
      원본: '📷',
      수채화: '🎨',
      연필화: '✏️',
      만화: '💬',
      유화: '🖌️',
      지브리: '🌿',
      사이버펑크: '⚡',
      클레이아트: '🧸',
      팝아트: '🌈',
      빈티지: '📻',
      파스텔: '🌸',
      흑백드로잉: '✒️',
    };
    return map[stl] || '🎨';
  };

  const handleDownload = async () => {
    if (!finalImage || isDownloading) return;
    setIsDownloading(true);
    setDownloadSuccess(false);

    try {
      const filename = `emotion-portrait-${getTodayFormattedDate()}.jpg`;
      await downloadImageAsJpg(finalImage, filename);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Download error:', err);
      if (onError) onError('JPG 다운로드 중 문제가 발생했습니다.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="result-screen-card animate-fade-in">
      <div className="screen-header">
        <h2 className="screen-title">완성된 결과물</h2>
        <p className="screen-subtitle">당신의 오늘 감정과 스타일이 담긴 초상화입니다.</p>
      </div>

      <div className="final-image-wrapper">
        <img
          src={finalImage}
          alt="오늘의 감정 초상화"
          className="final-portrait-image"
        />
      </div>

      <div className="result-tags-row">
        <div className="info-chip">
          <span className="chip-label">오늘의 감정</span>
          <span className="chip-value">
            {getEmotionEmoji(emotion)} {emotion}
          </span>
        </div>
        <div className="info-chip">
          <span className="chip-label">스타일</span>
          <span className="chip-value">
            {getStyleIcon(style)} {style}
          </span>
        </div>
      </div>

      {downloadSuccess && (
        <div className="download-toast animate-bounce-in">
          ✅ 고화질 JPG 파일이 성공적으로 다운로드되었습니다!
        </div>
      )}

      <div className="result-actions-grid">
        <button
          className="btn btn-primary btn-large btn-download"
          onClick={handleDownload}
          disabled={isDownloading}
        >
          {isDownloading ? '다운로드 준비 중...' : '📥 JPG 다운로드'}
        </button>

        <div className="btn-secondary-group">
          <button className="btn btn-secondary" onClick={onChangeStyle}>
            🎨 다른 스타일 선택
          </button>
          <button className="btn btn-outline" onClick={onRetake}>
            🔄 다시 촬영
          </button>
        </div>
      </div>

      <div className="privacy-notice">
        <span className="privacy-icon">🔒</span>
        <span>
          촬영한 사진은 AI 이미지 생성 처리를 위해 전송되며 앱에서 별도로 영구 저장하지 않습니다.
        </span>
      </div>
    </div>
  );
}
