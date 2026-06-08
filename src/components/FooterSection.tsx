import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { audioSystem } from './AudioEngine';
import { Heart, Activity, Flame, ShieldAlert, Youtube, Compass } from 'lucide-react';

export default function FooterSection() {
  const [crossingActive, setCrossingActive] = useState(false);
  const [lightsFlicker, setLightsFlicker] = useState(false);
  const [trainZooming, setTrainZooming] = useState(false);

  // Sound chimes loop when crossing is active
  useEffect(() => {
    if (!crossingActive) return;

    let chimeInterval: any;
    let clickCounter = 0;

    // Simulate crossing bells using Web Audio
    const playCrossingBell = () => {
      audioSystem.playPlatformChime(); // Use same high clear chime
    };

    // Alternate flasher lights
    const lightsInterval = setInterval(() => {
      setLightsFlicker(prev => !prev);
    }, 450);

    // Initial horn blows
    audioSystem.playHorn(1.5);

    // Trigger train zoom delay
    const zoomTimer = setTimeout(() => {
      setTrainZooming(true);
    }, 1200);

    // Reset loop
    const resetTimer = setTimeout(() => {
      setCrossingActive(false);
      setTrainZooming(false);
      clearInterval(lightsInterval);
    }, 6000);

    chimeInterval = setInterval(playCrossingBell, 900);

    return () => {
      clearInterval(chimeInterval);
      clearInterval(lightsInterval);
      clearTimeout(zoomTimer);
      clearTimeout(resetTimer);
    };
  }, [crossingActive]);

  const triggerCrossing = () => {
    if (crossingActive) return;
    setCrossingActive(true);
  };

  return (
    <footer 
      id="footer-section-root" 
      className="relative w-full bg-slate-950 pt-20 pb-12 px-6 border-t border-slate-900 overflow-hidden text-center"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-blue-950/15 via-transparent to-transparent pointer-events-none" />

      {/* 7.1 INTERACTIVE LEVEL CROSSING BARRIER GATE DISPLAY */}
      <div className="max-w-4xl mx-auto mb-16 p-6 rounded-2xl bg-slate-900/30 border border-slate-900 relative">
        <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500 block mb-2">
          LEVEL CROSSING S-32: RAILWAY INTERACTIVE SYSTEM
        </span>

        {/* Crossover asphalt roadway strip & metallic rails crossing it */}
        <div className="relative w-full h-28 bg-slate-950 rounded-xl overflow-hidden flex flex-col justify-center items-center border border-slate-800 shadow-inner">
          
          {/* Vertical steel tracks crossing the road */}
          <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-8 bg-zinc-900 border-x border-zinc-700/80 flex justify-between px-1">
            <div className="w-1 h-full bg-zinc-500/80" />
            <div className="w-1 h-full bg-zinc-500/80" />
          </div>

          {/* Yellow crossing road strip markings */}
          <div className="absolute inset-x-0 h-4 border-y border-dashed border-yellow-500/50 flex justify-around items-center opacity-30 select-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={`yellow-dash-${i}`} className="w-8 h-[2px] bg-yellow-500" />
            ))}
          </div>

          {/* WARNING BLINKING LIGHT BEACONS (Left-Right Flashing) */}
          <div className="absolute left-1/4 top-3 flex flex-col items-center gap-1">
            <div className="w-14 h-5 bg-black rounded-full border border-zinc-700 flex justify-around items-center px-1">
              <div className={`w-3.5 h-3.5 rounded-full border border-red-950 transition-colors ${crossingActive && !lightsFlicker ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]' : 'bg-red-950'}`} />
              <div className={`w-3.5 h-3.5 rounded-full border border-red-950 transition-colors ${crossingActive && lightsFlicker ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]' : 'bg-red-950'}`} />
            </div>
            <span className="font-mono text-[7px] text-slate-500 uppercase tracking-wider">Gate signal</span>
          </div>

          {/* THE LEVEL CROSSING BARRIER BOOM (Red and White Striped Gate Pole) */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-4 pointer-events-none z-10 flex px-8 justify-between">
            {/* Left Gate bar rotates 90 degrees upward into safe vertical positions */}
            <motion.div
              animate={{ rotate: crossingActive ? 0 : -80 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="w-5/12 h-2.5 bg-gradient-to-r from-red-600 via-white to-red-600 border border-slate-900 origin-left rounded"
              style={{ transformOrigin: 'left center' }}
            />
            {/* Right Gate bar */}
            <motion.div
              animate={{ rotate: crossingActive ? 0 : 80 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="w-5/12 h-2.5 bg-gradient-to-r from-red-600 via-white to-red-600 border border-slate-900 origin-right rounded"
              style={{ transformOrigin: 'right center' }}
            />
          </div>

          {/* THE HIGH SPEED ZOOMING EXPRESS TRAIN */}
          <AnimatePresence>
            {trainZooming && (
              <motion.div
                initial={{ left: '-120%' }}
                animate={{ left: '120%' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.2, ease: 'linear' }}
                className="absolute h-8 flex items-center gap-1 select-none pointer-events-none z-20"
              >
                {/* WAP-7 Loco Lead Car */}
                <div className="w-16 h-6 bg-gradient-to-b from-blue-900 to-blue-800 rounded-lg border-y-2 border-yellow-500 relative flex items-center justify-center p-1 text-[8px] text-white font-mono shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
                  🚂 WAP-7
                  <div className="absolute -left-1 w-2 h-2 bg-yellow-400 blur-xs rounded-full" />
                </div>
                {/* Coach 1 */}
                <div className="w-14 h-5.5 bg-gradient-to-b from-blue-800 to-blue-950 rounded border border-slate-800 flex items-center justify-around px-1 text-[7px] text-yellow-500 font-bold font-mono">
                  <span>☐</span><span>☐</span><span>☐</span>
                </div>
                {/* Coach 2 */}
                <div className="w-14 h-5.5 bg-gradient-to-b from-blue-800 to-blue-950 rounded border border-slate-800 flex items-center justify-around px-1 text-[7px] text-yellow-500 font-bold font-mono">
                  <span>☐</span><span>☐</span><span>☐</span>
                </div>
                {/* Luggage Coach */}
                <div className="w-10 h-5.5 bg-slate-800 rounded border border-slate-900 flex items-center justify-center text-[7px] text-slate-400 font-mono">
                  <span>IR_L</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Underlay tracks backdrop shadows */}
          {crossingActive && !trainZooming && (
            <span className="text-[10px] text-red-500 font-mono tracking-widest uppercase animate-pulse absolute bottom-2">
              🚨 WARNING: Train Approaching!
            </span>
          )}
          {trainZooming && (
            <span className="text-[10px] text-yellow-500 font-mono tracking-widest uppercase select-none absolute bottom-2">
              🚅 EXPRESS CROSSING MAIN LINE 🚅
            </span>
          )}
          {!crossingActive && (
            <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase absolute bottom-2">
              TRACK IDLE // SECURE ACCESS RUNNING
            </span>
          )}
        </div>

        {/* Signal Trigger interactive Button */}
        <button
          id="trigger-crossing-btn"
          disabled={crossingActive}
          onClick={triggerCrossing}
          className={`mt-6 font-mono text-xs uppercase py-2.5 px-6 rounded-xl border transition cursor-pointer select-none ${
            crossingActive 
              ? 'bg-red-950/20 text-red-500 border-red-500/20 cursor-not-allowed' 
              : 'bg-zinc-950 text-slate-400 border-zinc-800 hover:border-yellow-500/50 hover:text-white hover:shadow-[0_0_15px_rgba(234,179,8,0.1)] active:scale-95'
          }`}
        >
          {crossingActive ? 'Signal Busy...' : 'Blow Signal Horn & Cross Gate'}
        </button>
      </div>

      {/* 7.2 HEARTFELT DEDICATION AND FOOTER METADATA */}
      <div className="max-w-4xl mx-auto text-center border-t border-slate-900 pt-10 relative z-10 flex flex-col items-center">
        
        {/* Shimmering Heart Symbol logo */}
        <motion.div
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-11 h-11 rounded-full bg-red-950/50 border border-red-500/30 flex items-center justify-center text-red-500 mb-4"
        >
          <Heart size={18} fill="currentColor" />
        </motion.div>

        {/* Love Dedication Text */}
        <h3 className="text-xl md:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-wide uppercase">
          MADHU RAILWORLD
        </h3>
        
        <p className="font-mono text-[10px] sm:text-xs text-yellow-500 uppercase tracking-widest mt-2 flex items-center gap-1.5 font-semibold">
          Built With <Heart size={10} className="fill-current text-red-500" /> For My Brother
        </p>

        {/* Extra cute copyright detail specs avoiding "AI-larping" or slop paths */}
        <p className="text-slate-500 text-[10px] font-sans max-w-sm leading-relaxed mt-4">
          Celebrating the dynamic power, electric grids, and rich heritage of Indian Railways. All visual metrics, synthesized horns, and interactive map boards are custom engineered.
        </p>

        {/* Minimal platform connection handles */}
        <div className="flex gap-4 mt-8 flex-wrap justify-center">
          <a
            id="footer-youtube-link"
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-[10px] font-mono uppercase tracking-wider transition"
          >
            <Youtube size={12} className="text-red-500" />  YouTube Channel
          </a>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 text-[10px] font-mono uppercase tracking-wider">
            <Compass size={12} className="text-yellow-500 animate-spin" style={{ animationDuration: '8s' }} /> WAP-7 Traction Active
          </div>
        </div>

        <div className="mt-12 text-slate-600 text-[9px] font-mono tracking-widest uppercase">
          © {new Date().getFullYear()} MADHU RAILWORLD // SOUTHERN DIVISION TRACKS
        </div>
      </div>
    </footer>
  );
}
