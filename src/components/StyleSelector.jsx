import React from 'react';

const STYLES = [
  { key: '원본', icon: '📷', label: '원본', desc: '자연스러운 화보 실사 초상화' },
  { key: '수채화', icon: '🎨', label: '수채화', desc: '부드럽고 감성적인 수채화 물감' },
  { key: '연필화', icon: '✏️', label: '연필화', desc: '섬세하고 디테일한 연필 스케치' },
  { key: '만화', icon: '💬', label: '만화', desc: '깔끔하고 세련된 모던 웹툰/애니' },
  { key: '유화', icon: '🖌️', label: '유화', desc: '풍부한 질감의 클래식 명화풍' },
  { key: '지브리', icon: '🌿', label: '지브리', desc: '따스하고 몽환적인 감성 애니' },
  { key: '사이버펑크', icon: '⚡', label: '사이버펑크', desc: '화려한 네온 빛과 미래적 감각' },
  { key: '클레이아트', icon: '🧸', label: '클레이아트', desc: '귀엽고 사랑스러운 3D 입체 인형' },
  { key: '팝아트', icon: '🌈', label: '팝아트', desc: '강렬하고 다채로운 팝아트 스타일' },
  { key: '빈티지', icon: '📻', label: '빈티지', desc: '따뜻하고 아련한 레트로 필름' },
  { key: '파스텔', icon: '🌸', label: '파스텔', desc: '은은하고 몽환적인 파스텔 톤' },
  { key: '흑백드로잉', icon: '✒️', label: '흑백드로잉', desc: '우아하고 깊이 있는 펜 드로잉' },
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
        <div className="preview-showcase-container">
          <div className="preview-showcase-card emotion-showcase">
            <img src={emotionImage} alt="감정 반영 이미지" className="preview-showcase-image" />
            <div className="preview-showcase-badge emotion-badge">
              ✨ 반영된 감정: <strong>{emotion}</strong>
            </div>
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
