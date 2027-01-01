
import { motion } from "motion/react";
import { Sparkles, Orbit, Radar, Activity } from "lucide-react";
import GlobeScene from "./GlobeScene";

interface ExtractionScreenProps {
  companyName: string;
}

const scanningMessages = [
  "Connecting to the digital universe",
  "Mapping competitor presence",
  "Scanning content signals",
  "Preparing intelligence extraction",
];

export default function ExtractionScreen({
  companyName,
}: ExtractionScreenProps) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 text-white">

      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="grid-overlay" />

        <div className="space-particles" />
      </div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute left-0 top-0 z-20 flex w-full items-center gap-3 px-6 py-7 lg:px-12"
      >
        <Orbit size={22} className="text-violet-400" />

        <span className="text-sm font-semibold tracking-[0.22em]">
          CONTENT<span className="text-violet-400">INTELLIGENCE</span>
        </span>
      </motion.header>

      {/* Main content */}
      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center text-center">

        {/* Company heading */}
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1 }}
          className="relative z-20 mb-[-25px]"
        >
          <p className="mb-3 text-[10px] uppercase tracking-[0.5em] text-violet-300">
            Intelligence target identified
          </p>

          <h1 className="company-glow text-3xl font-semibold tracking-tight sm:text-5xl">
            {companyName}
          </h1>
        </motion.div>

        {/* Globe environment */}
        <div className="relative w-full max-w-2xl">

          {/* Orbiting company name */}
          <motion.div
            className="company-orbit"
            animate={{ rotate: 360 }}
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="company-orbit-label">
              {companyName.toUpperCase()} · DIGITAL INTELLIGENCE ·
            </div>
          </motion.div>

          {/* Second orbit */}
          <motion.div
            className="company-orbit company-orbit-two"
            animate={{ rotate: -360 }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="company-orbit-label company-orbit-label-two">
              DISCOVER · ANALYSE · UNDERSTAND ·
            </div>
          </motion.div>

          {/* 3D globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="relative z-10"
          >
            <GlobeScene />
          </motion.div>

          {/* Scanning light */}
          <motion.div
            className="globe-scan-light"
            animate={{
              y: ["-160px", "160px", "-160px"],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Floating signal points */}
          <motion.div
            className="signal-point signal-one"
            animate={{
              scale: [1, 1.8, 1],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          <motion.div
            className="signal-point signal-two"
            animate={{
              scale: [1, 1.6, 1],
              opacity: [0.2, 1, 0.2],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: 0.8,
            }}
          />

        </div>

        {/* Extraction status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="relative z-20 mt-[-10px] flex flex-col items-center"
        >
          <div className="mb-5 flex items-center gap-3">
            <Radar size={17} className="text-violet-400" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.4em] text-violet-300">
              Intelligence engine active
            </span>

            <Activity size={17} className="text-violet-400" />
          </div>

          {/* Animated messages */}
          <div className="relative h-7 overflow-hidden">
            {scanningMessages.map((message, index) => (
              <motion.p
                key={message}
                className="absolute inset-0 whitespace-nowrap text-xs tracking-wide text-white/50"
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: [20, 0, 0, -20],
                }}
                transition={{
                  duration: 3.2,
                  delay: index * 3.2,
                  repeat: Infinity,
                  repeatDelay: scanningMessages.length * 3.2 - 3.2,
                  ease: "easeInOut",
                }}
              >
                {message}
              </motion.p>
            ))}
          </div>

          {/* Animated energy line */}
          <div className="mt-6 h-[2px] w-64 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-violet-400 to-white"
              animate={{ x: [-90, 260] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          <div className="mt-5 flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/30">
            <Sparkles size={12} className="text-violet-400" />
            INITIALISING EXTRACTION EXPERIENCE
          </div>
        </motion.div>

      </div>
    </main>
  );
}
