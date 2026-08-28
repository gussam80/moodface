import React from 'react';

const EMOTIONS = [
  { key: '행복', emoji: '😊', label: '행복', desc: '따뜻하고 밝은 미소' },
  { key: '평온', emoji: '😌', label: '평온', desc: '차분하고 편안한 표정' },
  { key: '신남', emoji: '🤩', label: '신남', desc: '생기 넘치고 활기찬 에너지' },
  { key: '슬픔', emoji: '😢', label: '슬픔', desc: '은은하고 감성적인 아련함' },
  { key: '피곤', emoji: '😴', label: '피곤', desc: '나른하고 살짝 지친 하루' },
  { key: '화남', emoji: '😡', label: '화남', desc: '강렬하고 결의에 찬 눈빛' },
  { key: '긴장', emoji: '😰', label: '긴장', desc: '조심스럽고 떨리는 긴장감' },
  { key: '자신감', emoji: '😎', label: '자신감', desc: '당당하고 자신 넘치는 여유' },
  { key: '놀라움', emoji: '😲', label: '놀라움', desc: '눈이 휘둥그레진 감격과 경이' },
  { key: '거만', emoji: '😏', label: '거만', desc: '삐딱한 미소와 뽐내는 당당함' },
  { key: '억울함', emoji: '🥺', label: '억울함', desc: '서럽고 답답한 안타까움' },
  { key: '고민', emoji: '🤔', label: '고민', desc: '깊은 생각과 진지한 번민' },
];

export default function EmotionSelector({
  selectedEmotion,
  onSelectEmotion,
  onNext,
  onBack,
  userImage,
}) {
  return (
    <div className="selector-screen-card animate-fade-in">
      <div className="screen-header">
        <h2 className="screen-title">오늘 나는 어떤 기분인가요?</h2>
        <p className="screen-subtitle">얼굴에 담고 싶은 오늘의 감정을 선택해보세요.</p>
      </div>

      {userImage && (
        <div className="preview-showcase-container">
          <div className="preview-showcase-card">
            <img src={userImage} alt="내 원본 사진" className="preview-showcase-image" />
            <div className="preview-showcase-badge">📷 촬영된 원본 사진</div>
          </div>
        </div>
      )}

      <div className="emotion-grid">
        {EMOTIONS.map((item) => {
          const isSelected = selectedEmotion === item.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`emotion-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectEmotion(item.key)}
            >
              <span className="emotion-emoji">{item.emoji}</span>
              <span className="emotion-name">{item.label}</span>
              <span className="emotion-desc">{item.desc}</span>
            </button>
          );
        })}
      </div>

      <div className="action-buttons-wrapper">
        <div className="btn-group">
          <button className="btn btn-secondary" onClick={onBack}>
            ← 사진 다시 찍기
          </button>
          <button
            className="btn btn-primary btn-large"
            disabled={!selectedEmotion}
            onClick={onNext}
          >
            AI로 감정 표현 만들기 ✨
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
