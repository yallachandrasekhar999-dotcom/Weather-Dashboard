import React, { useEffect, useRef } from 'react';
import { useWeather } from '../context/WeatherContext';
import { getWeatherTheme } from '../utils/formatters';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  angle?: number;
  spin?: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

export const ParticleCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { weather, loading } = useWeather();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let ripples: Ripple[] = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Weather condition mapping
    const conditionText = weather?.current?.condition?.text;
    const tempC = weather?.current?.temp_c;
    const activeTheme = getWeatherTheme(conditionText, tempC);
    
    const isNight = (() => {
      if (!weather) return false;
      try {
        const hour = new Date().getHours();
        return hour < 6 || hour > 19;
      } catch {
        return false;
      }
    })();

    const resizeHandler = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener('resize', resizeHandler);

    // Initialize particles based on weather theme
    const initParticles = () => {
      particles = [];
      ripples = [];
      let maxParticles = 50;

      if (activeTheme === 'rain') maxParticles = 90;
      if (activeTheme === 'storm') maxParticles = 140;
      if (activeTheme === 'snow') maxParticles = 75;
      if (activeTheme === 'fog') maxParticles = 30;
      if (activeTheme === 'cloudy' || activeTheme === 'partly_cloudy') maxParticles = 20;
      if (activeTheme === 'sunny' && isNight) maxParticles = 80; // twinkling stars

      for (let i = 0; i < maxParticles; i++) {
        particles.push(createParticle(true));
      }
    };

    const createParticle = (randomY = false): Particle => {
      const yVal = randomY ? Math.random() * height : -15;
      const xVal = Math.random() * width;

      // Twinkling stars (Clear night)
      if (activeTheme === 'sunny' && isNight) {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          size: 0.5 + Math.random() * 1.5,
          alpha: 0.1 + Math.random() * 0.8,
          color: 'rgba(255, 255, 255, 0.8)',
          spin: 0.01 + Math.random() * 0.03, // star twinkle speed
        };
      }

      switch (activeTheme) {
        case 'rain':
          return {
            x: xVal,
            y: yVal,
            vx: 0, // water drops fall straight down from top to bottom
            vy: 9 + Math.random() * 5,     // fast rain drop
            size: 1.5 + Math.random() * 1.0, // thicker drops for low-brightness visibility
            alpha: 0.75 + Math.random() * 0.25, // highly visible alpha range (0.75 to 1.0)
            color: '#E0F2FE', // bright blue-white (sky-100) for maximum contrast
          };

        case 'storm':
          return {
            x: xVal,
            y: yVal,
            vx: 0, // water drops fall straight down from top to bottom
            vy: 12 + Math.random() * 6, // heavy rain drop
            size: 1.8 + Math.random() * 1.2, // thicker drops for low-brightness visibility
            alpha: 0.85 + Math.random() * 0.15, // near solid alpha range (0.85 to 1.0)
            color: '#FFFFFF', // pure white streaks for intense storm contrast
          };

        case 'snow':
          return {
            x: xVal,
            y: yVal,
            vx: 0, // strictly vertical drop with no horizontal drift
            vy: 1.2 + Math.random() * 1.8,  // steady vertical drop
            size: 1.2 + Math.random() * 3.5, // varying dot sizes
            alpha: 0.4 + Math.random() * 0.55,
            color: '#FFFFFF', // pure white dots
          };

        case 'fog':
          return {
            x: Math.random() * width,
            y: Math.random() * height * 0.9,
            vx: 0.05 + Math.random() * 0.2, // slow drift
            vy: -0.02 + Math.random() * 0.04,
            size: 90 + Math.random() * 110,
            alpha: 0.03 + Math.random() * 0.07,
            color: 'rgba(230, 235, 245, 0.3)',
          };

        case 'partly_cloudy':
        case 'cloudy':
          return {
            x: Math.random() * width,
            y: Math.random() * height * 0.7,
            vx: 0.1 + Math.random() * 0.25,
            vy: -0.03 + Math.random() * 0.06,
            size: 100 + Math.random() * 120,
            alpha: 0.02 + Math.random() * 0.06,
            color: 'rgba(220, 220, 220, 0.35)',
          };

        case 'sunny':
        default:
          // Amber solar dust rising
          return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : height + 15,
            vx: -0.4 + Math.random() * 0.8,
            vy: -0.3 - Math.random() * 0.9, // rising sparks
            size: 1.5 + Math.random() * 3,
            alpha: 0.1 + Math.random() * 0.3,
            color: 'rgba(250, 204, 21, 0.35)', // Amber gold
          };
      }
    };

    initParticles();

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Render & Update Ripples (Perspective flat ovals)
      if ((activeTheme === 'rain' || activeTheme === 'storm') && ripples.length > 0) {
        ripples.forEach((r, idx) => {
          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = `rgba(186, 230, 253, ${r.alpha})`;
          ctx.lineWidth = 1;
          // Flat horizontal perspective ellipse (radiusY is 0.25 of radiusX)
          ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Expand and fade out
          r.radius += r.speed;
          r.alpha -= 0.015;

          if (r.alpha <= 0 || r.radius >= r.maxRadius) {
            ripples.splice(idx, 1);
          }
        });
      }

      // 2. Render & Update Particles
      particles.forEach((p, idx) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (activeTheme === 'rain' || activeTheme === 'storm') {
          // Render angled rain streak lines
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.5, p.y + p.vy * 1.5);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.stroke();
        } else if (activeTheme === 'snow') {
          // Snowflake circles
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (activeTheme === 'sunny' && isNight) {
          // Twinkle night stars
          p.alpha += Math.sin(Date.now() * (p.spin || 0) * 0.15) * 0.04;
          p.alpha = Math.max(0.08, Math.min(0.9, p.alpha));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (activeTheme === 'fog' || activeTheme === 'cloudy' || activeTheme === 'partly_cloudy') {
          // Misty cloud rings (radial gradients)
          ctx.beginPath();
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          gradient.addColorStop(0, p.color);
          gradient.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gradient;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Rising solar sparks with golden shadow blur
          ctx.beginPath();
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#D4AF37';
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Update particle coordinates
        p.x += p.vx;
        p.y += p.vy;

        // Apply snow flutter drifting
        if (activeTheme === 'snow' && p.angle !== undefined && p.spin !== undefined) {
          p.angle += p.spin;
          p.x += Math.sin(p.angle) * 0.25;
        }

        // Check bounds & trigger bottom collisions
        let outOfBounds = false;

        if (activeTheme === 'rain' || activeTheme === 'storm') {
          // Rain drop hits bottom boundary area
          const collisionY = height - 10 - Math.random() * 80;
          if (p.y >= collisionY) {
            outOfBounds = true;
            // Spawn a ripple ring at collision point
            if (Math.random() < 0.2) {
              ripples.push({
                x: p.x,
                y: collisionY,
                radius: 1,
                maxRadius: 8 + Math.random() * 12,
                alpha: p.alpha * 0.8,
                speed: 0.35 + Math.random() * 0.35,
              });
            }
          }
        } else if (activeTheme === 'snow') {
          if (p.y > height) outOfBounds = true;
        } else if (activeTheme === 'sunny' && !isNight) {
          // Sunny solar particles rise off the top
          if (p.y < -15) outOfBounds = true;
        } else {
          // Clouds or fog drift off the right
          if (p.x - p.size > width) outOfBounds = true;
        }

        if (outOfBounds) {
          particles[idx] = createParticle(false);
          // If cloud/fog, reset back to left side
          if ((activeTheme === 'fog' || activeTheme === 'cloudy' || activeTheme === 'partly_cloudy') && !isNight) {
            particles[idx].x = -particles[idx].size;
          }
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeHandler);
    };
  }, [weather, loading]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
};
