import { useState, useCallback, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export const useParticleEngine = () => {
  const [emitter, setEmitter] = useState({
    x: 0.5,
    y: 0.5,
    rate: 10,
    speed: 1.0,
    gravity: 0,
    wind: 0,
    lifetime: 60,
    size: 2,
    spread: 90,
    colors: ['#888888', '#666666', '#444444']
  });

  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number | null>(null);

  const updateParticles = useCallback((width: number, height: number) => {
    // Emit new particles
    for (let i = 0; i < Math.ceil(emitter.rate / 10); i++) {
      const angle = (Math.random() - 0.5) * (emitter.spread * Math.PI / 180) - Math.PI / 2;
      const speed = emitter.speed * (0.5 + Math.random());
      
      particlesRef.current.push({
        x: emitter.x * width,
        y: emitter.y * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1.0,
        life: 0,
        maxLife: emitter.lifetime * (0.5 + Math.random()),
        size: emitter.size * (0.5 + Math.random()),
        color: emitter.colors[Math.floor(Math.random() * emitter.colors.length)]
      });
    }

    // Update existing particles
    particlesRef.current = particlesRef.current.filter(p => {
      p.life++;
      p.vx += emitter.wind * 0.01;
      p.vy += emitter.gravity * 0.05;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha = 1 - (p.life / p.maxLife);
      return p.life < p.maxLife;
    });
  }, [emitter]);

  const renderParticles = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1.0;
  }, []);

  return {
    emitter,
    setEmitter,
    updateParticles,
    renderParticles,
    particlesRef
  };
};
