import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Flame, Compass, Play, ArrowDown, TrainFront, Youtube } from 'lucide-react';
import { audioSystem } from './AudioEngine';

interface HeroIntroProps {
  onIntroComplete: () => void;
  onTrainStopped: () => void;
  isTrainStopped: boolean;
  onStartTrain: () => void;
  isTrainStarted: boolean;
}

export default function HeroIntro({
  onIntroComplete,
  onTrainStopped,
  isTrainStopped,
  onStartTrain,
  isTrainStarted,
}: HeroIntroProps) {
  const [hasClickedStart, setHasClickedStart] = useState(false);
  const [caption, setCaption] = useState("Station Ambient: Quiet night rumble...");
  const [subTitleRevealed, setSubTitleRevealed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Rotate through cinematic captions as the train approaches
  useEffect(() => {
    if (!isTrainStarted) return;

    const timeline = [
      { t: 0, text: "Platform announcement chime sounds..." },
      { t: 3000, text: "Distant horn echo of WAP-7 High-Speed Electric Locomotive #37021..." },
      { t: 7000, text: "Train is accelerating along the standard gauge tracks..." },
      { t: 11000, text: "Bogie wheels clicking on rail joint plates (Click-Clack)..." },
      { t: 14000, text: "Approaching Platform 1. Pneumatic pressure braking active..." },
      { t: 17000, text: "Train halts. Steam venting active. Heavy idling hum..." },
    ];

    const timers: number[] = [];

    timeline.forEach(event => {
      const timer = window.setTimeout(() => {
        setCaption(event.text);
      }, event.t);
      timers.push(timer);
    });

    // Fire sound effects programmatically
    audioSystem.playPlatformChime();

    const hornTimer = window.setTimeout(() => {
      audioSystem.playHorn(2.2);
    }, 2800);

    const startChugTimer = window.setTimeout(() => {
      audioSystem.startChugging();
    }, 800);

    return () => {
      clearTimeout(hornTimer);
      clearTimeout(startChugTimer);
      timers.forEach(tId => clearTimeout(tId));
    };
  }, [isTrainStarted]);

  // Reveal subtitle with elegant delay after train stops
  useEffect(() => {
    if (isTrainStopped) {
      setCaption("WAP-7 Locomotive idling at Platform 1. Indian Railways.");
      setTimeout(() => {
        setSubTitleRevealed(true);
        // Play another quick cute welcoming whistle!
        audioSystem.playHorn(0.8);
      }, 1000);
    }
  }, [isTrainStopped]);

  const handleStartInteraction = () => {
    setHasClickedStart(true);
    onStartTrain();
    audioSystem.init();
    audioSystem.resume();
    audioSystem.playHorn(1.2);
  };

  const handleMuteToggle = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (nextMute) {
      audioSystem.setVolume(0);
    } else {
      audioSystem.setVolume(1);
    }
  };

  return (
    <div id="hero-intro-root" className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-6 md:p-12">
      {/* Absolute top black vignetting & safety alerts */}
      <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-slate-950/90 to-transparent pointer-events-none z-0" />
      
      {/* Dynamic top header bar */}
      <div className="relative flex justify-between items-center z-10 w-full">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-3"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
          <span className="font-mono text-xs text-slate-400 tracking-widest uppercase">
            JMT-DIV // SPECIAL FEED: #04104
          </span>
        </motion.div>

        {hasClickedStart && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pointer-events-auto flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-full border border-slate-700/60 shadow-[0_0_20px_rgba(239,68,68,0.1)] hover:shadow-[0_0_25px_rgba(239,68,68,0.25)] transition-all duration-300"
          >
            {/* Speaker Button */}
            <button
              id="audio-mute-toggle"
              onClick={handleMuteToggle}
              className="p-2 text-yellow-500 hover:text-yellow-400 transition cursor-pointer flex items-center justify-center rounded-full hover:bg-slate-900/50"
              title={isMuted ? "Unmute Audio" : "Mute Audio"}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {/* Subtle separator */}
            <div className="w-[1px] h-4 bg-slate-800" />

            {/* Dynamic themed YouTube channel launcher button */}
            <motion.button
              id="youtube-channel-launcher"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                audioSystem.init();
                audioSystem.resume();
                audioSystem.playHorn(1.5); // Warm welcoming horn blast trigger!
                window.open("https://www.youtube.com/@MadhuRailworld", "_blank");
              }}
              className="p-2 text-red-500 hover:text-red-400 hover:bg-slate-900/50 rounded-full transition-all duration-300 cursor-pointer flex items-center justify-center relative group"
              title="Open Madhu Railworld"
            >
              {/* Outer soft ambient red glow */}
              <span className="absolute inset-0 rounded-full bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />
              
              {/* TrainFront icon from lucide-react */}
              <TrainFront size={16} className="text-red-500 group-hover:animate-bounce" />

              {/* Dynamic tooltip */}
              <span className="absolute right-0 top-12 mt-1 scale-0 group-hover:scale-100 transition-all origin-top-right duration-250 bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-100 px-2.5 py-1.5 rounded shadow-xl tracking-wider uppercase pointer-events-none z-50 whitespace-nowrap">
                Open Madhu Railworld
              </span>
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Main Core Overlay Action Panel */}
      <div className="relative my-auto flex flex-col items-center justify-center z-10 w-full text-center">
        <AnimatePresence mode="wait">
          {!hasClickedStart ? (
            // SCREEN 1: PRE-LAUNCH CRAB LAB CABIN
            <motion.div
              key="pre-start-gate"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="pointer-events-auto max-w-xl p-8 bg-slate-950/85 backdrop-blur-md rounded-2xl border border-red-900/45 shadow-[0_0_50px_rgba(239,68,68,0.15)]"
            >
              <div className="w-16 h-16 rounded-full bg-red-950 border border-red-500 flex items-center justify-center mx-auto mb-6 shadow-inner animate-pulse">
                <Flame className="text-red-500 w-8 h-8" />
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-white tracking-wider font-sans uppercase mb-1">
                Madhu Railworld
              </h1>
              <p className="font-mono text-[10px] text-red-400 uppercase tracking-widest mb-4">
                Platform 1 Junction // Ambient Cinematic Feed
              </p>
              
              <p className="text-slate-300 text-sm leading-relaxed mb-8">
                Experience an interactive, real-time 3D simulation of Indian Railways dedicated to Madhu's brother—the ultimate railfan. Stand clear of the track and initiate engine acceleration.
              </p>

              <button
                id="board-the-express-btn"
                onClick={handleStartInteraction}
                className="w-full relative group h-14 overflow-hidden rounded-xl bg-red-700 hover:bg-red-600 border border-red-500 text-white font-mono text-xs uppercase tracking-[0.2em] transition-all duration-300 transform active:scale-95 shadow-[0_4px_20px_rgba(239,68,68,0.3)] cursor-pointer"
              >
                <div className="absolute inset-0 w-1/4 h-full bg-white/20 skew-x-[-25deg] translate-x-[-100%] group-hover:translate-x-[400%] transition-transform duration-1000 ease-out" />
                <span className="flex items-center justify-center gap-2">
                  <Play size={14} fill="currentColor" /> Board The Express
                </span>
              </button>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-slate-500 font-mono text-[9px] uppercase tracking-wider">
                <Compass size={10} /> Use Headsets for High-Fidelity Dual-Tone Horns
              </div>
            </motion.div>
          ) : (
            // SCREEN 2: POST-BOARDING TRAIN RUNNING & TERMINATION REVEAL
            <div className="w-full flex flex-col items-center justify-center">
              {/* Title reveals after the train completely stops */}
              {isTrainStopped && (
                <div className="flex flex-col items-center">
                  <motion.h1
                    initial={{ letterSpacing: "0.41em", opacity: 0 }}
                    animate={{ letterSpacing: "0.22em", opacity: 1 }}
                    transition={{ duration: 1.8, ease: "easeOut" }}
                    className="text-4xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400 tracking-[0.22em] font-sans drop-shadow-[0_5px_15px_rgba(0,0,0,0.91)] uppercase"
                  >
                    Madhu Railworld
                  </motion.h1>

                  <motion.div
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ delay: 0.8, duration: 1.0 }}
                    className="w-48 h-[2px] bg-gradient-to-r from-transparent via-red-600 to-transparent my-4"
                  />

                  {subTitleRevealed && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1.0 }}
                      className="flex flex-col items-center"
                    >
                      <h2 className="text-yellow-500 font-mono text-xs md:text-sm uppercase tracking-[0.3em] font-semibold mb-3">
                        DEDICATED TO THE BIGGEST RAILWAY FAN
                      </h2>
                      <p className="max-w-lg text-slate-300 text-xs md:text-sm leading-relaxed px-4 mb-8 drop-shadow">
                        Welcome to Madhu's dedicated trainspotting hub, capturing the high-power traction, classic retro speed, and heart-pounding horn blasts of Indian Railways.
                      </p>

                      <motion.button
                        id="scroll-to-continue"
                        animate={{ y: [0, 8, 0] }}
                        transition={{ repeat: Infinity, duration: 1.8 }}
                        onClick={onIntroComplete}
                        className="pointer-events-auto flex items-center gap-2 px-5 py-2.5 rounded-full border border-yellow-500/30 bg-slate-950/80 text-yellow-500 font-mono text-[10px] uppercase tracking-widest hover:bg-yellow-500/10 cursor-pointer transition active:scale-95 shadow-[0_0_15px_rgba(234,179,8,0.1)]"
                      >
                        Proceed To Stations <ArrowDown size={12} className="text-yellow-500" />
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Cinematic bottom captions / telemetry HUD */}
      <div className="relative flex flex-col items-center z-10 w-full mb-2">
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/90 to-transparent pointer-events-none z-0" />
        
        {hasClickedStart && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            className="flex flex-col items-center gap-1.5 max-w-xl bg-slate-950/60 px-5 py-2.5 rounded-lg border border-slate-800/40 backdrop-blur-sm z-10"
          >
            <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
              Live Station Subtitles
            </span>
            <p className="font-mono text-xs text-yellow-500 tracking-wide font-medium">
              {caption}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
