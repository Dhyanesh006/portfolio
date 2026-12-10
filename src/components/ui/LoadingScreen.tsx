"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  NAME_LETTERS,
  WORDMARK_OUTLINE,
  WORDMARK_START_TRACKING,
  WORDMARK_STYLE,
  WORDMARK_TRACKING,
} from "@/lib/wordmark";

interface LoadingScreenProps {
  targetRef: React.RefObject<HTMLHeadingElement | null>;
  onParticlesStart: () => void;
  onComplete: () => void;
  reduceMotion: boolean;
}

const LETTER_DIRECTIONS = [
  { x: -0.6, y: -0.24, rotate: -16, scale: 0.58, blur: 13 },
  { x: 0.48, y: -0.38, rotate: 14, scale: 1.18, blur: 11 },
  { x: -0.34, y: 0.38, rotate: -10, scale: 0.72, blur: 12 },
  { x: 0.58, y: 0.27, rotate: 18, scale: 0.64, blur: 14 },
  { x: -0.55, y: 0.34, rotate: 12, scale: 1.14, blur: 10 },
  { x: 0.35, y: -0.42, rotate: -15, scale: 0.78, blur: 12 },
  { x: -0.46, y: -0.38, rotate: 10, scale: 1.08, blur: 11 },
  { x: 0.62, y: 0.2, rotate: -12, scale: 0.6, blur: 13 },
];

export default function LoadingScreen({
  targetRef,
  onParticlesStart,
  onComplete,
  reduceMotion,
}: LoadingScreenProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<Array<HTMLSpanElement | null>>([]);
  const onParticlesStartRef = useRef(onParticlesStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onParticlesStartRef.current = onParticlesStart;
  }, [onParticlesStart]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const overlay = overlayRef.current;
    const bg = bgRef.current;
    const word = wordRef.current;
    const mark = markRef.current;
    const target = targetRef.current;
    const letters = lettersRef.current.filter(
      (letter): letter is HTMLSpanElement => letter !== null
    );

    if (!overlay || !bg || !word || !mark || !target || letters.length === 0) {
      onParticlesStartRef.current();
      onCompleteRef.current();
      return;
    }

    let cancelled = false;
    let finished = false;
    let timeline: gsap.core.Timeline | null = null;
    let expansionTween: gsap.core.Tween | null = null;
    let failsafeTimer = 0;
    let resizeTimer = 0;
    const previousOverflow = document.body.style.overflow;
    const previousTargetOpacity = target.style.opacity;
    const rootStyle = document.documentElement.style;
    const previousGutter = rootStyle.getPropertyValue("scrollbar-gutter");

    const showTarget = () => {
      target.style.opacity = "1";
    };

    const restoreScroll = () => {
      document.body.style.overflow = previousOverflow;
      if (previousGutter) {
        rootStyle.setProperty("scrollbar-gutter", previousGutter);
      } else {
        rootStyle.removeProperty("scrollbar-gutter");
      }
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(failsafeTimer);
      showTarget();
      restoreScroll();
      onParticlesStartRef.current();
      onCompleteRef.current();
    };

    try {
      rootStyle.setProperty("scrollbar-gutter", "stable");
      document.body.style.overflow = "hidden";
      if (window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
      target.style.opacity = "0";
    } catch {
      finish();
      return;
    }

    try {
      gsap.set(word, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 0,
        transformOrigin: "50% 50%",
        force3D: true,
      });
      gsap.set(letters, { opacity: 0 });
      gsap.set(bg, { opacity: 1 });

      mark.style.letterSpacing = WORDMARK_TRACKING;
      const naturalWidth = Math.max(word.getBoundingClientRect().width, 1);
      mark.style.letterSpacing = WORDMARK_START_TRACKING;
      const desiredWidth = Math.min(window.innerWidth * 0.72, 760);
      const initialScale = Math.min(
        0.82,
        Math.max(0.44, desiredWidth / naturalWidth)
      );

      if (reduceMotion) {
        const targetRect = target.getBoundingClientRect();
        const targetX =
          targetRect.left + targetRect.width / 2 - window.innerWidth / 2;
        const targetY =
          targetRect.top + targetRect.height / 2 - window.innerHeight / 2;

        gsap.set(word, {
          scale: 1,
          x: targetX,
          y: targetY,
          opacity: 1,
        });
        gsap.set(mark, { letterSpacing: WORDMARK_TRACKING });
        gsap.set(letters, {
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
        });

        onParticlesStartRef.current();
        timeline = gsap.timeline({ onComplete: finish });
        timeline.call(showTarget, [], 0.35);
        timeline.to(bg, { opacity: 0, duration: 0.24, ease: "power2.out" }, 0.35);
        timeline.to(
          word,
          { opacity: 0, duration: 0.2, ease: "power2.out" },
          0.35
        );
        return;
      }

      gsap.set(word, {
        scale: initialScale,
        opacity: 1,
      });

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      timeline = gsap.timeline({
        defaults: { ease: "power4.out" },
        onComplete: finish,
      });

      timeline.fromTo(
        letters,
        {
          x: (index: number) => LETTER_DIRECTIONS[index].x * vw,
          y: (index: number) => LETTER_DIRECTIONS[index].y * vh,
          rotate: (index: number) => LETTER_DIRECTIONS[index].rotate,
          scale: (index: number) => LETTER_DIRECTIONS[index].scale,
          filter: (index: number) =>
            `blur(${LETTER_DIRECTIONS[index].blur}px)`,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          filter: "blur(0px)",
          opacity: 1,
          duration: 0.92,
          stagger: { each: 0.06, from: "random" },
          ease: "back.out(1.15)",
        },
        0
      );

      timeline.fromTo(
        mark,
        { letterSpacing: WORDMARK_START_TRACKING },
        {
          letterSpacing: WORDMARK_TRACKING,
          duration: 1.2,
          ease: "power3.inOut",
        },
        0.08
      );

      timeline.call(() => onParticlesStartRef.current(), [], 1.8);

      timeline.call(
        () => {
          const targetRect = target.getBoundingClientRect();
          const targetX =
            targetRect.left + targetRect.width / 2 - window.innerWidth / 2;
          const targetY =
            targetRect.top + targetRect.height / 2 - window.innerHeight / 2;

          expansionTween?.kill();
          expansionTween = gsap.to(word, {
            x: targetX,
            y: targetY,
            scale: 1,
            duration: 1.1,
            ease: "power4.inOut",
          });
        },
        [],
        1.7
      );

      timeline.to(
        bg,
        { opacity: 0, duration: 0.55, ease: "power2.inOut" },
        2.3
      );

      timeline.call(showTarget, [], 2.79);

      timeline.to(
        word,
        { opacity: 0, duration: 0.22, ease: "power2.out" },
        2.8
      );
    } catch {
      finish();
    }

    failsafeTimer = window.setTimeout(finish, 6500);

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!cancelled) finish();
      }, 400);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      timeline?.kill();
      expansionTween?.kill();
      restoreScroll();
      if (!finished) {
        target.style.opacity = previousTargetOpacity;
      }
    };
  }, [reduceMotion, targetRef]);

  return (
    <div
      ref={overlayRef}
      id="cinematic-loader"
      className="fixed inset-0 z-[10000] overflow-hidden"
      aria-hidden="true"
    >
      <style>{`
        @keyframes cinematic-loader-failsafe {
          to { opacity: 0; visibility: hidden; }
        }
        #cinematic-loader {
          animation: cinematic-loader-failsafe 0.6s ease 8s forwards;
        }
      `}</style>
      <div ref={bgRef} className="absolute inset-0 bg-[#000000]" />
      <div className="relative flex h-full w-full items-center justify-center">
        <div ref={wordRef} className="will-change-transform" style={{ opacity: 0 }}>
          <div
            ref={markRef}
            className="block whitespace-nowrap text-center font-bold text-[#FFFFFF]"
            style={{
              ...WORDMARK_STYLE,
              ...WORDMARK_OUTLINE,
              letterSpacing: WORDMARK_START_TRACKING,
            }}
          >
            {NAME_LETTERS.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                ref={(element) => {
                  lettersRef.current[index] = element;
                }}
                className="inline-block will-change-transform"
                style={{ opacity: 0 }}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>
      </div>
      <noscript>
        <style>{`#cinematic-loader{display:none!important}`}</style>
      </noscript>
    </div>
  );
}
