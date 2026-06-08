import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { ShowcaseItem } from '../types';
import { Cpu, Gauge, Zap, Sparkles, Plus, Check } from 'lucide-react';

export default function ShowcaseSection() {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const items: ShowcaseItem[] = [
    {
      id: 'loco1',
      type: 'locomotive',
      name: 'WAP-7 Electric Locomotive',
      code: 'INDIAN CLASS WAP-7',
      speed: '140 KMPH',
      power: '6350 HP',
      description: 'High speed passenger electric locomotive',
      specs: {
        'Traction Motor': '3-Phase AC Asynchronous',
        'Catenary Voltage': '25 kV, 50 Hz AC Single Phase',
        'Axle Load': '20.5 Tonnes',
        'Wheel Arrangement': 'Co-Co (Six Axles)',
        'Built At': 'CLW (Chittaranjan Locomotive Works)'
      },
      imagePrompt: 'linear-gradient(135deg, #1e3a8a 0%, #0d9488 100%)', // Blue/Teal gradient representing massive electric grids
      color: 'rgba(13, 148, 136, 0.6)',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/LGD_WAP7_30306.jpg'
    },
    {
      id: 'pass1',
      type: 'passenger',
      name: 'Vande Bharat Express',
      code: 'TRAIN-18 MEMU',
      speed: '160 KMPH',
      power: '12000 HP',
      description: 'Modern semi high-speed train',
      specs: {
        'Trainset Type': 'Distributed Power EMUs',
        'Acceleration': '0 to 100 km/h in 52.1 sec',
        'Seating Cabin': '180 Deg Rotatable Executive Chairs',
        'Safety Standard': 'KAVACH Collision Prevention Active',
        'Braking': 'Electro-Pneumatic Regenerative'
      },
      imagePrompt: 'linear-gradient(135deg, #1e40af 0%, #db2777 100%)', // Blue/Pink speedrun gradient
      color: 'rgba(59, 130, 246, 0.6)',
      imageUrl: 'https://images.financialexpressdigital.com/2023/11/1-89.jpg?w=1200'
    },
    {
      id: 'freight1',
      type: 'freight',
      name: 'WAG-9 Heavy Haulter',
      code: 'INDIAN CLASS WAG-9HH',
      speed: '100 KMPH',
      power: '9000 HP',
      description: 'Heavy freight electric locomotive',
      specs: {
        'Gear Ratio': '15:77 / High Tractive Force',
        'Continuous Effort': '513 kN (Kilonewtons)',
        'Train Load Weight': 'Hauls up to 6,000 Tonnes',
        'Cab Type': 'Ergonomic Air Conditioned',
        'Traction': '3-Phase IGBT Inverter Controls'
      },
      imagePrompt: 'linear-gradient(135deg, #15803d 0%, #115e59 100%)', // Industrial green gradient
      color: 'rgba(34, 197, 94, 0.6)',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/WAG9HC_42630.jpg/1280px-WAG9HC_42630.jpg'
    },
    {
      id: 'metro1',
      type: 'metro',
      name: 'Kolkata Metro EMU',
      code: 'MR-400 TRANSIT',
      speed: '80 KMPH',
      power: '4200 HP',
      description: 'Urban rapid transit railway system',
      specs: {
        'Traction Feed': '750V DC via Third Rail',
        'Air Conditioning': 'Tropical AutoClimate Venting',
        'Safety Door': 'Active Platform Screen Doors (PSD)',
        'Car Structure': 'Lightweight Stainless Steel',
        'Swell': 'Pneumatic Air Suspension'
      },
      imagePrompt: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)', // Cyber violet gradient
      color: 'rgba(124, 58, 237, 0.6)',
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxdxfXSpZQ2rIMF2PlYILBRlZ_5CFrN6mpgw&s'
    }
  ];

  // Custom hover 3D tilt handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, itemId: string) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    
    // Calculate values from -0.5 to 0.5
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    
    // Tilt ranges
    const rX = -y * 22; // max 22deg rotation representing 3D lean
    const rY = x * 22;
    
    card.style.transform = `perspective(1000px) rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.03, 1.03, 1.03)`;
    
    // Reflect light beam highlight position
    const glow = card.querySelector('.light-glare') as HTMLElement;
    if (glow) {
      glow.style.left = `${(e.clientX - box.left)}px`;
      glow.style.top = `${(e.clientY - box.top)}px`;
      glow.style.opacity = '1';
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    const glow = card.querySelector('.light-glare') as HTMLElement;
    if (glow) {
      glow.style.opacity = '0';
    }
  };

  return (
    <section 
      id="showcase-section-root" 
      className="relative w-full min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-24 px-6 overflow-hidden border-t border-slate-900"
    >
      <div className="absolute inset-x-0 top-1/2 w-64 h-64 bg-yellow-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header Title */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-950/40 border border-yellow-500/30 rounded-full text-yellow-500 font-mono text-[9px] uppercase tracking-widest mb-4"
          >
            <Sparkles size={10} /> INDIAN RAILWAYS SHOWCASE
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight uppercase">
            Tractive Fleet Showcase
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-xs md:text-sm mt-3 font-sans">
            Tilt and hover each card to feel the 3D depth, and slide them open to reveal extreme mechanical traction metrics from Indian Rails.
          </p>
        </div>

        {/* Grid fleet deck with Scroll-Linked Fade-In and responsive design support */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              onMouseMove={(e) => handleMouseMove(e, item.id)}
              onMouseLeave={handleMouseLeave}
              onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
              className="relative rounded-2xl p-5 bg-gradient-to-b from-slate-900/60 to-slate-950/90 border-2 border-slate-800 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.5),_inset_0_1px_1px_rgba(255,255,255,0.06)] hover:border-slate-600/40 transition-all duration-300 ease-out cursor-pointer overflow-hidden flex flex-col justify-between min-h-[460px] group select-none hover:shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
              style={{
                boxShadow: selectedItem === item.id ? `0 0 45px ${item.color}` : ''
              }}
            >
              {/* Dynamic Glare Overlay */}
              <div className="light-glare absolute pointer-events-none w-56 h-56 bg-white/10 blur-[60px] rounded-full opacity-0 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300" />

              {/* Card visual image container using real photos with fallback */}
              <div 
                className="w-full h-44 rounded-xl mb-5 relative overflow-hidden flex items-center justify-center bg-slate-950/80 border border-slate-800"
              >
                {item.imageUrl ? (
                  <>
                    <img 
                      src={item.imageUrl} 
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-110 filter brightness-[0.85] group-hover:brightness-100"
                    />
                    {/* Metallic/glass shadow overlay gradient inside photo to maintain premium dark aesthetic */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent opacity-90" />
                  </>
                ) : (
                  <div 
                    className="absolute inset-0 w-full h-full"
                    style={{ background: item.imagePrompt }}
                  />
                )}

                {/* Railway hazard stripe ribbon at top edge to give immersive look */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-yellow-500 via-slate-900 via-yellow-500 via-slate-900 via-yellow-500 via-slate-900 via-yellow-500 to-yellow-500 opacity-60" />

                {/* Simulated Train Icon Overlay on photo bottom-left */}
                <div className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-800 text-[8px] font-mono font-bold tracking-widest text-slate-300 uppercase shadow-md">
                  {item.type}
                </div>

                {/* High tech glass indicator for active status in the top right corner */}
                <div className="absolute top-2.5 right-3 flex items-center gap-1.5 bg-slate-950/70 px-2 py-0.5 rounded-full border border-white/5 text-[8px] font-mono text-yellow-400 font-semibold uppercase tracking-wider backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                  ACTIVE
                </div>
              </div>

              {/* Card Header Info */}
              <div className="text-left flex-grow">
                <span className="font-mono text-[9px] text-yellow-500 tracking-widest uppercase">
                  {item.code}
                </span>
                <h3 className="text-base font-bold text-white tracking-wide mt-1 group-hover:text-yellow-400 transition-colors">
                  {item.name}
                </h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Key Quick Performance Specs (Speed & Horsepower) */}
              <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-800/80 text-left">
                <div className="flex items-center gap-2">
                  <Gauge size={14} className="text-red-500" />
                  <div>
                    <span className="text-[8px] text-slate-500 font-mono uppercase block">MAX SPEED</span>
                    <span className="text-white text-[11px] font-bold font-mono">{item.speed}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-yellow-500" />
                  <div>
                    <span className="text-[8px] text-slate-500 font-mono uppercase block">TRACTION POWER</span>
                    <span className="text-white text-[11px] font-bold font-mono">{item.power}</span>
                  </div>
                </div>
              </div>

              {/* Expansion Trigger Button (plus icon with smooth rotations) */}
              <div className="absolute top-4 right-4 text-slate-500 group-hover:text-white transition-colors">
                <div className={`p-1.5 rounded-full bg-slate-950/80 border border-slate-800 transition-transform duration-300 ${selectedItem === item.id ? 'rotate-45 text-yellow-500 border-yellow-500/50' : 'rotate-0'}`}>
                  <Plus size={12} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* SLIDEOUT DETAIL DRAWER FOR ACTIVE SELECTED CARDS */}
        <div className="w-full">
          {items.map((item) => {
            const isSelected = selectedItem === item.id;
            if (!isSelected) return null;

            return (
              <motion.div
                key={`drawer_${item.id}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 text-left shadow-2xl relative overflow-hidden"
              >
                {/* Glow splash behind details */}
                <div 
                  className="absolute -top-12 -left-12 w-48 h-48 blur-[80px] rounded-full pointer-events-none opacity-40"
                  style={{ backgroundColor: item.color }}
                />

                <div className="relative z-10 flex flex-col md:flex-row items-start justify-between gap-8">
                  {/* Detailed Spec Lists */}
                  <div className="flex-1">
                    <span className="font-mono text-xs text-yellow-500 uppercase tracking-widest block mb-2">
                      SPECIFICATION SHEETS & DEED CARD
                    </span>
                    <h3 className="text-2xl font-bold text-white tracking-wide uppercase mb-4">
                      {item.name} Technical Metrics
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed mb-6">
                      Operating in high-density multi-axle formats under Indian climate regulations. The electrical tractive efficiency metrics for this locomotive series are formulated below:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(item.specs).map(([key, value]) => (
                        <div key={`${item.id}-${key}`} className="flex justify-between items-center py-2.5 px-4 rounded-xl bg-slate-950/80 border border-slate-800/80">
                          <span className="text-slate-500 font-mono text-[10px] uppercase tracking-wider">{key}</span>
                          <span className="text-white text-xs font-bold font-mono tracking-wide">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mechanical block representation */}
                  <div className="w-full md:w-72 bg-slate-950 rounded-xl p-5 border border-slate-800 flex flex-shrink-0 flex-col items-center justify-center text-center">
                    <span className="text-4xl mb-4">⚙</span>
                    <h4 className="text-white text-xs font-bold font-mono tracking-wider uppercase mb-1">CABIN HEALTH STATUS</h4>
                    <span className="text-emerald-500 font-mono text-[11px] uppercase tracking-widest font-semibold flex items-center gap-1.5 mb-4">
                      <Check size={12} /> Traction Ready
                    </span>
                    <p className="text-[10px] text-slate-500 font-mono leading-relaxed max-w-xs">
                      Telemetry registers full operational power factor. Direct traction motor control outputs running normal. Automatic warning safety system enabled.
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
