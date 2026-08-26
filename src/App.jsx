import React, { useState } from 'react';
import Camera from './components/Camera';
import EmotionSelector from './components/EmotionSelector';
import StyleSelector from './components/StyleSelector';
import ImagePreview from './components/ImagePreview';
import LoadingScreen from './components/LoadingScreen';
import StepIndicator from './components/StepIndicator';
import { generateEmotionImage, generateStyleImage } from './services/imageApi';

export default function App() {
  const [currentStep, setCurrentStep] = useState('camera');
  const [capturedImage, setCapturedImage] = useState(null);
  const [emotionImage, setEmotionImage] = useState(null);
  const [finalImage, setFinalImage] = useState(null);
  const [emotion, setEmotion] = useState('');
  const [style, setStyle] = useState('');
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // 1. Camera Capture Finished
  const handleCaptureComplete = (imageData) => {
    setCapturedImage(imageData);
    setError('');
    setCurrentStep('emotion');
  };

  // 2. Emotion Selection -> Generate Emotion Image with Gemini
  const handleEmotionSubmit = async () => {
    if (!capturedImage || !emotion) return;

    setError('');
    setIsGenerating(true);
    setCurrentStep('generating-emotion');

    try {
      const generated = await generateEmotionImage({
        image: capturedImage,
        emotion: emotion,
      });
      setEmotionImage(generated);
      setCurrentStep('style');
    } catch (err) {
      console.error('Emotion generation error:', err);
      setError(err.message || '감정 이미지 생성 중 문제가 발생했습니다.');
      setCurrentStep('emotion');
    } finally {
      setIsGenerating(false);
    }
  };

  // 3. Style Selection -> Generate Final Style Image with Gemini
  const handleStyleSubmit = async () => {
    if (!emotionImage || !style) return;

    setError('');
    setIsGenerating(true);
    setCurrentStep('generating-style');

    try {
      const finalGenerated = await generateStyleImage({
        image: emotionImage,
        emotion: emotion,
        style: style,
      });
      setFinalImage(finalGenerated);
      setCurrentStep('result');
    } catch (err) {
      console.error('Style generation error:', err);
      setError(err.message || '일러스트 스타일 변환 중 문제가 발생했습니다.');
      setCurrentStep('style');
    } finally {
      setIsGenerating(false);
    }
  };

  // Reset to style selection from result
  const handleChangeStyle = () => {
    setError('');
    setCurrentStep('style');
  };

  // Full reset back to camera
  const handleReset = () => {
    setCapturedImage(null);
    setEmotionImage(null);
    setFinalImage(null);
    setEmotion('');
    setStyle('');
    setError('');
    setIsGenerating(false);
    setCurrentStep('camera');
  };

  return (
    <div className="app-container">
      {/* App Header */}
      <header className="app-navbar">
        <div className="navbar-brand" onClick={handleReset} style={{ cursor: 'pointer' }}>
          <div className="brand-logo-wrapper">
            <span className="brand-logo">🎨</span>
            <span className="brand-sparkle">✨</span>
          </div>
          <div className="brand-texts">
            <div className="brand-title-row">
              <h1 className="brand-title">오늘의 나</h1>
              <span className="brand-tag">AI Portrait</span>
            </div>
            <p className="brand-subtitle">내 얼굴과 오늘의 감정으로 만드는 AI 초상화</p>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="app-main-content">
        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} />

        {/* Global Error Banner */}
        {error && (
          <div className="global-error-banner animate-shake">
            <div className="error-content">
              <span className="error-icon">⚠️</span>
              <p className="error-message">{error}</p>
            </div>
            <button className="error-dismiss-btn" onClick={() => setError('')}>
              ✕
            </button>
          </div>
        )}

        {/* Dynamic Step View */}
        <div className="step-view-container">
          {currentStep === 'camera' && (
            <Camera
              onCaptureComplete={handleCaptureComplete}
              onError={(msg) => setError(msg)}
            />
          )}

          {currentStep === 'emotion' && (
            <EmotionSelector
              selectedEmotion={emotion}
              onSelectEmotion={setEmotion}
              onNext={handleEmotionSubmit}
              onBack={() => setCurrentStep('camera')}
              userImage={capturedImage}
            />
          )}

          {currentStep === 'generating-emotion' && (
            <LoadingScreen title="Gemini AI가 오늘의 감정을 얼굴에 담고 있어요" />
          )}

          {currentStep === 'style' && (
            <StyleSelector
              selectedStyle={style}
              onSelectStyle={setStyle}
              onNext={handleStyleSubmit}
              onBack={() => setCurrentStep('emotion')}
              emotionImage={emotionImage}
              emotion={emotion}
            />
          )}

          {currentStep === 'generating-style' && (
            <LoadingScreen title="Gemini AI가 멋진 일러스트 스타일로 변환하고 있어요" />
          )}

          {currentStep === 'result' && (
            <ImagePreview
              finalImage={finalImage}
              emotion={emotion}
              style={style}
              onChangeStyle={handleChangeStyle}
              onRetake={handleReset}
              onError={(msg) => setError(msg)}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>© 2026 오늘의 나 · Google Gemini 기반 안전한 비저장 AI 셀프 포트레이트</p>
      </footer>
    </div>
  );
}
