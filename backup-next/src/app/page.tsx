"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { projects } from "@/data/projects";
import ScrambleText from "@/components/ScrambleText";
import CustomCursor from "@/components/CustomCursor";
import TelemetryDashboard from "@/components/TelemetryDashboard";

// Dynamic imports to ensure WebGL/Canvas components only render client-side
const ThreeBackground = dynamic(() => import("@/components/ThreeBackground"), {
  ssr: false,
});

const Project3DPreview = dynamic(() => import("@/components/Project3DPreview"), {
  ssr: false,
});

export default function Home() {
  const [liveTime, setLiveTime] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // Time stamp tracker
  useEffect(() => {
    const updateTime = () => {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Africa/Nairobi",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setLiveTime(new Intl.DateTimeFormat("en-US", options).format(new Date()) + " EAT");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter categorization definitions
  const categories = ["ALL", "GO / SYSTEMS", "AI / AUTOMATION", "REACT / WEB"];

  const filteredProjects = useMemo(() => {
    if (activeFilter === "ALL") return projects;

    return projects.filter((project) => {
      const tech = project.tech.map((t) => t.toUpperCase());
      const cat = project.category.toUpperCase();

      if (activeFilter === "GO / SYSTEMS") {
        return (
          tech.includes("GO") ||
          tech.includes("ALGORITHMS") ||
          tech.includes("DATA STRUCTURES") ||
          tech.includes("SYSTEMS") ||
          tech.includes("CLI") ||
          tech.includes("ML INTERNALS") ||
          tech.includes("CONCURRENCY") ||
          cat.includes("SYSTEMS") ||
          cat.includes("ALGORITHMS")
        );
      }

      if (activeFilter === "AI / AUTOMATION") {
        return (
          tech.includes("GEMINI AI") ||
          tech.includes("AI/LLM") ||
          tech.includes("PLAYWRIGHT") ||
          tech.includes("AUTOMATION") ||
          tech.includes("SCRAPING") ||
          tech.includes("DATA EXTRACTION") ||
          tech.includes("GEN AI") ||
          cat.includes("AI") ||
          cat.includes("AUTOMATION")
        );
      }

      if (activeFilter === "REACT / WEB") {
        return (
          tech.includes("NEXT.JS") ||
          tech.includes("REACT") ||
          tech.includes("NEXT.JS 14") ||
          tech.includes("NEXT.JS 15") ||
          tech.includes("REACT 19") ||
          tech.includes("TYPESCRIPT") ||
          tech.includes("WORDPRESS") ||
          tech.includes("PHP") ||
          cat.includes("E-COMMERCE") ||
          cat.includes("MANAGEMENT") ||
          cat.includes("WEB") ||
          cat.includes("SaaS")
        );
      }

      return false;
    });
  }, [activeFilter]);

  // Scroll Progress Telemetry Meter
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 });
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    return scrollYProgress.onChange((latest) => {
      setPercent(Math.round(latest * 100));
    });
  }, [scrollYProgress]);

  // Global helper to trigger Three.js canvas CRT glitch effect
  const triggerGlitch = () => {
    window.dispatchEvent(new CustomEvent("glitch-trigger"));
  };

  return (
    <>
      {/* 3D WebGL Canvas Background */}
      <ThreeBackground />

      {/* Screen CRT Line overlays */}
      <div className="noise" aria-hidden="true" />
      <div className="grid-overlay" aria-hidden="true" />

      {/* Custom Snapping crosshair Cursor */}
      <CustomCursor />

      {/* Corner floating HUD Telemetry */}
      <TelemetryDashboard />

      {/* Vertical telemetry progress meter on the side */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-4 font-mono text-[9px] text-[#ff4d00] select-none pointer-events-none">
        <div className="rotate-90 origin-center whitespace-nowrap mb-8 tracking-[0.25em] opacity-55">
          SYS_READOUT // SEC_TELEMETRY
        </div>
        <div className="h-44 w-[1px] bg-white/10 relative">
          <motion.div
            className="absolute top-0 left-0 right-0 bg-[#ff4d00] origin-top"
            style={{ scaleY, height: "100%" }}
          />
        </div>
        <div className="mt-4 font-bold text-[#e0e0e0] border border-[#ff4d00]/30 px-1 bg-black/40">
          {percent.toString().padStart(3, "0")}%
        </div>
      </div>

      {/* Skip Link for Accessibility */}
      <a href="#main-content" className="skip-link">
        SKIP TO MAIN CONTENT
      </a>

      {/* Page Layout */}
      <div className="relative z-10 flex min-h-screen flex-col font-sans text-[#e0e0e0] selection:bg-[#ff4d00] selection:text-[#000]">
        
        {/* Navigation */}
        <nav className="container mx-auto py-8 px-6 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div 
              className="nav-logo font-mono text-lg font-bold tracking-wider text-[#ff4d00] cursor-pointer"
              onMouseEnter={triggerGlitch}
              onClick={triggerGlitch}
            >
              JP_NYUNJA // SYSTEMS ENGINEER
            </div>
            <div className="nav-data font-mono text-xs opacity-60 mt-1 uppercase">
              LOC: KISUMU, KE // LAT: -0.0917° S // LON: 34.7680° E // {liveTime || "LOADING EAT..."}
            </div>
          </div>
          <div className="nav-actions flex flex-wrap gap-4">
            <div className="nav-links font-mono text-sm flex gap-6">
              <a 
                href="#about" 
                className="hover:text-[#ff4d00] transition-colors"
                onMouseEnter={triggerGlitch}
                onClick={triggerGlitch}
              >
                01. ABOUT
              </a>
              <a 
                href="#projects" 
                className="hover:text-[#ff4d00] transition-colors"
                onMouseEnter={triggerGlitch}
                onClick={triggerGlitch}
              >
                02. WORKS
              </a>
              <a 
                href="#education" 
                className="hover:text-[#ff4d00] transition-colors"
                onMouseEnter={triggerGlitch}
                onClick={triggerGlitch}
              >
                03. PATH
              </a>
              <a 
                href="#blog" 
                className="hover:text-[#ff4d00] transition-colors"
                onMouseEnter={triggerGlitch}
                onClick={triggerGlitch}
              >
                04. INSIGHTS
              </a>
              <a 
                href="#contact" 
                className="hover:text-[#ff4d00] transition-colors"
                onMouseEnter={triggerGlitch}
                onClick={triggerGlitch}
              >
                05. TERM
              </a>
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main id="main-content" className="flex-grow">
          
          {/* Hero Section */}
          <section className="hero container mx-auto py-24 px-6 flex flex-col gap-8" aria-labelledby="hero-title">
            <h1 id="hero-title" className="font-sans font-black leading-[0.85] tracking-tighter uppercase select-none">
              <span className="block text-clamp-hero">
                <ScrambleText text="JOHN PAUL" duration={0.8} />
              </span>
              <span className="block outline-text text-clamp-hero">
                <ScrambleText text="NYUNJA" duration={0.8} delay={0.3} />
              </span>
            </h1>
            
            <div className="hero-footer grid grid-cols-1 md:grid-cols-2 mt-10 gap-10">
              <div className="tagline font-mono text-lg max-w-[400px] border-l-2 border-[#ff4d00] pl-4">
                CREATING SECURE, SCALABLE BACKEND SYSTEMS & HIGH-PERFORMANCE WEB EXPERIENCES.
              </div>
              <div className="flex flex-col justify-end gap-2 font-mono text-sm opacity-60">
                <div>[STATUS: ACTIVE_DEVELOPMENT]</div>
                <div>[INTERESTS: GOLANG, MICROSERVICES, AI, CLOUD INFRASTRUCTURE]</div>
              </div>
            </div>
          </section>

          {/* About Section */}
          <motion.section 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8 }}
            className="about-section container mx-auto py-24 px-6 border-t border-white/10" 
            id="about"
            onMouseEnter={triggerGlitch}
          >
            <span className="section-label">ABOUT_ME</span>
            <div className="about-content mt-10">
              <div className="max-w-3xl">
                <h2 className="font-sans text-3xl font-black mb-6">
                  <ScrambleText text="WHO I AM" duration={0.6} />
                </h2>
                <p className="font-mono text-lg leading-relaxed opacity-85">
                  Innovative Software Developer with strong experience designing and deploying scalable web and SaaS solutions.
                  Proven record of building high-performance backends, optimizing APIs, and leading cross-functional development projects.
                </p>
                <p className="font-mono text-lg leading-relaxed opacity-85 mt-6">
                  Passionate about Go microservices, cloud deployment, and mentoring developers to maintain high coding standards.
                  Based in Kisumu, Kenya, building solutions for the next industrial age.
                </p>
              </div>
            </div>
          </motion.section>

          {/* Ticker marquee */}
          <div className="ticker-wrap w-full overflow-hidden bg-[#ff4d00] py-5 border-y-4 border-black -rotate-2 scale-105 my-24 relative z-20">
            <div className="ticker flex whitespace-nowrap">
              <span>GO (GOLANG) // TYPESCRIPT // JAVASCRIPT // REACT // REACT 19 // NEXT.JS // NEXT.JS 15 // RUST // SQLITE3 // MYSQL // POSTGRESQL // WORDPRESS // PHP // DOCKER // NODE.JS // VITE // KAFKA // KUBERNETES // GOOGLE CLOUD // REDIS // TAILWIND CSS // SQL // MICROSERVICES // REST APIS // GITHUB ACTIONS // CI/CD // VERCEL // RENDER // TWILIO // ZOHO // BREVO // WEBSOCKETS // HTML5 // CSS3 // EXPRESSJS // SUPABASE // GIN // GORM // RECHARTS // SHADCN-UI // CHI ROUTER // GEMINI AI</span>
              <span>GO (GOLANG) // TYPESCRIPT // JAVASCRIPT // REACT // REACT 19 // NEXT.JS // NEXT.JS 15 // RUST // SQLITE3 // MYSQL // POSTGRESQL // WORDPRESS // PHP // DOCKER // NODE.JS // VITE // KAFKA // KUBERNETES // GOOGLE CLOUD // REDIS // TAILWIND CSS // SQL // MICROSERVICES // REST APIS // GITHUB ACTIONS // CI/CD // VERCEL // RENDER // TWILIO // ZOHO // BREVO // WEBSOCKETS // HTML5 // CSS3 // EXPRESSJS // SUPABASE // GIN // GORM // RECHARTS // SHADCN-UI // CHI ROUTER // GEMINI AI</span>
            </div>
          </div>

          {/* Projects (Works) Section with sliding-in lock animation */}
          <motion.section 
            initial={{ x: -120, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ type: "spring", stiffness: 60, damping: 15 }}
            className="work-section serrated bg-[#e0e0e0] text-[#0d0d0d] py-24" 
            id="projects" 
            aria-labelledby="projects-title"
            onMouseEnter={triggerGlitch}
          >
            <div className="container mx-auto px-6">
              <h2 id="projects-title" className="section-label bg-[#ff4d00] text-white">
                <ScrambleText text="SELECTED_WORKS_01" duration={0.6} />
              </h2>
              
              {/* Category Filters with sliding orange layout indicator */}
              <div className="flex flex-wrap gap-4 mt-8 font-mono text-xs select-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setActiveFilter(cat);
                      triggerGlitch();
                    }}
                    className="relative px-4 py-2 border border-black/30 hover:border-[#ff4d00] transition-colors uppercase tracking-wider text-black font-black"
                  >
                    <span className="relative z-10">{cat}</span>
                    {activeFilter === cat && (
                      <motion.div
                        layoutId="activeFilterBorder"
                        className="absolute inset-0 border-2 border-[#ff4d00]"
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      />
                    )}
                  </button>
                ))}
              </div>
              
              {/* Project Grid with organic Framer Motion transitions */}
              <motion.div layout className="project-grid mt-16 grid grid-cols-1 md:grid-cols-2 gap-10">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.4 }}
                      key={project.id} 
                      className="project-card relative border border-white/10 bg-black/45 backdrop-blur-md p-1 flex flex-col justify-between overflow-hidden group"
                      onMouseEnter={() => {
                        setHoveredCard(project.id);
                        triggerGlitch();
                      }}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      {/* Laser Line border drawing dynamic SVG on hover */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-current text-[#ff4d00] fill-none z-30" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <motion.rect
                          x="0"
                          y="0"
                          width="100"
                          height="100"
                          pathLength="1"
                          animate={{
                            pathLength: hoveredCard === project.id ? 1 : 0,
                            opacity: hoveredCard === project.id ? 1 : 0,
                          }}
                          transition={{ duration: 0.7, ease: "easeInOut" }}
                          strokeWidth="2.5"
                        />
                      </svg>

                      <div>
                        {/* Conditional rendering: Interactive 3D graphics or static image fallback */}
                        {["02", "03", "08"].includes(project.id) ? (
                          <Project3DPreview projectId={project.id} />
                        ) : (
                          <div className="project-image relative w-full aspect-[3/2] overflow-hidden border-b-4 border-[#ff4d00]">
                            <Image
                              src={project.image}
                              alt={project.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 50vw"
                              className="object-cover grayscale contrast-125 transition-all duration-500 hover:grayscale-0 hover:scale-105"
                              priority={project.id === "01" || project.id === "02"}
                            />
                            <div className="image-overlay absolute inset-0 pointer-events-none" />
                          </div>
                        )}
                        
                        <div className="project-inner p-6 bg-transparent border-none">
                          <div className="project-meta font-mono text-xs text-[#ff4d00] flex justify-between mb-4">
                            <span>{project.id} / {project.category}</span>
                            <span>{project.year}</span>
                          </div>
                          <h3 className="project-title font-sans text-2xl font-black mb-4 border-b border-[#333] pb-2 uppercase tracking-wide text-white">
                            <ScrambleText text={project.title} duration={0.6} />
                          </h3>
                          <p className="project-description font-mono text-sm leading-relaxed opacity-80 min-h-[60px] text-white/95">
                            {project.description}
                          </p>
                          <div className="tech-stack mt-6 flex flex-wrap gap-2">
                            {project.tech.map((techItem) => (
                              <span key={techItem} className="tech-tag font-mono text-[10px] border border-[#ff4d00]/30 hover:border-[#ff4d00] text-[#ff4d00] px-2 py-1 uppercase transition-colors">
                                {techItem}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-6 pt-0">
                        <div className="project-links flex gap-4 mt-4">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="project-btn flex items-center gap-2 border-2 border-[#ff4d00] text-[#ff4d00] font-mono text-xs px-4 py-2 hover:bg-[#ff4d00] hover:text-[#0d0d0d] transition-all"
                            >
                              <span>VIEW LIVE</span>
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zM1 8a7 7 0 0 1 7-7c1.65 0 3.15.57 4.35 1.52L2.52 12.35A6.965 6.965 0 0 1 1 8zm13 0a7 7 0 0 1-7 7 6.965 6.965 0 0 1-4.35-1.52l9.83-9.83A6.965 6.965 0 0 1 14 8z"/>
                              </svg>
                            </a>
                          )}
                          {project.codeUrl && (
                            <a
                              href={project.codeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="project-btn flex items-center gap-2 border-2 border-[#ff4d00] text-[#ff4d00] font-mono text-xs px-4 py-2 hover:bg-[#ff4d00] hover:text-[#0d0d0d] transition-all"
                            >
                              <span>VIEW CODE</span>
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
                              </svg>
                            </a>
                          )}
                        </div>
                        <div className="warning-stripes h-[6px] mt-6" />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.section>

          {/* Capabilities Section */}
          <section className="stack-section container mx-auto py-24 px-6 border-t border-white/10">
            <span className="section-label">SYSTEM_CAPABILITIES</span>
            <div className="stack-list mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 border-none bg-transparent">
              {[
                { title: "LANGUAGES", body: "Go (Golang) / JavaScript / TypeScript / SQL / PHP" },
                { title: "FRAMEWORKS & TOOLS", body: "React / React 19 / Next.js 14/15 / Express.js / Gin / GORM / Docker / Redis / PostgreSQL / MySQL / SQLite / Supabase / Tailwind CSS / shadcn/ui / Vite / WordPress" },
                { title: "ARCHITECTURE", body: "Microservices / REST APIs / Multi-tenant SaaS / MVC / Real-time Systems" },
                { title: "CLOUD & DEVOPS", body: "Render / Vercel / Truehost / GitHub Actions / Docker / Containerization / CI/CD Pipelines" },
                { title: "PRACTICES", body: "CI/CD / API Design / Code Review / Documentation / Agile Development / Performance Optimization" },
                { title: "INTEGRATIONS & AI", body: "Email & SMS (Zoho, Brevo, Twilio) / M-Pesa Payments / Gemini AI / Data Scraping / PDF Parsing / Data Automation" }
              ].map((item, idx) => (
                <motion.div 
                  whileHover={{ y: -6, borderColor: "#ff4d00", backgroundColor: "rgba(255, 77, 0, 0.05)" }}
                  key={idx} 
                  className="stack-item border border-white/10 bg-black/35 backdrop-blur-md p-8 transition-colors duration-300"
                  onMouseEnter={triggerGlitch}
                >
                  <h3 className="font-sans text-xl font-bold mb-4 text-[#ff4d00]">{item.title}</h3>
                  <p className="font-mono text-sm leading-relaxed opacity-90 text-[#e0e0e0]">
                    {item.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Education & Certifications Section */}
          <section className="education-section container mx-auto py-24 px-6 border-t border-white/10" id="education">
            <span className="section-label">EDUCATION_&_CERTIFICATIONS</span>
            <div className="education-content mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <motion.div 
                whileHover={{ y: -6, borderColor: "#ff4d00" }}
                className="education-card primary border-2 border-[#ff4d00] bg-black/45 backdrop-blur-md p-8"
                onMouseEnter={triggerGlitch}
              >
                <div className="education-year font-mono text-[#ff4d00] text-sm mb-2">2021 – PRESENT</div>
                <h3 className="font-sans text-lg font-black mb-4 text-white">SELF-TAUGHT ADVANCED SOFTWARE ENGINEERING</h3>
                <p className="font-mono text-xs opacity-70 mb-4 text-[#ff4d00]">Systems Engineering & AI Integration</p>
                <p className="font-mono text-sm leading-relaxed opacity-90">
                  Extensive focus on distributed systems, compiler design, and AI integration.
                </p>
              </motion.div>
              
              <motion.div 
                whileHover={{ y: -6, borderColor: "#ff4d00" }}
                className="education-card border-2 border-white/10 bg-black/35 backdrop-blur-md p-8"
                onMouseEnter={triggerGlitch}
              >
                <div className="education-year font-mono text-[#ff4d00] text-sm mb-2">2024</div>
                <h3 className="font-sans text-lg font-black mb-4 text-white">KCNA (KUBERNETES AND CLOUD NATIVE ASSOCIATE)</h3>
                <p className="font-mono text-xs opacity-70 mb-4 text-[#ff4d00]">Cloud Native Computing Foundation (CNCF)</p>
                <p className="font-mono text-sm leading-relaxed opacity-90">
                  Professional Certification
                </p>
              </motion.div>

              <motion.div 
                whileHover={{ y: -6, borderColor: "#ff4d00" }}
                className="education-card border-2 border-white/10 bg-black/35 backdrop-blur-md p-8"
                onMouseEnter={triggerGlitch}
              >
                <div className="education-year font-mono text-[#ff4d00] text-sm mb-2">2015</div>
                <h3 className="font-sans text-lg font-black mb-4 text-white">BACHELOR OF SCIENCE (BSC)</h3>
                <p className="font-mono text-xs opacity-70 mb-4 text-[#ff4d00]">Kenyatta University</p>
                <p className="font-mono text-sm leading-relaxed opacity-90">
                  Graduated 2015
                </p>
              </motion.div>

            </div>
          </section>

          {/* Blog / Articles Section */}
          <section className="blog-section container mx-auto py-24 px-6 border-t border-white/10" id="blog">
            <span className="section-label">THOUGHT_LEADERSHIP</span>
            <p className="blog-subtitle font-mono text-[#999] mt-6">Articles and insights on software engineering, architecture, and development practices.</p>

            <div className="blog-content mt-16 flex flex-col gap-6">
              
              <motion.article 
                whileHover={{ y: -6, borderColor: "rgba(255, 77, 0, 0.6)" }}
                className="blog-article featured border border-[#ff4d00]/20 bg-black/45 backdrop-blur-md p-8 relative overflow-hidden group transition-colors"
                onMouseEnter={triggerGlitch}
              >
                <div className="blog-article-header flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-sans text-2xl font-black mb-2 text-white">Building Multi-Tenant SaaS with Go and PostgreSQL</h3>
                    <p className="blog-article-subtitle font-mono text-sm opacity-60">Best practices for designing scalable multi-tenant architectures</p>
                  </div>
                  <span className="blog-read-time font-mono text-sm text-[#ff4d00]">5 min read</span>
                </div>
                <p className="blog-article-excerpt font-mono text-sm opacity-85 mt-6 leading-relaxed">
                  Exploring tenant isolation strategies, database schema design, and security considerations when building enterprise-grade SaaS platforms with GoLang.
                </p>
                <div className="blog-article-footer mt-6">
                  <span className="blog-status font-mono text-xs text-[#ff4d00] border border-[#ff4d00] px-2 py-1">COMING SOON</span>
                </div>
              </motion.article>

              <motion.article 
                whileHover={{ y: -6, borderColor: "rgba(255, 255, 255, 0.3)" }}
                className="blog-article border border-white/10 bg-black/35 backdrop-blur-md p-8 relative overflow-hidden group transition-colors"
                onMouseEnter={triggerGlitch}
              >
                <div className="blog-article-header flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-sans text-2xl font-black mb-2 text-white">Optimizing Go Services with Goroutines and Channels</h3>
                    <p className="blog-article-subtitle font-mono text-sm opacity-60">Practical concurrency patterns for high-performance backends</p>
                  </div>
                  <span className="blog-read-time font-mono text-sm text-[#ff4d00]">7 min read</span>
                </div>
                <p className="blog-article-excerpt font-mono text-sm opacity-85 mt-6 leading-relaxed">
                  {"Deep dive into Go's concurrency model, real-world use cases from optimizing the C4.5 decision tree algorithm, and performance benchmarks."}
                </p>
                <div className="blog-article-footer mt-6">
                  <span className="blog-status font-mono text-xs text-[#ff4d00] border border-[#ff4d00] px-2 py-1">COMING SOON</span>
                </div>
              </motion.article>

              <motion.article 
                whileHover={{ y: -6, borderColor: "rgba(255, 255, 255, 0.3)" }}
                className="blog-article border border-white/10 bg-black/35 backdrop-blur-md p-8 relative overflow-hidden group transition-colors"
                onMouseEnter={triggerGlitch}
              >
                <div className="blog-article-header flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-sans text-2xl font-black mb-2 text-white">From Monolith to Microservices: A Practical Guide</h3>
                    <p className="blog-article-subtitle font-mono text-sm opacity-60">Lessons learned from breaking down complex systems</p>
                  </div>
                  <span className="blog-read-time font-mono text-sm text-[#ff4d00]">8 min read</span>
                </div>
                <p className="blog-article-excerpt font-mono text-sm opacity-85 mt-6 leading-relaxed">
                  A step-by-step approach to decomposing monolithic applications into microservices, including API design, service boundaries, and deployment strategies.
                </p>
                <div className="blog-article-footer mt-6">
                  <span className="blog-status font-mono text-xs text-[#ff4d00] border border-[#ff4d00] px-2 py-1">COMING SOON</span>
                </div>
              </motion.article>

            </div>
          </section>

        </main>

        {/* Footer / Contact */}
        <footer id="contact" role="contentinfo" aria-labelledby="contact-title" className="container mx-auto py-24 px-6 border-t border-white/10 mt-24">
          <div className="footer-content flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
            <h2 id="contact-title" className="font-sans text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none">
              <ScrambleText text="GET IN" duration={0.5} />
              <br />
              <ScrambleText text="TOUCH" duration={0.5} delay={0.2} />
            </h2>
            <address className="footer-contact font-mono text-sm not-italic flex flex-col gap-2 text-left md:text-right">
              <a href="mailto:Nyunja.jp@gmail.com" className="footer-email text-[#ff4d00] hover:underline" aria-label="Email John Paul Nyunja">
                Nyunja.jp@gmail.com
              </a>
              <a href="tel:+254713588004" className="footer-link hover:underline" aria-label="Call John Paul Nyunja">
                +254 713 588004
              </a>
              <a href="https://github.com/nyunja" target="_blank" rel="noopener noreferrer" className="footer-link hover:underline" aria-label="Visit John Paul Nyunja's GitHub profile">
                github.com/nyunja
              </a>
              <a href="https://linkedin.com/in/nyunja" target="_blank" rel="noopener noreferrer" className="footer-link hover:underline" aria-label="Visit John Paul Nyunja's LinkedIn profile">
                linkedin.com/in/nyunja
              </a>
            </address>
          </div>
        </footer>

      </div>
    </>
  );
}
