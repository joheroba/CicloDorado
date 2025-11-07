import React, { useEffect, useState, useLayoutEffect } from 'react';
import type { TourStep } from '../types';

interface TourGuideProps {
  step: TourStep;
  currentStepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onStop: () => void;
}

const TourGuide: React.FC<TourGuideProps> = ({ step, currentStepIndex, totalSteps, onNext, onPrev, onStop }) => {
  const [highlightStyle, setHighlightStyle] = useState({});
  const [tooltipStyle, setTooltipStyle] = useState({});

  useLayoutEffect(() => {
    const element = document.querySelector(step.selector);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const rect = element.getBoundingClientRect();
      
      const highlightPadding = 8;
      setHighlightStyle({
        top: `${rect.top - highlightPadding}px`,
        left: `${rect.left - highlightPadding}px`,
        width: `${rect.width + highlightPadding * 2}px`,
        height: `${rect.height + highlightPadding * 2}px`,
      });

      // Position tooltip below the element, centered.
      let top = rect.bottom + 10;
      let left = rect.left + rect.width / 2 - 160; // 160 is half of tooltip width (320px)

      // Adjust if tooltip goes off-screen
      if (left < 10) left = 10;
      if (left + 320 > window.innerWidth) left = window.innerWidth - 330;
      if (top + 200 > window.innerHeight) { // Assuming tooltip height is around 200px
          top = rect.top - 210; // Position above if no space below
      }

      setTooltipStyle({
        top: `${top}px`,
        left: `${left}px`,
        opacity: 1,
      });

    } else {
        // If element not found, hide tooltip but keep overlay
        setTooltipStyle({ opacity: 0 });
    }
  }, [step]);

  if (!step) return null;

  return (
    <>
      <div className="tour-overlay" onClick={onStop}></div>
      <div className="tour-highlight" style={highlightStyle}></div>
      <div className="tour-tooltip" style={tooltipStyle}>
        <h3 className="text-lg font-bold text-amber-400">{step.title}</h3>
        <p className="mt-2 text-sm text-gray-300">{step.content}</p>
        <div className="flex justify-between items-center mt-4">
          <span className="text-xs text-gray-500">{currentStepIndex + 1} / {totalSteps}</span>
          <div className="space-x-2">
            <button onClick={onStop} className="text-xs text-gray-400 hover:text-white">Finalizar</button>
            {currentStepIndex > 0 && (
                <button onClick={onPrev} className="px-3 py-1 text-sm bg-gray-600 hover:bg-gray-500 rounded-md">Anterior</button>
            )}
            <button onClick={onNext} className="px-3 py-1 text-sm bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold rounded-md">
                {currentStepIndex === totalSteps - 1 ? 'Finalizar Tour' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default TourGuide;
