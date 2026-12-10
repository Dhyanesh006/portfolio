"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ParticlePortraitProps {
  start: boolean;
  interactive: boolean;
  reduceMotion: boolean;
  staticMode?: boolean;
}

interface Particle {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  zStart: number;
  delay: number;
  seed: number;
  bucket: number;
}

const BUCKETS = [
  { alpha: 0.1, size: 1.2 },
  { alpha: 0.16, size: 1.3 },
  { alpha: 0.24, size: 1.4 },
  { alpha: 0.38, size: 1.55 },
  { alpha: 0.62, size: 1.7 },
  { alpha: 0.95, size: 1.9 },
];

const BUCKET_COUNT = BUCKETS.length;

function bucketForLuminance(value: number) {
  if (value < 45) return 0;
  if (value < 90) return 1;
  if (value < 140) return 2;
  if (value < 190) return 3;
  if (value < 230) return 4;
  return 5;
}

export default function ParticlePortrait({
  start,
  interactive,
  reduceMotion,
  staticMode = false,
}: ParticlePortraitProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const startRef = useRef(start);
  const interactiveRef = useRef(interactive);
  const staticModeRef = useRef(staticMode);

  useEffect(() => {
    startRef.current = start;
  }, [start]);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    staticModeRef.current = staticMode;
  }, [staticMode]);

  useEffect(() => {
    if (reduceMotion) return;

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let disposed = false;
    let animationFrame = 0;
    let resizeFrame = 0;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let startTime: number | null = null;
    let staticRendered = false;
    let particles: Particle[] = [];
    let buckets: Particle[][] = [];
    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;
    let scrollTarget = 0;
    let dispersion = 0;
    let visible = true;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const image = new window.Image();
    image.decoding = "async";
    image.src = "/images/profile.jpg";

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const perspective = 320;
      const centerX = width / 2;
      const centerY = height / 2;

      for (let bucket = 0; bucket < BUCKET_COUNT; bucket += 1) {
        const config = BUCKETS[bucket];
        const group = buckets[bucket];
        if (!group || group.length === 0) continue;
        context.fillStyle = `rgba(255, 255, 255, ${config.alpha})`;
        const baseSize = config.size;

        for (let index = 0; index < group.length; index += 1) {
          const particle = group[index];
          const depthScale =
            perspective /
            (perspective + Math.max(-40, particle.z));
          const size = baseSize * depthScale;
          const drawX =
            centerX + (particle.x - centerX) * depthScale;
          const drawY =
            centerY + (particle.y - centerY) * depthScale;

          if (
            drawX < -size ||
            drawY < -size ||
            drawX > width + size ||
            drawY > height + size
          ) {
            continue;
          }
          context.fillRect(drawX, drawY, size, size);
        }
      }
    };

    const spawn = (formed: boolean) => {
      const centerX = width / 2;
      const centerY = height / 2;
      const spread = Math.max(width, height);

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        if (formed) {
          particle.x = particle.tx;
          particle.y = particle.ty;
          particle.z = 0;
          particle.vx = 0;
          particle.vy = 0;
          continue;
        }

        const angle = Math.random() * Math.PI * 2;
        const radius = spread * (0.58 + Math.random() * 0.42);
        particle.x = centerX + Math.cos(angle) * radius;
        particle.y = centerY + Math.sin(angle) * radius;
        particle.z = particle.zStart;
        particle.vx = (Math.random() - 0.5) * 0.8;
        particle.vy = (Math.random() - 0.5) * 0.8;
      }
    };

    const buildParticles = (formed: boolean) => {
      try {
        if (!image.naturalWidth || !image.naturalHeight) return false;
        const rect = wrap.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return false;

        width = rect.width;
        height = rect.height;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        context.setTransform(dpr, 0, 0, dpr, 0, 0);

        const maxParticles =
          width < 260 ? 9000 : width < 340 ? 14000 : width < 420 ? 19000 : 24000;
        const step = Math.max(2.9, Math.sqrt((width * height) / maxParticles));
        const cols = Math.max(28, Math.round(width / step));
        const rows = Math.max(36, Math.round(height / step));

        const sampleCanvas = document.createElement("canvas");
        sampleCanvas.width = cols;
        sampleCanvas.height = rows;
        const sampleContext = sampleCanvas.getContext("2d", {
          willReadFrequently: true,
        });
        if (!sampleContext) return false;

        const coverScale = Math.max(
          cols / image.naturalWidth,
          rows / image.naturalHeight
        );
        const sourceWidth = cols / coverScale;
        const sourceHeight = rows / coverScale;
        const sourceX = (image.naturalWidth - sourceWidth) / 2;
        const sourceY = (image.naturalHeight - sourceHeight) / 2;

        sampleContext.imageSmoothingEnabled = true;
        sampleContext.drawImage(
          image,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0,
          0,
          cols,
          rows
        );

        const data = sampleContext.getImageData(0, 0, cols, rows).data;
        const dark = new Uint8Array(cols * rows);
        const outer = new Uint8Array(cols * rows);
        const luminance = new Uint8Array(cols * rows);

        for (let index = 0; index < cols * rows; index += 1) {
          const offset = index * 4;
          const value = Math.round(
            data[offset] * 0.2126 +
              data[offset + 1] * 0.7152 +
              data[offset + 2] * 0.0722
          );
          luminance[index] = value;
          if (value < 88) dark[index] = 1;
        }

        // Flood-fill the dark area connected to the image border so the outer
        // black frame is not turned into glowing particles.
        const queue: number[] = [];
        const visit = (index: number) => {
          if (dark[index] && !outer[index]) {
            outer[index] = 1;
            queue.push(index);
          }
        };
        for (let x = 0; x < cols; x += 1) {
          visit(x);
          visit((rows - 1) * cols + x);
        }
        for (let y = 0; y < rows; y += 1) {
          visit(y * cols);
          visit(y * cols + cols - 1);
        }
        for (let head = 0; head < queue.length; head += 1) {
          const index = queue[head];
          const x = index % cols;
          const y = Math.floor(index / cols);
          if (x > 0) visit(index - 1);
          if (x < cols - 1) visit(index + 1);
          if (y > 0) visit(index - cols);
          if (y < rows - 1) visit(index + cols);
        }

        const nextParticles: Particle[] = [];
        const nextBuckets: Particle[][] = Array.from(
          { length: BUCKET_COUNT },
          () => []
        );
        const cellWidth = width / cols;
        const cellHeight = height / rows;

        for (let y = 0; y < rows; y += 1) {
          for (let x = 0; x < cols; x += 1) {
            const index = y * cols + x;
            if (outer[index]) continue;
            const value = luminance[index];
            const bucket = bucketForLuminance(value);
            const jitterX = (Math.random() - 0.5) * 0.7;
            const jitterY = (Math.random() - 0.5) * 0.7;
            const particle: Particle = {
              tx: (x + 0.5) * cellWidth + jitterX,
              ty: (y + 0.5) * cellHeight + jitterY,
              x: 0,
              y: 0,
              vx: 0,
              vy: 0,
              z: 0,
              zStart: 110 + Math.random() * 300,
              delay: Math.random() * 0.35,
              seed: Math.random() * 1000,
              bucket,
            };
            nextParticles.push(particle);
            nextBuckets[bucket].push(particle);
          }
        }

        particles = nextParticles;
        buckets = nextBuckets;
        staticRendered = false;
        spawn(formed);
        if (formed) {
          startTime = performance.now() - 6000;
        }
        draw();
        return true;
      } catch {
        return false;
      }
    };

    const update = (now: number) => {
      if (disposed) return;
      animationFrame = requestAnimationFrame(update);
      if (!visible) {
        lastFrame = now;
        return;
      }

      if (startRef.current && startTime === null && particles.length > 0) {
        startTime = now;
      }

      const dt = Math.min(now - (lastFrame || now), 34);
      lastFrame = now;
      const frameScale = Math.max(dt / 16.6667, 0.01);
      const time = now / 1000;
      const started = startTime !== null;
      const elapsed = started ? (now - (startTime as number)) / 1000 : 0;
      const isStatic = staticModeRef.current;

      scrollTarget = isStatic
        ? 0
        : Math.min(
            Math.max(window.scrollY, 0) /
              Math.max(window.innerHeight * 0.9, 1),
            1
          );
      dispersion += (scrollTarget - dispersion) * 0.05 * frameScale;

      if (!started) {
        return;
      }

      if (isStatic && elapsed > 2) {
        if (!staticRendered) {
          for (let index = 0; index < particles.length; index += 1) {
            const particle = particles[index];
            particle.x = particle.tx;
            particle.y = particle.ty;
            particle.z = 0;
            particle.vx = 0;
            particle.vy = 0;
          }
          staticRendered = true;
          setShowOriginal(true);
          draw();
        }
        return;
      }

      const centerX = width / 2;
      const centerY = height / 2;
      const repulsionRadius = Math.min(110, Math.max(64, width * 0.24));
      const repulsionRadiusSq = repulsionRadius * repulsionRadius;
      const allFormed = elapsed > 1.75;
      const dampingFactor = Math.pow(0.9, frameScale);
      const idleX = allFormed && !isStatic ? Math.sin(time * 0.55) * 0.45 : 0;
      const idleY = allFormed && !isStatic ? Math.cos(time * 0.47) * 0.35 : 0;

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        let pull: number;
        let turbulenceX = 0;
        let turbulenceY = 0;

        if (allFormed) {
          pull = 0.09;
        } else {
          const local = Math.max(
            0,
            Math.min(1, (elapsed - particle.delay) / 1.35)
          );
          pull = 0.012 + 0.078 * local;
          const turbulence = (1 - local) * 0.34;
          if (turbulence > 0.001) {
            turbulenceX =
              Math.sin(
                time * 1.6 + particle.seed * 9.1 + particle.ty * 0.055
              ) * turbulence;
            turbulenceY =
              Math.cos(
                time * 1.35 + particle.seed * 7.7 + particle.tx * 0.045
              ) * turbulence;
          }
        }

        const disperseX =
          (particle.tx - centerX) * dispersion * 0.16 +
          Math.sin(particle.seed * 2.3) * dispersion * 7;
        const disperseY =
          (particle.ty - centerY) * dispersion * 0.12 +
          Math.cos(particle.seed * 1.7) * dispersion * 6;
        const targetX = particle.tx + idleX + disperseX;
        const targetY = particle.ty + idleY + disperseY;

        const depthProgress = allFormed
          ? 1
          : Math.max(
              0,
              Math.min(1, (elapsed - particle.delay) / 1.35)
            );
        particle.z =
          particle.zStart * (1 - depthProgress * depthProgress);

        let ax = (targetX - particle.x) * pull + turbulenceX;
        let ay = (targetY - particle.y) * pull + turbulenceY;

        if (
          !isStatic &&
          interactiveRef.current &&
          !coarsePointer &&
          pointerActive
        ) {
          const dx = particle.x - pointerX;
          const dy = particle.y - pointerY;
          const distanceSq = dx * dx + dy * dy;
          if (distanceSq < repulsionRadiusSq && distanceSq > 0.01) {
            const distance = Math.sqrt(distanceSq);
            const force = 1 - distance / repulsionRadius;
            const strength = force * force * 2.2;
            ax += (dx / distance) * strength;
            ay += (dy / distance) * strength;
          }
        }

        particle.vx = (particle.vx + ax * frameScale) * dampingFactor;
        particle.vy = (particle.vy + ay * frameScale) * dampingFactor;
        particle.x += particle.vx * frameScale;
        particle.y += particle.vy * frameScale;
      }

      draw();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        event.pointerType === "touch" ||
        coarsePointer ||
        !interactiveRef.current
      ) {
        pointerActive = false;
        return;
      }
      const rect = wrap.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointerActive = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (pointerActive) {
        pointerX = x;
        pointerY = y;
      }
    };

    const clearPointer = () => {
      pointerActive = false;
    };

    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        if (disposed) return;
        const ok = buildParticles(startTime !== null);
        setCanvasReady(ok);
      });
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "160px" }
    );

    const boot = () => {
      if (disposed) return;
      resizeObserver.observe(wrap);
      intersectionObserver.observe(wrap);
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("pointerleave", clearPointer);
      window.addEventListener("blur", clearPointer);
      const ok = buildParticles(false);
      setCanvasReady(ok);
      animationFrame = requestAnimationFrame(update);
    };

    const handleImageLoad = () => {
      if (!disposed) boot();
    };

    const handleImageError = () => {
      // The static portrait remains visible as the fallback.
    };

    image.addEventListener("load", handleImageLoad);
    image.addEventListener("error", handleImageError);
    if (image.complete && image.naturalWidth > 0) {
      boot();
    } else {
      image.src = "/images/profile.jpg";
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      cancelAnimationFrame(resizeFrame);
      image.removeEventListener("load", handleImageLoad);
      image.removeEventListener("error", handleImageError);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
    };
  }, [reduceMotion]);

  const showOriginalImage = reduceMotion || !canvasReady || showOriginal;

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden bg-[#0A0A0A]">
      <Image
        src="/images/profile.jpg"
        alt="Portrait of Dhyanesh V"
        fill
        loading="eager"
        fetchPriority="high"
        sizes="(max-width: 480px) 58vw, (max-width: 1024px) 31vw, 26rem"
        className="object-cover object-center transition-opacity duration-700"
        style={{ opacity: showOriginalImage ? 1 : 0 }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700"
        style={{ opacity: showOriginalImage ? 0 : 1 }}
      />
    </div>
  );
}
