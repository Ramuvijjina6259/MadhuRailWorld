import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ThreeTrainCanvas from './components/ThreeTrainCanvas';
import HeroIntro from './components/HeroIntro';
import WelcomeSection from './components/WelcomeSection';
import YouTubeSection from './components/YouTubeSection';
import TrainGame from './components/TrainGame';
import ShowcaseSection from './components/ShowcaseSection';
import JourneySection from './components/JourneySection';
import GallerySection from './components/GallerySection';
import FooterSection from './components/FooterSection';
import { Compass, Sparkles, TrainFront } from 'lucide-react';

export default function App() {
  const [isTrainStarted, setIsTrainStarted] = useState<boolean>(false);
  const [isTrainStopped, setIsTrainStopped] = useState<boolean>(false);
  const [introCompleted, setIntroCompleted] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Monitor scroll for custom parallax triggers
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress(window.scrollY / totalHeight);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleStartTrain = () => {
    setIsTrainStarted(true);
  };

  const handleTrainStopped = () => {
    setIsTrainStopped(true);
  };

  const handleProceedToSite = () => {
    setIntroCompleted(true);
    // Smooth scroll down slightly past the 3D landing viewport
    setTimeout(() => {
      const welcome = document.getElementById('welcome-section-root');
      if (welcome) {
        welcome.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  return (
    <div id="main-app-root" className="min-h-screen bg-slate-950 text-slate-100 font-sans relative selection:bg-red-600 selection:text-white">
      
      {/* 3D THEATRICAL LANDING STAGE VIEWPORT */}
      <div className={`relative ${introCompleted ? 'h-[75vh]' : 'h-screen'} w-full transition-all duration-1000 ease-in-out overflow-hidden bg-slate-950 border-b border-slate-900`}>
        {/* Full-bleed ThreeJS Locomotive Stage */}
        <ThreeTrainCanvas
          isTriggered={isTrainStarted}
          onTrainStopped={handleTrainStopped}
          scrollProgress={scrollProgress}
          introCompleted={introCompleted}
        />

        {/* Cinematic HUD dashboard covering the 3D Stage */}
        <HeroIntro
          isTrainStarted={isTrainStarted}
          onStartTrain={handleStartTrain}
          isTrainStopped={isTrainStopped}
          onTrainStopped={handleTrainStopped}
          onIntroComplete={handleProceedToSite}
        />

        {/* Cinematic horizontal scan lines grid for a futuristic cabin vibe */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] opacity-15" />
      </div>

      {/* PORTFOLIO CONTENT (Appends elegantly after intro completion or scroll) */}
      <AnimatePresence>
        {(introCompleted || isTrainStopped) && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
            className="w-full flex flex-col items-center relative z-10"
          >
            {/* Quick custom alert board */}
            <div className="w-full bg-slate-900/40 border-y border-slate-850 px-6 py-3 text-center overflow-hidden flex items-center justify-center gap-6">
              <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500 animate-pulse flex items-center gap-1.5">
                <TrainFront size={11} className="text-red-500" /> WAP-7 Traction Grid Online
              </span>
              <span className="h-3 w-[1px] bg-slate-800" />
              <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500 animate-pulse flex items-center gap-1.5">
                <Compass size={11} className="text-yellow-500 animate-spin" style={{ animationDuration: '6s' }} /> Level Safety Standard KAVACH Enabled
              </span>
            </div>

            {/* SECTION 2: WELCOME DEDICATION PANEL */}
            <WelcomeSection scrollProgress={scrollProgress} />

            {/* SECTION 3: YOUTUBE CINEMA PANEL */}
            <YouTubeSection />

            {/* SECTION 3B: INTERACTIVE TRAIN GAME SECTION */}
            <TrainGame />

            {/* SECTION 4: LOCOMOTION FLEET SPEC HUDS */}
            <ShowcaseSection />

            {/* SECTION 5: METRICS TRIP TRACKER TIMELINE */}
            <JourneySection />

            {/* SECTION 6: PHOTO GALLERIES VAULT */}
            <GallerySection />

            {/* SECTION 7: INTERACTIVE COUPLING FOOTER */}
            <FooterSection />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
