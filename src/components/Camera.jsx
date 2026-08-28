import React, { useRef, useState, useEffect } from 'react';
import { startCamera, stopCamera, capturePhoto } from '../utils/camera';
import { resizeImage } from '../utils/imageUtils';

export default function Camera({ onCaptureComplete, onError }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [previewImage, setPreviewImage] = useState(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [facingMode, setFacingMode] = useState('user'); // 'user' (front) or 'environment' (rear)

  const initCamera = async (mode = facingMode) => {
    setCameraError(null);
    setIsCameraReady(false);
    try {
      if (streamRef.current) {
        stopCamera(streamRef.current);
      }
      const stream = await startCamera(videoRef.current, mode);
      streamRef.current = stream;
      setIsCameraReady(true);
    } catch (err) {
      console.error('Camera initialization error:', err);
      const errMsg = '카메라를 사용할 수 없습니다. 브라우저의 카메라 권한을 허용한 후 다시 시도해주세요.';
      setCameraError(errMsg);
      if (onError) onError(errMsg);
    }
  };

  useEffect(() => {
    initCamera(facingMode);

    return () => {
      if (streamRef.current) {
        stopCamera(streamRef.current);
      }
    };
  }, [facingMode]);

  const handleToggleCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  const handleCapture = async () => {
    if (!videoRef.current) return;
    try {
      const rawDataUrl = capturePhoto(videoRef.current);
      const resized = await resizeImage(rawDataUrl, 1024);
      setPreviewImage(resized);
    } catch (err) {
      console.error('Capture error:', err);
      if (onError) onError('사진 촬영 중 오류가 발생했습니다.');
    }
  };

  const handleRetake = async () => {
    setPreviewImage(null);
    // Ensure camera video is playing and stream is active when returning to camera mode
    if (videoRef.current) {
      if (streamRef.current && streamRef.current.active) {
        videoRef.current.srcObject = streamRef.current;
        try {
          await videoRef.current.play();
          setIsCameraReady(true);
        } catch (e) {
          console.warn('Video play error on retake, reinitializing camera:', e);
          initCamera(facingMode);
        }
      } else {
        initCamera(facingMode);
      }
    } else {
      initCamera(facingMode);
    }
  };

  const handleConfirm = () => {
    if (!previewImage) return;
    if (streamRef.current) {
      stopCamera(streamRef.current);
    }
    onCaptureComplete(previewImage);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      if (onError) onError('이미지 파일(JPG, PNG 등)만 업로드할 수 있습니다.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const resized = await resizeImage(event.target.result, 1024);
        setPreviewImage(resized);
      } catch (err) {
        if (onError) onError('이미지 처리 중 오류가 발생했습니다.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="camera-screen-card animate-fade-in">
      <div className="screen-header">
        <h2 className="screen-title">사진촬영</h2>
        <p className="screen-subtitle">카메라를 바라보고 사진을 찍어보세요.</p>
      </div>

      <div className="camera-viewport-wrapper">
        {/* Video Feed Container is always kept mounted to preserve stream connection */}
        <div
          className="video-feed-container"
          style={{ display: previewImage ? 'none' : 'flex' }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            webkit-playsinline="true"
            muted
            className={`camera-video-feed ${facingMode === 'user' ? 'mirrored' : ''}`}
          />
          {/* Oval Face Guide Overlay */}
          <div className="face-guide-overlay">
            <div className="face-guide-oval">
              <span className="face-guide-text">얼굴을 가이드 안에 맞춰주세요</span>
            </div>
          </div>

          {/* Camera Switch Floating Button */}
          {isCameraReady && (
            <button
              type="button"
              className="camera-switch-btn"
              onClick={handleToggleCamera}
              title="카메라 전면/후면 전환"
            >
              🔄 {facingMode === 'user' ? '후면 카메라' : '전면 카메라'}
            </button>
          )}

          {!isCameraReady && !cameraError && (
            <div className="camera-loading-overlay">
              <div className="mini-spinner"></div>
              <p>카메라 연결 중...</p>
            </div>
          )}
        </div>

        {/* Captured Preview Overlay */}
        {previewImage && (
          <div className="captured-preview-container">
            <img
              src={previewImage}
              alt="촬영된 사진"
              className="captured-preview-image"
            />
            <div className="preview-badge">촬영 완료</div>
          </div>
        )}
      </div>

      {cameraError && !previewImage && (
        <div className="error-alert">
          <p className="error-text">{cameraError}</p>
          <div className="error-actions">
            <button className="btn btn-secondary" onClick={() => initCamera(facingMode)}>
              🔄 다시 시도
            </button>
            <button
              className="btn btn-outline"
              onClick={() => fileInputRef.current?.click()}
            >
              📁 앨범 / 사진 선택
            </button>
          </div>
        </div>
      )}

      {/* Hidden file input for alternative upload / gallery */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      <div className="camera-controls">
        {previewImage ? (
          <div className="btn-group">
            <button className="btn btn-secondary" onClick={handleRetake}>
              다시 촬영
            </button>
            <button className="btn btn-primary" onClick={handleConfirm}>
              이 사진 사용하기 ✨
            </button>
          </div>
        ) : (
          <div className="btn-group">
            <button
              className="btn btn-primary btn-large btn-capture"
              onClick={handleCapture}
              disabled={!isCameraReady}
            >
              📷 사진 촬영
            </button>
            <button
              className="btn btn-text"
              onClick={() => fileInputRef.current?.click()}
            >
              또는 앨범에서 사진 선택
            </button>
          </div>
        )}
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
