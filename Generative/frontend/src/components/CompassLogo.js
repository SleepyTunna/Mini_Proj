import React, { useState, useEffect } from 'react';

/**
 * Modern Premium Compass Logo
 * Features:
 * - Animated rotating needle
 * - Glowing effect
 * - 3D-style depth with gradients
 * - Micro-animations on hover
 */
const CompassLogo = ({ className = "w-12 h-12" }) => {
  const [rotation, setRotation] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // Gentle rotation animation
    const interval = setInterval(() => {
      setRotation(prev => (prev + 0.5) % 360);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Random direction on hover
  const handleMouseEnter = () => {
    setIsHovered(true);
    setRotation(Math.random() * 360);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <svg 
      className={className}
      viewBox="0 0 100 100" 
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        filter: isHovered ? `drop-shadow(0 0 10px var(--accent-color))` : `drop-shadow(0 0 5px var(--accent-color))`,
        transition: 'filter 0.3s ease'
      }}
    >
      <defs>
        {/* Glow filter */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        
        {/* Gradient for outer ring - theme adaptive */}
        <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="1" />
          <stop offset="50%" stopColor="var(--accent-light)" stopOpacity="0.8" />
          <stop offset="100%" stopColor="var(--accent-color)" stopOpacity="1" />
        </linearGradient>
        
        {/* Gradient for needle - theme adaptive */}
        <linearGradient id="needleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--accent-dark)" stopOpacity="0.9" />
        </linearGradient>
        
        {/* Shadow for depth - theme adaptive */}
        <filter id="shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="var(--bg-primary)" floodOpacity="0.5"/>
        </filter>
      </defs>

      {/* Outer ring with gradient and glow */}
      <circle 
        cx="50" 
        cy="50" 
        r="45" 
        fill="none" 
        stroke="url(#ringGradient)" 
        strokeWidth="3"
        filter="url(#glow)"
        style={{
          animation: isHovered ? 'pulseGlow 2s ease-in-out infinite' : 'none'
        }}
      />
      
      {/* Inner decorative ring */}
      <circle 
        cx="50" 
        cy="50" 
        r="38" 
        fill="none" 
        stroke="url(#ringGradient)" 
        strokeWidth="1"
        opacity="0.5"
      />

      {/* Compass needle - Rotating */}
      <g transform={`rotate(${rotation} 50 50)`}>
        {/* North needle */}
        <polygon 
          points="50,20 47,50 50,80 53,50" 
          fill="url(#needleGradient)" 
          stroke="var(--bg-primary)" 
          strokeWidth="1"
          filter="url(#shadow)"
          style={{
            transition: 'transform 0.3s ease'
          }}
        />
        
        {/* South needle (lighter) */}
        <polygon 
          points="50,80 47,50 50,20 53,50" 
          fill="url(#needleGradient)" 
          fillOpacity="0.6"
          stroke="var(--bg-primary)" 
          strokeWidth="1"
        />
      </g>
      
      {/* Center circle with 3D effect */}
      <circle 
        cx="50" 
        cy="50" 
        r="6" 
        fill="url(#ringGradient)"
        filter="url(#shadow)"
        style={{
          animation: 'pulse 2s ease-in-out infinite'
        }}
      />
      
      {/* Inner center dot */}
      <circle 
        cx="50" 
        cy="50" 
        r="2" 
        fill="var(--bg-primary)"
      />
      
      {/* Cardinal directions with glow */}
      <text 
        x="50" 
        y="12" 
        textAnchor="middle" 
        fill="var(--accent-color)" 
        fontSize="14" 
        fontWeight="bold"
        filter="url(#glow)"
        style={{
          opacity: isHovered ? 1 : 0.8,
          transition: 'opacity 0.3s ease'
        }}
      >
        N
      </text>
      <text 
        x="88" 
        y="57" 
        textAnchor="middle" 
        fill="var(--accent-color)" 
        fontSize="14" 
        fontWeight="bold"
        filter="url(#glow)"
        style={{
          opacity: isHovered ? 1 : 0.8,
          transition: 'opacity 0.3s ease'
        }}
      >
        E
      </text>
      <text 
        x="50" 
        y="97" 
        textAnchor="middle" 
        fill="var(--accent-color)" 
        fontSize="14" 
        fontWeight="bold"
        filter="url(#glow)"
        style={{
          opacity: isHovered ? 1 : 0.8,
          transition: 'opacity 0.3s ease'
        }}
      >
        S
      </text>
      <text 
        x="12" 
        y="57" 
        textAnchor="middle" 
        fill="var(--accent-color)" 
        fontSize="14" 
        fontWeight="bold"
        filter="url(#glow)"
        style={{
          opacity: isHovered ? 1 : 0.8,
          transition: 'opacity 0.3s ease'
        }}
      >
        W
      </text>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.9; }
        }
        @keyframes pulseGlow {
          0%, 100% { filter: drop-shadow(0 0 5px var(--accent-color)); }
          50% { filter: drop-shadow(0 0 15px var(--accent-color)); }
        }
      `}</style>
    </svg>
  );
};

export default CompassLogo;