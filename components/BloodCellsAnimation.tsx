"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  radius: number;
  depth: number;
  pulseOffset: number;
  alpha: number;
  targetAlpha: number;
}

export interface BloodCellsAnimationProps {
  density?: "low" | "medium" | "high";
}

export default function BloodCellsAnimation({ density = "medium" }: BloodCellsAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const themeValRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    themeValRef.current = document.documentElement.classList.contains("dark") ? 1 : 0;

    let animationFrameId: number = 0;
    let particles: Particle[] = [];
    const particleCount = density === "low" ? 12 : density === "high" ? 50 : 28;

    let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;
    let scrollVelocity = 0;

    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
    };

    let isTabVisible = true;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const resizeCanvas = () => {
      const parent = containerRef.current;
      if (!parent || !canvas) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const initParticles = () => {
      particles = [];
      const width = canvas.width || 800;
      const height = canvas.height || 600;

      for (let i = 0; i < particleCount; i++) {
        const depth = 0.5 + Math.random() * 1.0;
        const baseRadius = 8 + Math.random() * 18;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.15 * (1 / depth),
          vy: -(0.1 + Math.random() * 0.2) * depth,
          baseRadius,
          radius: baseRadius,
          depth,
          pulseOffset: Math.random() * Math.PI * 2,
          alpha: 0,
          targetAlpha: 0.35 + Math.random() * 0.35,
        });
      }
    };

    initParticles();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - lastScrollY;
      scrollVelocity += diff * 0.12; // accumulate scroll speed boost
      lastScrollY = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    const drawFrame = (time: number) => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      scrollVelocity *= 0.88; // decay scroll force smoothly

      if (mouse.targetX === -1000) {
        mouse.x = -1000;
        mouse.y = -1000;
      } else {
        mouse.x += (mouse.targetX - mouse.x) * 0.08;
        mouse.y += (mouse.targetY - mouse.y) * 0.08;
      }

      const heartbeatCycle = (time * 1.1) % 2.0;
      let globalHeartbeatScale = 1.0;

      if (!prefersReducedMotion) {
        if (heartbeatCycle < 0.22) {
          globalHeartbeatScale = 1.0 + 0.08 * Math.sin((heartbeatCycle / 0.22) * Math.PI);
        } else if (heartbeatCycle >= 0.26 && heartbeatCycle < 0.44) {
          globalHeartbeatScale = 1.0 + 0.05 * Math.sin(((heartbeatCycle - 0.26) / 0.18) * Math.PI);
        }
      }

      const isDarkTarget = document.documentElement.classList.contains("dark") ? 1 : 0;
      themeValRef.current += (isDarkTarget - themeValRef.current) * 0.08;
      const tVal = themeValRef.current;

      const redHue = 0;
      const saturation = 75 + tVal * 10;
      const lightOuter = 50 - tVal * 10;
      const lightInner = 40 - tVal * 15;
      const opacityScale = 0.28 + tVal * 0.42; // decreased light mode opacity, keeping dark mode at 0.70
      const centerDarkness = 85 - tVal * 70;

      const isNearCTA = mouse.x > 40 && mouse.x < 500 && mouse.y > 200 && mouse.y < 450;
      const mouseRadius = isNearCTA ? 210 : 140;
      const mouseForceMultiplier = isNearCTA ? 1.55 : 1.0;

      particles.forEach((p) => {
        if (p.alpha < p.targetAlpha) {
          p.alpha += 0.01;
        }

        if (!prefersReducedMotion) {
          p.x += p.vx;
          // Apply horizontal vector + vertical vector and vertical scroll parallax offset
          p.y += p.vy - (scrollVelocity * p.depth);

          if (mouse.x !== -1000) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < mouseRadius) {
              const force = (mouseRadius - dist) / mouseRadius;
              const angle = Math.atan2(dy, dx);
              const pushStrength = force * 0.8 * p.depth * mouseForceMultiplier;
              p.x += Math.cos(angle) * pushStrength;
              p.y += Math.sin(angle) * pushStrength;
            }
          }

          // Wrap particles vertically on both top and bottom edges (for up and down scroll)
          if (p.y + p.radius * 2 < 0) {
            p.y = height + p.radius * 2;
            p.x = Math.random() * width;
          } else if (p.y - p.radius * 2 > height) {
            p.y = -p.radius * 2;
            p.x = Math.random() * width;
          }
          if (p.x + p.radius * 2 < 0) {
            p.x = width + p.radius * 2;
          }
          if (p.x - p.radius * 2 > width) {
            p.x = -p.radius * 2;
          }
        }

        const cellPulse = prefersReducedMotion
          ? 1.0
          : 1.0 + 0.03 * Math.sin(time * 2 + p.pulseOffset);

        const currentRadius = p.baseRadius * p.depth * globalHeartbeatScale * cellPulse;

        ctx.save();
        ctx.beginPath();

        const grad = ctx.createRadialGradient(p.x, p.y, currentRadius * 0.1, p.x, p.y, currentRadius);
        const outerAlpha = p.alpha * opacityScale;
        const innerAlpha = p.alpha * opacityScale * 0.45;
        const centerAlpha = p.alpha * opacityScale * 0.7;

        grad.addColorStop(0, `hsla(${redHue}, ${saturation}%, ${lightInner}%, ${innerAlpha})`);
        grad.addColorStop(0.55, `hsla(${redHue}, ${saturation}%, ${lightOuter}%, ${outerAlpha})`);
        grad.addColorStop(1, `hsla(${redHue}, ${saturation}%, ${lightOuter}%, 0)`);

        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius * 0.42, 0, Math.PI * 2);
        const innerGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, currentRadius * 0.42);
        innerGrad.addColorStop(0, `hsla(${redHue}, ${saturation}%, ${centerDarkness}%, ${centerAlpha * 0.3})`);
        innerGrad.addColorStop(1, `hsla(${redHue}, ${saturation}%, ${lightInner}%, 0)`);
        ctx.fillStyle = innerGrad;
        ctx.fill();

        ctx.restore();
      });
    };

    const animate = () => {
      if (!isTabVisible || prefersReducedMotion) return;
      drawFrame(Date.now() / 1000);
      animationFrameId = requestAnimationFrame(animate);
    };

    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animationFrameId = requestAnimationFrame(animate);
    }

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState === "visible";
      if (isTabVisible && !prefersReducedMotion) {
        if (!animationFrameId) {
          animationFrameId = requestAnimationFrame(animate);
        }
      } else {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
        drawFrame(0);
      } else {
        if (!animationFrameId && isTabVisible) {
          animationFrameId = requestAnimationFrame(animate);
        }
      }
    };
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [density]);

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden z-0" aria-hidden="true">
      <canvas ref={canvasRef} className="w-full h-full block opacity-85 transition-opacity duration-500" />
    </div>
  );
}
