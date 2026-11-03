"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";

interface ScrambleTextProps {
  text: string;
  delay?: number;
  duration?: number;
  className?: string;
}

const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=_?/\\";

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  delay = 0,
  duration = 1,
  className = "",
}) => {
  const [displayText, setDisplayText] = useState("");
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    let start: number | null = null;

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / (duration * 1000), 1);
      
      const revealIndex = Math.floor(progress * text.length);

      const nextText = text
        .split("")
        .map((char, index) => {
          if (char === " ") return " ";
          if (index < revealIndex) return text[index];
          if (Math.random() < 0.28) {
            return chars[Math.floor(Math.random() * chars.length)];
          }
          return text[index];
        })
        .join("");

      setDisplayText(nextText);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayText(text);
      }
    };

    const timeout = setTimeout(() => {
      requestAnimationFrame(animate);
    }, delay * 1000);

    return () => clearTimeout(timeout);
  }, [isInView, text, delay, duration]);

  // Fallback to empty text until in view, then animate
  return (
    <motion.span ref={ref} className={className}>
      {displayText || text.replace(/./g, (char) => (char === " " ? " " : "_"))}
    </motion.span>
  );
};
export default ScrambleText;
