"use client";

import React, { useState, useEffect } from "react";

export const TelemetryDashboard: React.FC = () => {
  const [browser, setBrowser] = useState("UNKNOWN_SYS");
  const [latency, setLatency] = useState(32);
  const [mouseVelocity, setMouseVelocity] = useState(0);
  const [uptime, setUptime] = useState(0);

  // 1. Detect Host browser type
  useEffect(() => {
    const ua = navigator.userAgent;
    let name = "GENERIC_WEB_AGENT";
    if (ua.includes("Firefox")) {
      name = "FIREFOX_OS";
    } else if (ua.includes("Chrome") && !ua.includes("Edg")) {
      name = "CHROME_CORE";
    } else if (ua.includes("Safari") && !ua.includes("Chrome")) {
      name = "SAFARI_SYS";
    } else if (ua.includes("Edg")) {
      name = "MS_EDGE_SYS";
    }
    setBrowser(name);
  }, []);

  // 2. Ticker for page uptime (session duration)
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      setUptime(Date.now() - startTime);
    }, 100); // 10fps uptime updates
    return () => clearInterval(interval);
  }, []);

  // 3. Simulating local network latency fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency((prev) => {
        const delta = Math.floor(Math.random() * 11) - 5; // -5 to +5 change
        const next = prev + delta;
        return Math.max(15, Math.min(95, next));
      });
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  // 4. Calculate real-time cursor velocity
  useEffect(() => {
    let lastX = 0;
    let lastY = 0;
    let lastTime = Date.now();

    const trackSpeed = (e: MouseEvent) => {
      const now = Date.now();
      const dt = now - lastTime;
      if (dt > 60) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Speed in pixels per second
        const velocity = Math.round((distance / dt) * 1000);
        setMouseVelocity(velocity);

        lastX = e.clientX;
        lastY = e.clientY;
        lastTime = now;
      }
    };

    window.addEventListener("mousemove", trackSpeed);
    return () => window.removeEventListener("mousemove", trackSpeed);
  }, []);

  // Helper to format uptime as hh:mm:ss.d
  const formatUptime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const decisecond = Math.floor((ms % 1000) / 100);

    const pad = (val: number) => val.toString().padStart(2, "0");
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${decisecond}`;
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 bg-black/85 border border-[#ff4d00]/30 p-4 font-mono text-[10px] text-[#ff4d00] flex flex-col gap-1 tracking-wider shadow-lg max-w-[210px] select-none pointer-events-none rounded-none">
      <div className="border-b border-[#ff4d00]/40 pb-1 mb-1 font-bold text-[#e0e0e0] flex justify-between items-center">
        <span>CONSOLE_HUD v2.0</span>
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff4d00] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff4d00]"></span>
        </span>
      </div>
      <div>AGENT_OS: {browser}</div>
      <div>NET_PING: {latency}ms</div>
      <div>PTR_SPEED: {mouseVelocity}px/s</div>
      <div>SYS_UPTIME: {formatUptime(uptime)}</div>
    </div>
  );
};

export default TelemetryDashboard;
