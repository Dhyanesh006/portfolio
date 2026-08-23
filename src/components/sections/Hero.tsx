"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { GithubIcon, LinkedinIcon } from "@/lib/brand-icons";
import { AtSign } from "lucide-react";
import { useTypingAnimation } from "@/hooks/use-typing-animation";
import { TYPING_TEXTS } from "@/lib/data";

const SOCIALS = [
  { name: "GitHub", url: "https://github.com/Dhyanesh006", icon: GithubIcon },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/dhyanesh-v-741738274", icon: LinkedinIcon },
  { name: "Mail", url: "mailto:dhyanesh.vishnu@gmail.com", icon: null, label: "Mail" },
  { name: "ProtonMail", url: "mailto:dhyanesh.v@protonmail.com", icon: AtSign, label: "ProtonMail" },
];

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
  const [particleCount, setParticleCount] = useState(30);
  const [scrollY, setScrollY] = useState(0);
  const [sectionTops, setSectionTops] = useState({ about: 0, contact: 0 });

  useEffect(() => {
    setParticleCount(getParticleCount());

    const updatePositions = () => {
      const about = document.getElementById("about");
      const contact = document.getElementById("contact");
      if (about) setSectionTops((p) => ({ ...p, about: about.offsetTop }));
      if (contact) setSectionTops((p) => ({ ...p, contact: contact.offsetTop }));
    };

    const handleScroll = () => setScrollY(window.scrollY);

    updatePositions();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updatePositions);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updatePositions);
    };
  }, []);

  const particles = useMemo(() => generateParticles(particleCount), [particleCount]);

  const heroHeight = typeof window !== "undefined" ? window.innerHeight : 900;
  const docHeight = typeof document !== "undefined"
    ? document.documentElement.scrollHeight - window.innerHeight
    : 3000;
  const progress = Math.min(scrollY / (heroHeight * 0.6), 1);

  const centerImgOpacity = 1 - progress * 1.5;
  const centerImgScale = 1 - progress * 0.4;
  const rightImgOpacity = progress > 0.3 ? Math.min((progress - 0.3) / 0.35, 1) : 0;

  const appearScale = progress > 0.3 ? Math.min((progress - 0.3) / 0.35, 1) : 0;
  const pageFrac = docHeight > 0 ? scrollY / docHeight : 0;
  const aboutFrac = docHeight > 0 ? sectionTops.about / docHeight : 0.2;
  const contactFrac = docHeight > 0 ? sectionTops.contact / docHeight : 0.8;

  let proximityScale = 1;
  if (pageFrac > aboutFrac && pageFrac < contactFrac) {
    const zoneProgress = (pageFrac - aboutFrac) / (contactFrac - aboutFrac);
    proximityScale = 1 - 0.5 * Math.sin(zoneProgress * Math.PI);
  }
  const rightImgScale = appearScale * proximityScale;

  return (
    <>
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden">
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
          className="absolute w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: "#FFFFFF", top: "10%", left: "10%" }}
          animate={{
            x: [0, 100, -50, 0],
            y: [0, -80, 60, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-80 h-80 rounded-full blur-3xl opacity-15"
          style={{ background: "#CCCCCC", top: "50%", right: "10%" }}
          animate={{
            x: [0, -80, 50, 0],
            y: [0, 60, -40, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <motion.img
          src="/images/profile.jpg"
          alt="Dhyanesh V"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: Math.max(centerImgOpacity, 0), scale: centerImgScale }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="object-contain mx-auto mb-6 mt-8"
          style={{
            width: "clamp(14rem, 55vw, 16rem)",
            height: "clamp(14rem, 55vw, 16rem)",
          }}
        />
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-bold text-gradient mb-4 sm:mb-6"
          style={{ fontSize: "clamp(2rem, 6vw, 4.5rem)" }}
        >
          Dhyanesh V
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="h-10 sm:h-12 flex items-center justify-center mb-6 sm:mb-8"
        >
          <span className="text-[#A3A3A3]" style={{ fontSize: "clamp(1rem, 2.5vw, 1.75rem)" }}>
            {typedText}
          </span>
          <span className="typing-cursor ml-1" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 flex-wrap"
        >
          {SOCIALS.map((s) => (
            <motion.a
              key={s.name}
              href={s.url}
              target={s.url.startsWith("mailto") ? undefined : "_blank"}
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-lg text-sm font-medium text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10 transition-colors min-h-[44px]"
            >
              {s.icon ? <s.icon className="w-4 h-4" /> : <span className="material-symbols-rounded text-[18px]">mail</span>}
              {s.name}
            </motion.a>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2 text-[#A3A3A3]"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-5 h-8 rounded-full border-2 border-[#A3A3A3]/30 flex items-start justify-center p-1">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-1 h-1.5 rounded-full bg-[#FFFFFF]"
            />
          </div>
        </motion.div>
      </motion.div>
    </section>

    <button
      className="fixed z-50 hidden md:block cursor-pointer"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      style={{
        top: "50%",
        right: "clamp(1%, 3vw, 3%)",
        transform: `translateY(-50%) scale(${rightImgScale})`,
        opacity: rightImgOpacity,
        transition: "transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease-out",
      }}
      aria-label="Go to top"
    >
      <div className="bubble-frame">
        <img
          src="/images/profile.jpg"
          alt="Dhyanesh V"
          className="object-contain rounded-full"
          style={{
            width: "clamp(6rem, 10vw, 15rem)",
            height: "clamp(6rem, 10vw, 15rem)",
          }}
        />
        <div className="bubble-tail" />
      </div>
    </button>
  </>
  );
}
