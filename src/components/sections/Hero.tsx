"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import LoadingScreen from "@/components/ui/LoadingScreen";
import ParticlePortrait from "@/components/ui/ParticlePortrait";
import { GithubIcon, LinkedinIcon } from "@/lib/brand-icons";
import { AtSign } from "lucide-react";
import { useTypingAnimation } from "@/hooks/use-typing-animation";
import { TYPING_TEXTS } from "@/lib/data";
import {
  NAME_LETTERS,
  WORDMARK_OUTLINE,
  WORDMARK_STYLE,
} from "@/lib/wordmark";

const SOCIALS = [
  { name: "GitHub", url: "https://github.com/Dhyanesh006", icon: GithubIcon },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/dhyanesh-v-741738274", icon: LinkedinIcon },
  { name: "Mail", url: "mailto:dhyanesh.vishnu@gmail.com", icon: null, label: "Mail" },
  { name: "ProtonMail", url: "mailto:dhyanesh.v@protonmail.com", icon: AtSign, label: "ProtonMail" },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];

function seededRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) % 233280;
  return (x < 0 ? x + 233280 : x) / 233280;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: seededRandom(i * 7 + 1) * 100,
    y: seededRandom(i * 13 + 3) * 100,
    size: seededRandom(i * 3 + 5) * 2 + 1,
    delay: seededRandom(i * 11 + 7) * 3,
    duration: seededRandom(i * 17 + 9) * 3 + 2,
  }));
}

function getParticleCount(): number {
  if (typeof window === "undefined") return 30;
  const w = window.innerWidth;
  if (w < 480) return 10;
  if (w < 768) return 15;
  if (w < 1024) return 30;
  if (w < 1440) return 40;
  return 50;
}

export default function Hero() {
  const typedText = useTypingAnimation(TYPING_TEXTS, 100, 50, 2000);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroNameRef = useRef<HTMLHeadingElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion === true;

  const [particleCount, setParticleCount] = useState(30);
  const [particlesStarted, setParticlesStarted] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const portraitScrollY = useTransform(scrollYProgress, [0, 1], [0, 76]);
  const portraitScrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const nameScrollY = useTransform(scrollYProgress, [0, 1], [0, 124]);
  const compositionOpacity = useTransform(scrollYProgress, [0, 0.4, 1], [1, 0.9, 0.24]);
  const compositionScale = useTransform(scrollYProgress, [0, 1], [1, 0.965]);
  const supportOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.18]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 24, mass: 0.45 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 24, mass: 0.45 });
  const portraitParallaxX = useTransform(smoothX, [-0.5, 0.5], [-15, 15]);
  const portraitParallaxY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const nameParallaxX = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const nameParallaxY = useTransform(smoothY, [-0.5, 0.5], [-4, 4]);

  const particles = useMemo(() => generateParticles(particleCount), [particleCount]);

  useEffect(() => {
    const particleFrame = requestAnimationFrame(() => {
      setParticleCount(getParticleCount());
    });

    const handleResize = () => {
      setParticleCount(getParticleCount());
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(particleFrame);
    };
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (
      !introComplete ||
      reduceMotion ||
      event.pointerType === "touch"
    ) {
      return;
    }
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const intro = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0.01, delay: 0 } : { duration, delay, ease: EASE_OUT };

  return (
    <>
      <section
        ref={heroRef}
        id="hero"
        className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24 pb-28 sm:pt-28 md:pb-24"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
      >
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {particles.map((p) => (
            <div
              key={p.id}
              className="star-particle"
              style={{
                left: `${p.x.toFixed(4)}%`,
                top: `${p.y.toFixed(4)}%`,
                width: `${p.size.toFixed(2)}px`,
                height: `${p.size.toFixed(2)}px`,
                animationDelay: `${p.delay.toFixed(4)}s`,
                animationDuration: `${p.duration.toFixed(4)}s`,
              }}
            />
          ))}

          <motion.div
            className="absolute h-96 w-96 rounded-full opacity-20 blur-3xl"
            style={{ background: "#FFFFFF", top: "10%", left: "10%" }}
            animate={
              reduceMotion ? undefined : { x: [0, 100, -50, 0], y: [0, -80, 60, 0] }
            }
            transition={
              reduceMotion
                ? undefined
                : { duration: 25, repeat: Infinity, ease: "easeInOut" }
            }
          />
          <motion.div
            className="absolute h-80 w-80 rounded-full opacity-15 blur-3xl"
            style={{ background: "#CCCCCC", top: "50%", right: "10%" }}
            animate={
              reduceMotion ? undefined : { x: [0, -80, 50, 0], y: [0, 60, -40, 0] }
            }
            transition={
              reduceMotion
                ? undefined
                : { duration: 20, repeat: Infinity, ease: "easeInOut" }
            }
          />
        </div>

        <div className="relative z-10 flex w-full max-w-[90rem] flex-col items-center px-4">
          <motion.div
            style={{
              opacity: reduceMotion ? 1 : compositionOpacity,
              scale: reduceMotion ? 1 : compositionScale,
            }}
          >
            <div
              className="relative isolate"
              style={{ width: "clamp(14rem, 31vw, 26rem)" }}
            >
              <motion.div
                className="relative z-0"
                style={{
                  y: reduceMotion ? 0 : portraitScrollY,
                  scale: reduceMotion ? 1 : portraitScrollScale,
                }}
              >
                <motion.div
                  style={{
                    x: reduceMotion ? 0 : portraitParallaxX,
                    y: reduceMotion ? 0 : portraitParallaxY,
                  }}
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[2px] bg-[#0A0A0A]">
                    <ParticlePortrait
                      start={particlesStarted}
                      interactive={false}
                      reduceMotion={reduceMotion}
                      staticMode
                    />
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                style={{ y: reduceMotion ? 0 : nameScrollY }}
              >
                <motion.div
                  className="flex-none"
                  style={{
                    x: reduceMotion ? 0 : nameParallaxX,
                    y: reduceMotion ? 0 : nameParallaxY,
                  }}
                >
                  <div className="overflow-hidden py-[0.04em]">
                    <h1
                      ref={heroNameRef}
                      className="block whitespace-nowrap text-center font-bold text-[#FFFFFF]"
                      style={{
                        ...WORDMARK_STYLE,
                        ...WORDMARK_OUTLINE,
                      }}
                      aria-label="Dhyanesh V"
                    >
                      {NAME_LETTERS.map((letter, index) => (
                        <span key={`${letter}-${index}`} className="inline-block">
                          {letter}
                        </span>
                      ))}
                    </h1>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            className="relative z-20 flex flex-col items-center"
            style={{ opacity: reduceMotion ? 1 : supportOpacity }}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={intro(1.05, 0.8)}
              className="mt-8 flex h-10 items-center justify-center sm:mt-10 sm:h-12"
            >
              <span
                className="text-[#A3A3A3]"
                style={{ fontSize: "clamp(1rem, 2.5vw, 1.75rem)" }}
              >
                {typedText}
              </span>
              <span className="typing-cursor ml-1" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={intro(1.18, 0.75)}
              className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6 sm:gap-4"
            >
              {SOCIALS.map((s) => (
                <motion.a
                  key={s.name}
                  href={s.url}
                  target={s.url.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium text-[#A3A3A3] transition-colors hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF] sm:py-2"
                >
                  {s.icon ? (
                    <s.icon className="h-4 w-4" />
                  ) : (
                    <span className="material-symbols-rounded text-[18px]">mail</span>
                  )}
                  {s.name}
                </motion.a>
              ))}
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduceMotion ? { duration: 0.01 } : { delay: 1.65, duration: 0.9 }}
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
        >
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, 8, 0] }}
            transition={
              reduceMotion
                ? undefined
                : { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }
            className="flex flex-col items-center gap-2 text-[#A3A3A3]"
          >
            <span className="text-xs uppercase tracking-widest">Scroll</span>
            <div className="flex h-8 w-5 items-start justify-center rounded-full border-2 border-[#A3A3A3]/30 p-1">
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, 10, 0] }}
                transition={
                  reduceMotion
                    ? undefined
                    : { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }
                className="h-1.5 w-1 rounded-full bg-[#FFFFFF]"
              />
            </div>
          </motion.div>
        </motion.div>
      </section>

      {!introComplete && (
        <LoadingScreen
          targetRef={heroNameRef}
          onParticlesStart={() => setParticlesStarted(true)}
          onComplete={() => setIntroComplete(true)}
          reduceMotion={reduceMotion}
        />
      )}
    </>
  );
}
