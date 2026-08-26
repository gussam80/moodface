import React from 'react';

const STYLES = [
  { key: '원본', icon: '📷', label: '원본', desc: '자연스러운 실사 초상화' },
  { key: '수채화', icon: '🎨', label: '수채화', desc: '부드럽고 감성적인 수채화 느낌' },
  { key: '연필화', icon: '✏️', label: '연필화', desc: '섬세하고 디테일한 연필 스케치' },
  { key: '만화', icon: '💬', label: '만화', desc: '깔끔하고 트렌디한 모던 만화풍' },
  { key: '팝아트', icon: '🌈', label: '팝아트', desc: '강렬하고 다채로운 팝아트 스타일' },
  { key: '빈티지', icon: '📻', label: '빈티지', desc: '따뜻하고 아련한 레트로 빈티지' },
  { key: '파스텔', icon: '🌸', label: '파스텔', desc: '은은하고 몽환적인 파스텔 톤' },
  { key: '흑백드로잉', icon: '✒️', label: '흑백드로잉', desc: '우아하고 깊이 있는 흑백 펜 드로잉' },
];

export default function StyleSelector({
  selectedStyle,
  onSelectStyle,
  onNext,
  onBack,
  emotionImage,
  emotion,
}) {
  return (
    <div className="selector-screen-card animate-fade-in">
      <div className="screen-header">
        <h2 className="screen-title">어떤 스타일로 표현할까요?</h2>
        <p className="screen-subtitle">초상화에 어울리는 일러스트 스타일을 선택해주세요.</p>
      </div>

      {emotionImage && (
        <div className="emotion-preview-banner">
          <div className="emotion-preview-badge">
            <span>반영된 감정: <strong>{emotion}</strong></span>
          </div>
          <div className="emotion-preview-thumb-wrap">
            <img src={emotionImage} alt="감정 반영 이미지" className="emotion-thumb" />
          </div>
        </div>
      )}

      <div className="style-grid">
        {STYLES.map((item) => {
          const isSelected = selectedStyle === item.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`style-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectStyle(item.key)}
            >
              <div className="style-card-header">
                <span className="style-icon">{item.icon}</span>
                <span className="style-name">{item.label}</span>
              </div>
              <p className="style-desc">{item.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="action-buttons-wrapper">
        <div className="btn-group">
          <button className="btn btn-secondary" onClick={onBack}>
            ← 감정 다시 선택
          </button>
          <button
            className="btn btn-primary btn-large"
            disabled={!selectedStyle}
            onClick={onNext}
          >
            이 스타일로 만들기 ✨
          </button>
        </div>
      </div>
    </div>
  );
}
