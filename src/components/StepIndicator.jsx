import React from 'react';

const STEPS = [
  { id: 1, label: '촬영', code: 'camera' },
  { id: 2, label: '감정', code: 'emotion' },
  { id: 3, label: '스타일', code: 'style' },
  { id: 4, label: '완성', code: 'result' },
];

export default function StepIndicator({ currentStep }) {
  const getActiveStepNumber = () => {
    switch (currentStep) {
      case 'camera':
        return 1;
      case 'emotion':
      case 'generating-emotion':
        return 2;
      case 'style':
      case 'generating-style':
        return 3;
      case 'result':
        return 4;
      default:
        return 1;
    }
  };

  const activeNum = getActiveStepNumber();

  return (
    <div className="step-indicator-container">
      <div className="step-indicator">
        {STEPS.map((step, index) => {
          const isCompleted = activeNum > step.id;
          const isActive = activeNum === step.id;

          return (
            <React.Fragment key={step.id}>
              <div className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                <div className="step-badge">
                  {isCompleted ? '✓' : step.id}
                </div>
                <span className="step-label">{step.label}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`step-line ${activeNum > step.id ? 'completed' : ''}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
