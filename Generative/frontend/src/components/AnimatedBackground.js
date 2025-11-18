import React, { useEffect, useRef } from 'react';

/**
 * Animated Background Component
 * Features:
 * - Floating particles/orbs that drift upward (representing rising hope)
 * - Aurora borealis effect with flowing light waves
 * - Subtle constellation stars that twinkle
 */
const AnimatedBackground = () => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const auroraRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle class for floating orbs
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 200;
        this.size = Math.random() * 4 + 2;
        this.speedY = Math.random() * 0.5 + 0.2;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.3;
        // Use theme-based color
      this.hue = 0; // Neutral gray/black
      this.saturation = 0;
      this.lightness = 50 + Math.random() * 20;
      }

      update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        
        // Reset if particle goes off screen
        if (this.y < -this.size) {
          this.y = canvas.height + this.size;
          this.x = Math.random() * canvas.width;
        }
        if (this.x < -this.size || this.x > canvas.width + this.size) {
          this.x = Math.random() * canvas.width;
        }
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        const gradient = ctx.createRadialGradient(
          this.x, this.y, 0,
          this.x, this.y, this.size * 2
        );
        // Use CSS variable for theme-based color
        const particleColor = getComputedStyle(document.documentElement)
          .getPropertyValue('--particle-color').trim() || 'rgba(102, 102, 102, 0.1)';
        gradient.addColorStop(0, particleColor.replace('0.1', '0.3'));
        gradient.addColorStop(0.5, particleColor);
        gradient.addColorStop(1, particleColor.replace('0.1', '0'));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Aurora wave class
    class AuroraWave {
      constructor() {
        this.y = Math.random() * canvas.height;
        this.amplitude = Math.random() * 100 + 50;
        this.frequency = Math.random() * 0.01 + 0.005;
        this.speed = Math.random() * 0.5 + 0.3;
        this.offset = Math.random() * Math.PI * 2;
        // Use theme-based color
        this.hue = 0;
        this.saturation = 0;
      }

      update() {
        this.offset += this.speed * 0.01;
        this.y += Math.sin(this.offset) * 0.5;
        
        if (this.y > canvas.height + 100) {
          this.y = -100;
        }
      }

      draw() {
        ctx.save();
        const auroraColor = getComputedStyle(document.documentElement)
          .getPropertyValue('--aurora-color').trim() || 'rgba(102, 102, 102, 0.05)';
        ctx.globalAlpha = 0.15;
        ctx.strokeStyle = auroraColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        for (let x = 0; x < canvas.width; x += 2) {
          const y = this.y + Math.sin(x * this.frequency + this.offset) * this.amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        ctx.stroke();
        ctx.restore();
      }
    }

    // Initialize particles
    const initParticles = () => {
      particlesRef.current = [];
      for (let i = 0; i < 50; i++) {
        particlesRef.current.push(new Particle());
      }
    };

    // Initialize aurora waves
    const initAurora = () => {
      auroraRef.current = [];
      for (let i = 0; i < 3; i++) {
        auroraRef.current.push(new AuroraWave());
      }
    };

    // Draw stars
    const drawStars = () => {
      ctx.save();
      const starColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--star-color').trim() || 'rgba(102, 102, 102, 0.3)';
      ctx.fillStyle = starColor;
      
      // Create twinkling stars
      for (let i = 0; i < 30; i++) {
        const x = (i * 137.5) % canvas.width;
        const y = (i * 137.5) % canvas.height;
        const opacity = 0.3 + Math.sin(Date.now() * 0.001 + i) * 0.2;
        
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw stars
      drawStars();
      
      // Draw and update aurora waves
      auroraRef.current.forEach(wave => {
        wave.update();
        wave.draw();
      });
      
      // Draw and update particles
      particlesRef.current.forEach(particle => {
        particle.update();
        particle.draw();
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };

    // Listen for theme changes to update colors
    const observer = new MutationObserver(() => {
      // Colors will be read dynamically in draw methods
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    initParticles();
    initAurora();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ background: 'transparent' }}
    />
  );
};

export default AnimatedBackground;

