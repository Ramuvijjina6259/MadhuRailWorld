import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { JourneyStation } from '../types';
import { audioSystem } from './AudioEngine';
import { Landmark, Compass, Clock, MapPin, Gauge } from 'lucide-react';

export default function JourneySection() {
  const [activeStationIndex, setActiveStationIndex] = useState<number>(0);

  const stations: JourneyStation[] = [
    {
      id: 'st1',
      name: 'Narasapur',
      code: 'NS',
      distanceKm: 0,
      timeArrival: 'Origin Platform 1',
      timeDeparture: '18:50 Hrs',
      info: 'The scenic coastal terminus on the banks of the Godavari River delta in the South Central Railway zone. This terminal is the starting point of the popular Narasapur to Tirupati Express route.',
      state: 'Andhra Pradesh'
    },
    {
      id: 'st2',
      name: 'Bhimavaram Town',
      code: 'BVRT',
      distanceKm: 29,
      timeArrival: '19:18 Hrs',
      timeDeparture: '19:20 Hrs',
      info: 'A major business and aquaculture junction located in the West Godavari district. Acts as an essential crossing point for delta loop railway traffic.',
      state: 'Andhra Pradesh'
    },
    {
      id: 'st3',
      name: 'Vijayawada Junction',
      code: 'BZA',
      distanceKm: 139,
      timeArrival: '22:30 Hrs',
      timeDeparture: '22:45 Hrs',
      info: 'One of the busiest and largest railway junctions in South Central India. Home to elite locomotive sheds housing high-speed WAP-7 electric workhorses.',
      state: 'Andhra Pradesh'
    },
    {
      id: 'st4',
      name: 'Nellore',
      code: 'NLR',
      distanceKm: 394,
      timeArrival: '02:38 Hrs',
      timeDeparture: '02:40 Hrs',
      info: 'A major commercial hub situated along the Penna River. This station occupies a critical point on the Chennai-bound high-speed trunk corridor.',
      state: 'Andhra Pradesh'
    },
    {
      id: 'st5',
      name: 'Tirupati',
      code: 'TPTY',
      distanceKm: 531,
      timeArrival: '06:00 Hrs',
      timeDeparture: 'Terminated',
      info: 'The prominent, world-famous spiritual terminal nestled at the foot of Seshachalam and Tirumala Hills. Busiest pilgrimage transit center in the region.',
      state: 'Andhra Pradesh'
    }
  ];

  const handleStationClick = (idx: number) => {
    if (idx === activeStationIndex) return;
    setActiveStationIndex(idx);
    
    // Play sound of train crossing gears on track switch click
    audioSystem.playClickClackSound();
    
    // Quick horn whistle as train enters new station territory
    setTimeout(() => {
      audioSystem.playHorn(0.7);
    }, 400);
  };

  const currentStation = stations[activeStationIndex];

  return (
    <section 
      id="journey-section-root" 
      className="relative w-full min-h-screen bg-slate-950 py-24 px-6 overflow-hidden border-t border-slate-900"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-yellow-950/10 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header Titles */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-950/40 border border-yellow-500/30 rounded-full text-yellow-500 font-mono text-[9px] uppercase tracking-widest mb-4"
          >
            <MapPin size={10} /> INDIAN RAILWAYS TRACKWAY MAP
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight uppercase">
            Narasapur Express Route
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-xs md:text-sm mt-3 font-sans">
            Track standard routes of the Narasapur to Tirupati Express. Click on any station node to pilot the little train engine down the main line!
          </p>
        </div>

        {/* ROUTE TRACK TIMELINE CANVAS (Horizontal Map) */}
        <div className="relative w-full p-8 rounded-3xl bg-slate-900/40 border border-slate-800/80 backdrop-blur-sm shadow-[0_15px_40px_rgba(0,0,0,0.3)] mb-12">
          
          {/* Main steel horizontal rail line across stations */}
          <div className="absolute left-12 right-12 top-24 h-3 bg-zinc-800 rounded-full flex items-center border border-zinc-700">
            {/* Inner shiny track line */}
            <div className="w-full h-1 bg-zinc-400/80 rounded-full" />
          </div>

          {/* Spaced Wooden Sleepers placed in background representing real track bed */}
          <div className="absolute left-12 right-12 top-23.5 h-4 flex justify-between pointer-events-none opacity-40">
            {Array.from({ length: 45 }).map((_, i) => (
              <div key={`sleeper-${i}`} className="w-1.5 h-4 bg-amber-950 rounded border-x border-slate-900" />
            ))}
          </div>

          {/* ANIMATED MOVING REALTIME LOCOMOTIVE ICON */}
          <div className="absolute left-10 right-10 top-11.5 h-12 pointer-events-none z-10">
            <motion.div
              animate={{ 
                // Linearly interpolate train position based on active station index percent
                left: `${(activeStationIndex / (stations.length - 1)) * 100}%` 
              }}
              transition={{ type: 'spring', damping: 20, stiffness: 60 }}
              className="absolute -translate-x-1/2 flex flex-col items-center select-none"
            >
              {/* Steaming exhaust bubble cloud */}
              <motion.div 
                animate={{ y: [0, -6, 0], opacity: [0.6, 0] }}
                transition={{ repeat: Infinity, duration: 1.0 }}
                className="w-4 h-4 bg-zinc-300 blur-sm rounded-full absolute -top-4 -left-1 opacity-70"
              />
              <span className="text-4xl filter drop-shadow-[0_4px_8px_rgba(239,68,68,0.4)] animate-pulse">
                🚂
              </span>
              {/* Red glow indicator under the bogie wheels */}
              <div className="w-10 h-1.5 bg-red-500 blur-sm rounded-full mt-0.5" />
            </motion.div>
          </div>

          {/* STATIONS CLICKABLE DOT NODES CARD DECK */}
          <div className="relative flex justify-between z-10 pt-10">
            {stations.map((st, idx) => {
              const isPassed = idx <= activeStationIndex;
              const isActive = idx === activeStationIndex;

              return (
                <div 
                  key={st.id} 
                  className="flex flex-col items-center"
                  style={{ width: `${100 / stations.length}%` }}
                >
                  {/* Click target core */}
                  <button
                    id={`station-trigger-${st.id}`}
                    onClick={() => handleStationClick(idx)}
                    className="group focus:outline-none cursor-pointer"
                  >
                    {/* The physical circular station light indicator */}
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                      isActive 
                        ? 'bg-yellow-500 border-white scale-125 shadow-[0_0_20px_rgba(234,179,8,0.8)]' 
                        : isPassed 
                          ? 'bg-red-700 border-red-950 scale-105' 
                          : 'bg-slate-950 border-slate-800 hover:border-slate-600 scale-100'
                    }`}>
                      <span className={`font-mono text-[9px] font-bold ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                        {idx + 1}
                      </span>
                    </div>
                  </button>

                  {/* Station Code Display */}
                  <h4 className={`font-mono text-sm font-extrabold tracking-wider mt-4 ${isActive ? 'text-yellow-500' : 'text-slate-200'}`}>
                    {st.code}
                  </h4>

                  {/* Station Name Details */}
                  <span className="text-[10px] text-slate-500 font-medium hidden md:block max-w-[110px] text-center line-clamp-1 mt-1">
                    {st.name}
                  </span>
                </div>
              );
            })}
          </div>

        </div>

        {/* ACTIVE SELECT STATION INFORMATION TICKET DISPLAY */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStation.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative"
          >
            {/* Traditional yellow platform metal board banner on top */}
            <div className="w-full bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 px-6 py-4 border-b-2 border-slate-950 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-black text-yellow-500 font-mono text-xs font-bold shadow-inner">
                  STATION {activeStationIndex + 1}
                </div>
                <div>
                  <h3 className="text-slate-950 font-sans text-xl font-black uppercase tracking-tight">
                    {currentStation.name}
                  </h3>
                  <span className="font-mono text-[9px] text-slate-800 uppercase tracking-widest font-bold">
                    DIVISION CONTROL JN: {currentStation.code} // STATE: {currentStation.state}
                  </span>
                </div>
              </div>

              {/* Station metrics tag */}
              <div className="font-mono text-slate-950 bg-black/15 px-4 py-1.5 rounded border border-black/10 text-xs font-black">
                KM MARKER: {currentStation.distanceKm} KM
              </div>
            </div>

            {/* Ticket core columns descriptions */}
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              
              {/* COL 1: Departure parameters */}
              <div className="flex flex-col gap-4 border-r border-slate-800/80 pr-4">
                <h4 className="text-white font-mono text-xs uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
                  Live Timings Feed
                </h4>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-950 text-red-500">
                    <Clock size={16} />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-mono uppercase block">SCHEDULE ARRIVAL</span>
                    <span className="text-white text-xs font-bold font-mono">{currentStation.timeArrival}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-950 text-green-500">
                    <Compass size={16} />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-mono uppercase block">SCHEDULE DEPARTURE</span>
                    <span className="text-white text-xs font-bold font-mono">{currentStation.timeDeparture}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-950 text-yellow-500">
                    <Gauge size={16} />
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-mono uppercase block">ACCUMULATED SPEED</span>
                    <span className="text-white text-xs font-bold font-mono">130 KMPH RUNNING</span>
                  </div>
                </div>
              </div>

              {/* COL 2: Info & trivia descriptions */}
              <div className="md:col-span-2 flex flex-col justify-start">
                <h4 className="text-white font-mono text-xs uppercase tracking-wider font-semibold border-b border-slate-800 pb-2 mb-4">
                  Railway Spotting & Station Profile
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  {currentStation.info}
                </p>

                <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 flex items-start gap-4">
                  <div className="p-2 rounded-xl bg-yellow-500/10 text-yellow-500 mt-1">
                    <Landmark size={18} />
                  </div>
                  <div>
                    <h5 className="text-white text-xs font-bold font-mono uppercase tracking-wide">
                      Railfan Spotting Fact
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {activeStationIndex === 0 && "Narasapur (NS) terminal sits right next to scenic delta canals. Railfans love capturing trains starting their run here winding past coconut trees under clear blue skies."}
                      {activeStationIndex === 1 && "Bhimavaram Town (BVRT) is a high-speed branch rail junction where local travelers enjoy fresh local delicacies while waiting to spot the crossing trains."}
                      {activeStationIndex === 2 && "Vijayawada (BZA) is a massive junction where our train undergoes a crucial crew change and gets its traction monitored. Spotters often capture legendary high-powered WAP-7 locomotives from the Lallaguda (LGD) or Vijayawada (BZA) sheds here."}
                      {activeStationIndex === 3 && "Nellore (NLR) is situated beautifully over the wide Penna River girder bridge, making it an epic hotspot for capturing fast night-time runs."}
                      {activeStationIndex === 4 && "Tirupati (TPTY) features gorgeous high-speed platforms operating under the magnificent Tirumala Seshachalam hills, serving as the grand final terminus for South Central Railway travelers."}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        </AnimatePresence>

      </div>
    </section>
  );
}
