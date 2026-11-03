"use client";

import React, { useState, useEffect } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";

export const CustomCursor: React.FC = () => {
  const [isMobile, setIsMobile] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig = { stiffness: 450, damping: 28, mass: 0.6 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Check if the user is on a touch device or small screen
    const checkDevice = () => {
      const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
      setIsMobile(mobile);
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Match links, buttons, and custom clickable classes
      const isClickable = target.closest("a, button, .project-btn, .tech-tag, [role='button']");
      if (isClickable) {
        setIsHovered(true);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickable = target.closest("a, button, .project-btn, .tech-tag, [role='button']");
      if (isClickable) {
        setIsHovered(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("mouseout", handleMouseOut);

    return () => {
      window.removeEventListener("resize", checkDevice);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseout", handleMouseOut);
    };
  }, [mouseX, mouseY]);

  if (isMobile) return null;

  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[9999] flex items-center justify-center mix-blend-difference"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: "-50%",
        translateY: "-50%",
      }}
    >
      {/* Dynamic expanding circle */}
      <motion.div
        className="border border-[#ff4d00] rounded-full absolute"
        animate={{
          width: isHovered ? 44 : 20,
          height: isHovered ? 44 : 20,
          borderColor: isHovered ? "#ffffff" : "#ff4d00",
          backgroundColor: isHovered ? "rgba(255, 77, 0, 0.1)" : "rgba(255, 77, 0, 0)",
        }}
        transition={{ type: "spring", stiffness: 350, damping: 20 }}
      />
      
      {/* Central target crosshair */}
      <div className="text-[#ff4d00] font-mono text-xs select-none font-bold">
        +
      </div>
    </motion.div>
  );
};

export default CustomCursor;
