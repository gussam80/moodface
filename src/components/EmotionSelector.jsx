import React from 'react';

const EMOTIONS = [
  // Row 1: 긍정 & 활기
  { key: '행복해요', emoji: '😊', label: '행복해요', desc: '기분이 좋고 즐거워요', category: 'happy' },
  { key: '신나요', emoji: '😆', label: '신나요', desc: '에너지가 넘치고 신나요', category: 'happy' },
  { key: '사랑스러워요', emoji: '🥰', label: '사랑스러워요', desc: '마음이 따뜻하고 몽글몽글해요', category: 'love' },
  { key: '편안해요', emoji: '😌', label: '편안해요', desc: '마음이 차분하고 평화로워요', category: 'calm' },
  { key: '자신 있어요', emoji: '😎', label: '자신 있어요', desc: '무엇이든 해낼 수 있을 것 같아요', category: 'confidence' },
  { key: '기대돼요', emoji: '🤩', label: '기대돼요', desc: '앞으로 일어날 일이 설레요', category: 'happy' },

  // Row 2: 기쁨 & 안정 & 사색
  { key: '감사해요', emoji: '💖', label: '감사해요', desc: '고마운 마음이 가득해요', category: 'love' },
  { key: '즐거워요', emoji: '🥳', label: '즐거워요', desc: '재미있고 웃음이 절로 나와요', category: 'happy' },
  { key: '괜찮아요', emoji: '🙂', label: '괜찮아요', desc: '별다른 일 없이 무난해요', category: 'calm' },
  { key: '그냥 그래요', emoji: '😐', label: '그냥 그래요', desc: '특별한 느낌 없이 평범해요', category: 'neutral' },
  { key: '고민돼요', emoji: '🤔', label: '고민돼요', desc: '어떻게 해야 할지 생각이 많아요', category: 'thought' },
  { key: '말하기 어려워요', emoji: '😶', label: '말하기 어려워요', desc: '마음을 말로 설명하기 힘들어요', category: 'neutral' },

  // Row 3: 지침 & 불안 & 슬픔
  { key: '지쳤어요', emoji: '🫠', label: '지쳤어요', desc: '힘이 빠지고 쉬고 싶어요', category: 'tired' },
  { key: '피곤해요', emoji: '😴', label: '피곤해요', desc: '잠이 오고 몸이 무거워요', category: 'tired' },
  { key: '혼란스러워요', emoji: '😵‍💫', label: '혼란스러워요', desc: '마음이 뒤죽박죽 헷갈려요', category: 'confused' },
  { key: '걱정돼요', emoji: '😟', label: '걱정돼요', desc: '마음 한구석이 불안하고 걱정돼요', category: 'anxious' },
  { key: '슬퍼요', emoji: '😢', label: '슬퍼요', desc: '눈물이 날 것 같고 마음이 아파요', category: 'sad' },
  { key: '속상해요', emoji: '😞', label: '속상해요', desc: '내 뜻대로 되지 않아 서운해요', category: 'sad' },

  // Row 4: 외로움 & 분노 & 괴로움
  { key: '외로워요', emoji: '🥺', label: '외로워요', desc: '혼자인 것 같고 쓸쓸해요', category: 'sad' },
  { key: '화가 나요', emoji: '😡', label: '화가 나요', desc: '참기 힘들 정도로 분노가 치밀어요', category: 'angry' },
  { key: '답답해요', emoji: '😤', label: '답답해요', desc: '가슴이 꽉 막힌 것처럼 답답해요', category: 'angry' },
  { key: '힘들어요', emoji: '😫', label: '힘들어요', desc: '견디기 버겁고 벅찬 느낌이에요', category: 'tired' },
  { key: '너무 속상해요', emoji: '😭', label: '너무 속상해요', desc: '가슴이 무너질 듯이 괴롭고 슬퍼요', category: 'sad' },
  { key: '불안해요', emoji: '😰', label: '불안해요', desc: '안 좋은 일이 생길까 두려워요', category: 'anxious' },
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
        <p className="screen-subtitle">얼굴에 담고 싶은 오늘의 감정을 선택해보세요. (총 24가지)</p>
      </div>

      {userImage && (
        <div className="preview-showcase-container">
          <div className="preview-showcase-card">
            <img src={userImage} alt="내 원본 사진" className="preview-showcase-image" />
            <div className="preview-showcase-badge">📷 촬영된 원본 사진</div>
          </div>
        </div>
      )}

      <div className="emotion-grid-24">
        {EMOTIONS.map((item) => {
          const isSelected = selectedEmotion === item.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`emotion-card-24 emotion-${item.category} ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectEmotion(item.key)}
            >
              <span className="emotion-emoji-24">{item.emoji}</span>
              <span className="emotion-name-24">{item.label}</span>
              <span className="emotion-desc-24">{item.desc}</span>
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
