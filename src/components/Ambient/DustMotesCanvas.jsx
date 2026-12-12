import React, { useEffect, useRef } from 'react';

/**
 * DustMotesCanvas:
 * 15-20 tiny crisp pixel particles drifting upward in the ambient beam.
 * - Golden pixel motes in Day Mode
 * - Blue pixel motes in Dark Mode
 * - Interactive Cursor Repulsion: Motes smoothly shift and move away when the user cursor gets close!
 * - Crisp pixel squares (2px to 3px)
 * - pointer-events: none
 */
export default function DustMotesCanvas({ isAnimationEnabled, isDarkMode }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isAnimationEnabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Track mouse cursor relative to canvas
    const cursor = { x: -9999, y: -9999 };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      cursor.x = e.clientX - rect.left;
      cursor.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      cursor.x = -9999;
      cursor.y = -9999;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Resize canvas
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width || 800;
      canvas.height = rect.height || 600;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 20 tiny pixel dust motes drifting across the sunlit scene
    const particleCount = 20;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: 0,
      vy: 0,
      size: Math.random() > 0.5 ? 3 : 2, // 2px or 3px crisp pixel square
      speedY: 0.2 + Math.random() * 0.35, // Slow upward drift
      alpha: Math.random() * 0.7 + 0.2,
      alphaSpeed: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
      maxAlpha: 0.7 + Math.random() * 0.25,
      minAlpha: 0.1,
    }));

    let lastTime = performance.now();

    const render = (time) => {
      const dt = Math.min((time - lastTime) / 16.66, 2);
      lastTime = time;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        // Natural upward drift and horizontal sway
        p.y -= p.speedY * dt;
        p.x += Math.sin(time * 0.0012 + p.y * 0.02) * 0.25 * dt;

        // Interactive Cursor Repulsion: Move away from user cursor
        const dx = p.x - cursor.x;
        const dy = p.y - cursor.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repelRadius = 85;

        if (dist < repelRadius && dist > 1) {
          const force = (repelRadius - dist) / repelRadius;
          const pushAngle = Math.atan2(dy, dx);
          p.vx += Math.cos(pushAngle) * force * 1.4;
          p.vy += Math.sin(pushAngle) * force * 1.4;
        }

        // Apply velocities with damping friction
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.92;
        p.vy *= 0.92;

        // Alpha shimmering cycle
        p.alpha += p.alphaSpeed * dt;
        if (p.alpha >= p.maxAlpha) {
          p.alpha = p.maxAlpha;
          p.alphaSpeed = -Math.abs(p.alphaSpeed);
        } else if (p.alpha <= p.minAlpha) {
          p.alpha = p.minAlpha;
          p.alphaSpeed = Math.abs(p.alphaSpeed);
        }

        // Wrap around boundaries
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
          p.vx = 0;
          p.vy = 0;
        }
        if (p.y > canvas.height + 10) {
          p.y = -10;
        }
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;

        // Pixel particle color
        ctx.fillStyle = isDarkMode
          ? `rgba(145, 195, 255, ${p.alpha * 0.85})` // Blue dust motes in Dark Mode
          : `rgba(255, 225, 120, ${p.alpha})`; // Golden dust motes in Day Mode

        // Snap to whole pixels for razor-sharp pixel rendering
        const px = Math.round(p.x);
        const py = Math.round(p.y);
        ctx.fillRect(px, py, p.size, p.size);

        // Optional tiny pixel shimmer cross on larger particles
        if (p.size === 3 && p.alpha > 0.65) {
          ctx.fillStyle = isDarkMode
            ? `rgba(200, 230, 255, ${p.alpha * 0.45})`
            : `rgba(255, 250, 190, ${p.alpha * 0.45})`;
          ctx.fillRect(px - 1, py + 1, 1, 1);
          ctx.fillRect(px + 3, py + 1, 1, 1);
          ctx.fillRect(px + 1, py - 1, 1, 1);
          ctx.fillRect(px + 1, py + 3, 1, 1);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isAnimationEnabled, isDarkMode]);

  if (!isAnimationEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-25 pixel-crisp"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
