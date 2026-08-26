import React, { useState, useEffect } from 'react';

const MESSAGES = [
  '얼굴을 살펴보고 있어요...',
  '오늘의 감정을 표현하고 있어요...',
  '조금 더 예쁘게 다듬고 있어요...',
  '거의 완성됐어요...',
];

export default function LoadingScreen({ title = 'AI가 오늘의 표정을 만들고 있어요' }) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="loading-screen-card animate-fade-in">
      <div className="loading-aura-wrapper">
        <div className="loading-aura-pulse" />
        <div className="loading-spinner-ring" />
        <div className="loading-icon-center">✨</div>
      </div>

      <h2 className="loading-main-title">{title}</h2>
      
      <div className="loading-message-box">
        <p className="loading-cycle-text key-fade">{MESSAGES[messageIndex]}</p>
      </div>

      <p className="loading-subtext">잠시만 기다려 주세요.</p>
    </div>
  );
}
