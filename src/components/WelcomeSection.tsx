import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Calendar, Activity, Zap, Compass } from 'lucide-react';
import { audioSystem } from './AudioEngine';

interface WelcomeSectionProps {
  scrollProgress: number;
}

export default function WelcomeSection({ scrollProgress }: WelcomeSectionProps) {
  const [signalGreen, setSignalGreen] = useState(false);
  const [scatterBirds, setScatterBirds] = useState(false);

  // Trigger bird scatter on signal flip
  const triggerSignalSwitch = () => {
    setSignalGreen(!signalGreen);
    audioSystem.playPlatformChime(); // Platform chime chime
    setScatterBirds(true);
    setTimeout(() => {
      setScatterBirds(false);
    }, 4000);
  };

  return (
    <section 
      id="welcome-section-root" 
      className="relative w-full min-h-[90vh] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden flex flex-col items-center justify-center py-16 px-6"
    >
      {/* Background Starry & Atmospheric Space */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-transparent to-transparent" />
      
      {/* 2.1 SLOW DRIFTING SKY CLOUDS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ x: ['-20%', '100%'] }}
          transition={{ repeat: Infinity, duration: 65, ease: 'linear' }}
          className="absolute top-10 left-0 w-80 h-32 bg-slate-300/5 blur-[90px] rounded-full"
        />
        <motion.div
          animate={{ x: ['100%', '-20%'] }}
          transition={{ repeat: Infinity, duration: 80, ease: 'linear' }}
          className="absolute top-36 right-0 w-96 h-40 bg-blue-500/5 blur-[120px] rounded-full"
        />
      </div>

      {/* 2.2 PASSING BIRD FLOCKS (Animated SVG Scatter) */}
      <div className="absolute inset-x-0 top-1/4 h-32 overflow-hidden pointer-events-none">
        <AnimatePresence>
          {(scatterBirds || Math.random() < 0.25) && (
            <motion.div
              initial={{ x: '-15%', y: '60%', scale: 0.6, opacity: 0 }}
              animate={{ x: '115%', y: '10%', scale: 1.1, opacity: 0.7 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 4.5, ease: 'easeInOut' }}
              className="absolute w-64 h-24 flex gap-4"
            >
              {[1, 2, 3, 4, 5].map(id => (
                <div
                  key={`bird-${id}`}
                  className="w-4 h-3 text-slate-500 fill-current ml-2"
                  style={{
                    transform: `translateY(${Math.sin(id) * 15}px) scale(${0.8 + (id * 0.05)})`,
                  }}
                >
                  <svg viewBox="0 0 24 24" className="animate-bounce" style={{ animationDuration: `${0.4 + id * 0.1}s` }}>
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-4c0-.28.22-.5.5-.5s.5.22.5.5v4zm0-6.5c0-.28-.22-.5-.5-.5s-.5.22-.5.5v-1c0-.28.22-.5.5-.5s.5.22.5.5v1z" className="hidden" />
                    <path d="M2,12 C4,10 6,10 8,12 C10,14 12,14 14,12 C16,10 18,10 20,12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Core Welcome Callouts */}
      <div className="relative max-w-4xl w-full z-10 flex flex-col md:flex-row items-center justify-between gap-12">
        
        {/* LEFT COLUMN: Majestic Board Announcements */}
        <div className="flex-1 text-left">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-red-950/40 border border-red-500/30 text-red-500 font-mono text-[9px] uppercase tracking-widest mb-6"
          >
            <Zap size={10} className="animate-pulse" /> Indian Railways Fan Pride
          </motion.div>

          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0 }}
            className="text-3xl md:text-5xl font-extrabold text-white tracking-tight uppercase leading-[1.1] mb-6"
          >
            Dedicated To The <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 to-amber-500 font-display">
              Biggest Railway Fan
            </span>
          </motion.h2>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6 font-sans">
            Every heavy diesel generator roar, every pneumatic hiss of the double-headed WAP class engines, and every visual thrill of sub-continent trains racing across bridges—this portfolio is custom engineered for Madhu's brother. It frames his deep love and his outstanding YouTube trainspotting videos inside a physical cinema hub.
          </p>

          {/* Bullet achievements badges */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="text-yellow-500 w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white text-xs font-bold font-mono tracking-wide uppercase">WAP-7 & WAG-9</h4>
                <p className="text-slate-400 text-[10px]">Traction speed specs</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Activity className="text-red-500 w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white text-xs font-bold font-mono tracking-wide uppercase">Real sound rumbles</h4>
                <p className="text-slate-400 text-[10px]">Dual-tone brass whistles</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive platform signal block */}
        <div className="w-full md:w-80 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative w-full p-6 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col items-center shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
          >
            {/* The Vintage platform board header */}
            <div className="absolute top-0 inset-x-0 h-6 bg-red-950 rounded-t-2xl border-b border-red-800/40 flex items-center justify-center">
              <span className="font-mono text-[8px] uppercase tracking-widest text-red-400">
                STATION SIGNALS: CABIN B
              </span>
            </div>

            {/* Visual Red/Green Signal Headlight Assembly */}
            <div className="w-16 h-40 bg-zinc-950 rounded-full border-4 border-zinc-800 flex flex-col items-center justify-around py-4 mt-6 mb-8 shadow-inner relative">
              {/* Hood shields on lamps to look realistic */}
              <div className="absolute inset-x-0 w-8 h-3 bg-zinc-800 rounded-t-full top-2 opacity-80" />
              <div className="absolute inset-x-0 w-8 h-3 bg-zinc-800 rounded-t-full bottom-22 opacity-80" />

              {/* Red Light Indicator */}
              <motion.div
                animate={{ 
                  opacity: !signalGreen ? [0.6, 1.0, 0.6] : 0.15,
                  scale: !signalGreen ? 1.05 : 0.95,
                  boxShadow: !signalGreen ? "0 0 25px rgba(239, 68, 68, 0.8)" : "none" 
                }}
                transition={{ repeat: Infinity, duration: !signalGreen ? 1.2 : 0 }}
                className="w-10 h-10 rounded-full bg-red-500 border border-red-700 cursor-pointer"
                onClick={triggerSignalSwitch}
              />

              {/* Green Light Indicator */}
              <motion.div
                animate={{ 
                  opacity: signalGreen ? [1.0, 0.7, 1.0] : 0.15,
                  scale: signalGreen ? 1.05 : 0.95,
                  boxShadow: signalGreen ? "0 0 25px rgba(34, 197, 94, 0.8)" : "none" 
                }}
                transition={{ repeat: Infinity, duration: signalGreen ? 1.0 : 0 }}
                className="w-10 h-10 rounded-full bg-green-500 border border-green-700 cursor-pointer"
                onClick={triggerSignalSwitch}
              />
            </div>

            {/* Status sign */}
            <div className="text-center mb-6">
              <span className="font-mono text-[9px] text-slate-500 uppercase block mb-1">STATION STATUS</span>
              <span className={`font-mono text-sm uppercase tracking-wider font-bold ${signalGreen ? "text-green-500" : "text-red-500 animate-pulse"}`}>
                {signalGreen ? "LINE CLEAR - PROCEED" : "LINE BLOCKED - DANGER"}
              </span>
            </div>

            {/* Switch lever trigger button */}
            <button
              id="switch-signal-lever"
              onClick={triggerSignalSwitch}
              className="pointer-events-auto w-full py-3 px-4 rounded-xl font-mono text-xs text-slate-400 border border-slate-700 hover:border-yellow-500/50 hover:text-white bg-slate-950 cursor-pointer transition active:scale-95 flex items-center justify-center gap-2"
            >
              <Compass className={`w-4 h-4 text-yellow-500 ${signalGreen ? "rotate-45" : "rotate-0"} transition-transform duration-300`} /> 
              Pull Signal Lever
            </button>
          </motion.div>
        </div>

      </div>

      {/* Decorative overhead power wires grid and rails in margin */}
      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
    </section>
  );
}
