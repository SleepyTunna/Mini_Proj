import React, { useEffect, useState } from 'react';
import '../styles/modern-theme.css';

const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    // Simulate loading progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsComplete(true);
          setTimeout(() => {
            onComplete?.();
          }, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [onComplete]);

  if (isComplete) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <div className="text-center">
        <div className="loader mx-auto mb-8" style={{ borderTopColor: 'var(--accent-color)' }}></div>
        <div className="heading-medium mb-4" style={{ color: 'var(--accent-color)' }}>Loading Your Journey</div>
        <div className="w-64 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div 
            className="h-full transition-all duration-300"
            style={{ 
              width: `${progress}%`,
              backgroundColor: 'var(--accent-color)'
            }}
          ></div>
        </div>
        <div className="mt-4" style={{ color: 'var(--text-secondary)' }}>{progress}%</div>
      </div>
    </div>
  );
};

export default LoadingScreen;

