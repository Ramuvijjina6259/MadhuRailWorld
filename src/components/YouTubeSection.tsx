import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Youtube, Search, Sparkles, Tv, ArrowRight, Share2, Volume2, ExternalLink } from 'lucide-react';
import { audioSystem } from './AudioEngine';

interface VideoFeed {
  id: string;
  youtubeId: string;
  title: string;
  category: string;
}

export default function YouTubeSection() {
  const [channelUrl, setChannelUrl] = useState<string>(() => {
    return localStorage.getItem('madhu_railworld_channel_url') || 'https://www.youtube.com/@MadhuRailworld';
  });
  const [feedVideos, setFeedVideos] = useState<VideoFeed[]>([
    {
      id: 'v0',
      youtubeId: '0_WizSISLZU',
      title: 'Mighty WAP-7 Locomotive Action & Loud Horn Hits',
      category: 'Featured Action',
    },
    {
      id: 'v1',
      youtubeId: 'qf4Bf9m-oI0',
      title: 'Thrilling Curves & Heavy High Tonnages',
      category: 'Freight High Power',
    },
    {
      id: 'v2',
      youtubeId: 'p2Z8Z_z8Esw',
      title: 'Vande Bharat Sprints on High Density Quadruple Tracks',
      category: 'Vande Bharat Elite',
    },
    {
      id: 'v3',
      youtubeId: 'B-k_zofC6A8',
      title: 'Screaming Triple WAP-7 Horn Tones',
      category: 'Traction Screamer',
    },
  ]);
  const [activeVideo, setActiveVideo] = useState<string>('0_WizSISLZU');
  const [isCinemaOpen, setIsCinemaOpen] = useState<boolean>(true);
  const [showChannelVideos, setShowChannelVideos] = useState<boolean>(true);
  const [inputError, setInputError] = useState<string | null>(null);
  const [searchSuccess, setSearchSuccess] = useState(false);

  // Load custom channel URL/videos from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem('madhu_railworld_channel_url');
    if (savedUrl) {
      setChannelUrl(savedUrl);
    }
    const savedVideos = localStorage.getItem('madhu_railworld_custom_videos');
    if (savedVideos) {
      try {
        const parsed = JSON.parse(savedVideos);
        if (parsed && Array.isArray(parsed)) {
          const uniqueVideos: VideoFeed[] = [];
          const seenIds = new Set<string>();
          const seenYtIds = new Set<string>();
          parsed.forEach((vid: VideoFeed) => {
            if (vid && vid.id && vid.youtubeId) {
              if (!seenIds.has(vid.id) && !seenYtIds.has(vid.youtubeId)) {
                seenIds.add(vid.id);
                seenYtIds.add(vid.youtubeId);
                uniqueVideos.push(vid);
              }
            }
          });
          if (uniqueVideos.length > 0) {
            setFeedVideos(uniqueVideos);
            setActiveVideo(uniqueVideos[0].youtubeId);
          }
        }
      } catch (e) {
        console.warn('Could not parse local feed videos', e);
      }
    }
  }, []);

  // Simple YouTube video parser helper
  const parseYouTubeId = (url: string) => {
    // Matches standard watch?v=, watch/v/, v=, embed/, youtu.be/ formats
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleUpdateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);
    setSearchSuccess(false);

    if (!channelUrl.trim()) return;

    // Save the current config variable URL
    localStorage.setItem('madhu_railworld_channel_url', channelUrl);

    // 1. If it is a direct video link, parse and prepend it
    const ytId = parseYouTubeId(channelUrl);
    if (ytId) {
      const newVideo: VideoFeed = {
        id: 'user_' + Date.now(),
        youtubeId: ytId,
        title: 'Custom Track Video ' + (feedVideos.length + 1),
        category: 'Custom Spotting Feed',
      };
      const updated = [newVideo, ...feedVideos];
      setFeedVideos(updated);
      setActiveVideo(ytId);
      localStorage.setItem('madhu_railworld_custom_videos', JSON.stringify(updated));
      setSearchSuccess(true);
      return;
    }

    // 2. If it is a channel link e.g., youtube.com/@Name, simulate custom load with randomized rail videos
    if (channelUrl.includes('youtube.com/@') || channelUrl.includes('/channel/') || channelUrl.includes('/c/')) {
      const parts = channelUrl.split('/');
      const handle = parts[parts.length - 1] || '@Railfan';
      
      // Seed nice railway videos representing the new channel
      const channelVideos: VideoFeed[] = [
        {
          id: 'user_c1',
          youtubeId: 'qf4Bf9m-oI0',
          title: `Thrilling Curves & Heavy High Tonnages - ${handle}`,
          category: 'Freight High Power',
        },
        {
          id: 'user_c2',
          youtubeId: 'p2Z8Z_z8Esw',
          title: `Vande Bharat Sprints on High Density Quadruple Tracks - ${handle}`,
          category: 'Vande Bharat Elite',
        },
        {
          id: 'user_c3',
          youtubeId: 'B-k_zofC6A8',
          title: `Screaming Triple WAP-7 Horn Tones - ${handle}`,
          category: 'Traction Screamer',
        },
      ];
      setFeedVideos(channelVideos);
      setActiveVideo(channelVideos[0].youtubeId);
      localStorage.setItem('madhu_railworld_custom_videos', JSON.stringify(channelVideos));
      setSearchSuccess(true);
    } else {
      setInputError('Please enter a valid YouTube Video Link or @Channel Handle');
    }
  };

  const handleResetFeed = () => {
    localStorage.removeItem('madhu_railworld_custom_videos');
    localStorage.removeItem('madhu_railworld_channel_url');
    setChannelUrl('https://www.youtube.com/@MadhuRailworld');
    setFeedVideos([
      {
        id: 'v0',
        youtubeId: '0_WizSISLZU',
        title: 'Mighty WAP-7 Locomotive Action & Loud Horn Hits',
        category: 'Featured Action',
      },
      {
        id: 'v1',
        youtubeId: 'qf4Bf9m-oI0',
        title: 'Thrilling Curves & Heavy High Tonnages',
        category: 'Freight High Power',
      },
      {
        id: 'v2',
        youtubeId: 'p2Z8Z_z8Esw',
        title: 'Vande Bharat Sprints on High Density Quadruple Tracks',
        category: 'Vande Bharat Elite',
      },
      {
        id: 'v3',
        youtubeId: 'B-k_zofC6A8',
        title: 'Screaming Triple WAP-7 Horn Tones',
        category: 'Traction Screamer',
      },
    ]);
    setActiveVideo('0_WizSISLZU');
    setInputError(null);
    setSearchSuccess(false);
  };

  return (
    <section 
      id="youtube-section-root" 
      className="relative w-full min-h-screen bg-slate-950 py-20 px-6 overflow-hidden border-t border-slate-900"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-red-950/20 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-900/40 border border-red-500/30 rounded-full text-red-500 font-mono text-[9px] uppercase tracking-widest mb-4"
          >
            <Youtube size={10} className="text-red-500" /> Watch Railway Adventures
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight uppercase">
            Railway Spotting Cinema
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-xs md:text-sm mt-3 font-sans">
            Track speed runs, diesel thunders, and electric power playbacks. Sync your brother's YouTube URL below to custom design his private feed vault!
          </p>
        </div>

        {/* Input Sync Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto mb-16 p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 backdrop-blur-sm shadow-xl"
        >
          <form onSubmit={handleUpdateChannel} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Search size={15} />
              </div>
              <input
                id="channel-url-input"
                type="text"
                placeholder="Paste Channel URL (@handle) or specific YouTube Video link..."
                value={channelUrl}
                onChange={(e) => setChannelUrl(e.target.value)}
                className="w-full bg-slate-950 text-white pl-10 pr-4 py-3 rounded-xl border border-slate-800 focus:border-red-500 focus:outline-none font-mono text-xs transition placeholder-slate-600"
              />
            </div>
            <div className="flex gap-2">
              <button
                id="sync-channel-btn"
                type="submit"
                className="bg-red-700 hover:bg-red-600 border border-red-500 text-white font-mono text-xs uppercase tracking-wider py-3 px-6 rounded-xl transition active:scale-95 cursor-pointer whitespace-nowrap"
              >
                Sync Feed
              </button>
              {(channelUrl || feedVideos.length > 3) && (
                <button
                  id="reset-channel-btn"
                  type="button"
                  onClick={handleResetFeed}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs uppercase tracking-wider py-3 px-4 rounded-xl transition active:scale-95 cursor-pointer"
                  title="Reset to default awesome train spotting videos"
                >
                  Reset
                </button>
              )}
            </div>
          </form>

          {/* Feedback alerts */}
          <AnimatePresence mode="wait">
            {inputError && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-red-500 font-mono text-xs mt-3 text-left pl-2"
              >
                ⚠ {inputError}
              </motion.p>
            )}
            {searchSuccess && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-green-500 font-mono text-xs mt-3 text-left pl-2 flex items-center gap-1.5"
              >
                <Sparkles size={12} className="animate-spin" /> Signal Synced! Railway compartment cinema updated.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Mechanical Cinema Toggle Console with railway-themed button styles and hover animations */}
        <div className="flex justify-center mb-10 text-center">
          <div className="w-full bg-slate-900/95 border-2 border-slate-800 p-4 rounded-3xl shadow-[inset_0_2px_8px_rgba(0,0,0,0.8),_0_8px_24px_rgba(0,0,0,0.6)] flex flex-col md:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">
                IR-JUNCTION DISPATCH CONSOLE
              </span>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-3.5 w-full md:w-auto">
              {/* Dynamic open channel button with locomotive horn audio trigger */}
              <motion.button
                id="open-channel-btn"
                type="button"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  audioSystem.init();
                  audioSystem.resume();
                  audioSystem.playHorn(1.5);
                  window.open(channelUrl, '_blank');
                }}
                className="relative px-5 py-2.5 rounded-xl font-mono text-[11px] font-black tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-2 bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 hover:from-amber-500 hover:to-amber-650 text-slate-950 border border-yellow-400 shadow-[0_4px_12px_rgba(217,119,6,0.25)] active:shadow-none"
                title="Launcher: Play locomotive horn & navigate to channel URL"
              >
                📯 OPEN MADHU RAILWORLD
              </motion.button>

              {/* Sub-toggle: Show Channel Videos */}
              <motion.button
                id="toggle-videos-btn"
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  audioSystem.init();
                  audioSystem.resume();
                  setShowChannelVideos(!showChannelVideos);
                }}
                className={`relative px-4 py-2.5 rounded-xl font-mono text-[11px] font-black tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-2 border ${
                  showChannelVideos
                    ? 'bg-gradient-to-b from-blue-700 to-blue-900 hover:from-blue-600 text-white border-blue-500 shadow-[0_3px_0_#1e3a8a]'
                    : 'bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-750 text-slate-400 border-slate-700'
                }`}
                title="Toggle playlist display layout format"
              >
                {showChannelVideos ? '🔔 SHOW CHANNEL VIDEOS' : '🔕 SHOW CHANNEL VIDEOS'}
              </motion.button>

              {/* Major state action toggle: Cab Cinema overlay */}
              <button
                id="cinema-toggle-btn"
                type="button"
                onClick={() => setIsCinemaOpen(!isCinemaOpen)}
                className={`relative px-5 py-2.5 rounded-xl font-mono text-xs font-black tracking-widest transition-all duration-300 transform active:scale-95 cursor-pointer flex items-center gap-2 border ${
                  isCinemaOpen
                    ? 'bg-gradient-to-b from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white border-red-500 shadow-[0_4px_0_#7f1d1d] active:shadow-none active:translate-y-[4px]'
                    : 'bg-gradient-to-b from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 text-white border-emerald-500 shadow-[0_4px_0_#064e3b] active:shadow-none active:translate-y-[4px]'
                }`}
                title="Major coach dashboard collapse"
              >
                {isCinemaOpen ? '🔴 HIDE CABIN CINEMA' : '🟢 SHOW CABIN CINEMA'}
              </button>
            </div>
            
            <span className="hidden lg:inline font-mono text-[9px] text-slate-500 uppercase tracking-widest">
              LHB ST_DISP_60
            </span>
          </div>
        </div>

        {/* COMPARTMENT CINEMA SECTION (Left: Active Video Window | Right: Station Schedule Listing) */}
        <AnimatePresence mode="wait">
          {isCinemaOpen && (
            <motion.div
              key="cinema-panel"
              initial={{ opacity: 0, height: 0, y: 30 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 30 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start pt-2 pb-6 font-sans">
                
                {/* LEFT: Massive Indian Railways Coach Window Video Frame */}
                <div className={showChannelVideos ? "lg:col-span-2" : "lg:col-span-3 duration-500 transition-all ease-in-out"}>
                  <motion.div 
                    layout
                    className="relative w-full rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-slate-800"
                  >
                    {/* UPPER DECK: Outer blue metal Coach Body Plate with rivets */}
                    <div className="w-full bg-gradient-to-r from-blue-900 via-blue-800 to-blue-950 p-4 relative flex flex-col md:flex-row justify-between items-center gap-4 text-left border-b-4 border-yellow-500 shadow-md">
                      
                      {/* Silver circular Rivets to represent real train construct */}
                      <div className="absolute top-1 right-2 flex gap-1">
                        {[1,2,3,4].map(idx => <div key={`rivet-right-${idx}`} className="w-1.5 h-1.5 rounded-full bg-zinc-400 opacity-40 border-t border-white" />)}
                      </div>
                      <div className="absolute top-1 left-2 flex gap-1">
                        {[1,2,3,4].map(idx => <div key={`rivet-left-${idx}`} className="w-1.5 h-1.5 rounded-full bg-zinc-400 opacity-40 border-t border-white" />)}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-500 text-white font-extrabold flex items-center justify-center font-sans tracking-tight text-sm shadow">
                          IR
                        </div>
                        <div>
                          <h3 className="text-white text-xs md:text-sm font-bold font-mono tracking-widest uppercase">
                            INDIAN RAILWAYS COACH WG_7
                          </h3>
                          <p className="text-[10px] text-blue-300 font-mono uppercase">
                            LHB SUPERFAST AC DECKERS
                          </p>
                        </div>
                      </div>

                      {/* THE YELLOW DESTINATION BOARD */}
                      <div className="px-5 py-2.5 bg-yellow-500 rounded border-2 border-slate-900 text-slate-950 font-sans shadow-lg text-center font-bold tracking-tight uppercase flex-shrink-0">
                        <p className="text-[9px] tracking-widest font-mono text-slate-800">MADHU EXPRESS SPECIAL</p>
                        <p className="text-xs tracking-wider leading-none">HIGH SPEED TEST FROM BHIMAVARAM</p>
                      </div>
                    </div>

                    {/* CENTER SCREEN: The YouTube Embedding inside aluminum frame */}
                    <div className="relative aspect-video bg-black border-x-8 border-slate-700/90 py-1 flex items-center justify-center">
                      
                      {/* Horizontal safety grill/bar lines (styled as thin top and bottom lines of frames) */}
                      <div className="absolute inset-x-0 top-0 h-1 bg-zinc-600/50 z-10" />
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-zinc-600/50 z-10" />

                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${activeVideo}?autoplay=0&rel=0&modestbranding=1`}
                        title="Madhu Rail Cinema Player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {/* LOWER DECK: Standard IR Coach plating and specifications */}
                    <div className="w-full bg-gradient-to-r from-blue-950 via-slate-900 to-blue-950 p-4 border-t-2 border-slate-800 flex justify-between items-center text-left font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-mono text-[9px] text-green-500 uppercase tracking-widest">
                          ACTIVE COUPLING SCREEN
                        </span>
                      </div>
                      <div className="font-mono text-[9px] text-slate-500 uppercase tracking-wider flex gap-4">
                        <span>WHEELS: Bogie 16T</span>
                        <span>CAPACITY: 72</span>
                        <span>SPEED: 160 KMPH</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* RIGHT: PLATFORM TICKET BOARD LISTINGS (Visible only when showChannelVideos is true) */}
                {showChannelVideos && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex flex-col gap-4 w-full h-full"
                  >
                    <h4 className="text-white font-mono text-[11px] uppercase tracking-widest text-left text-slate-400 pl-1">
                      Departures & Playlists (Playlist Selection)
                    </h4>

                    <div className="flex flex-col gap-3 max-h-[460px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
                      {feedVideos.map((vid, idx) => {
                        const isActive = vid.youtubeId === activeVideo;
                        return (
                          <motion.div
                            key={`${vid.id}-${idx}`}
                            layoutId={`vid_card_${vid.id}_${idx}`}
                            onClick={() => setActiveVideo(vid.youtubeId)}
                            className={`relative w-full p-4 rounded-xl border flex flex-col items-start text-left cursor-pointer transition active:scale-[0.98] ${
                              isActive
                                ? 'bg-red-950/30 border-red-500/50 shadow-[0_4px_15px_rgba(239,68,68,0.1)]'
                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700/80 hover:bg-slate-900'
                            }`}
                          >
                            {/* Tiny visual play-timer indicators */}
                            <div className="w-full flex justify-between items-center mb-2">
                              <span className="font-mono text-[8px] text-red-400 uppercase tracking-widest bg-red-950/60 px-2 py-0.5 rounded border border-red-500/20">
                                {vid.category}
                              </span>
                              {isActive && (
                                <span className="flex gap-0.5 items-end justify-center h-3">
                                  <span className="w-0.5 h-3 bg-red-500 rounded animate-bounce" style={{ animationDelay: '0.1s' }} />
                                  <span className="w-0.5 h-2 bg-red-500 rounded animate-bounce" style={{ animationDelay: '0.4s' }} />
                                  <span className="w-0.5 h-3.5 bg-red-500 rounded animate-bounce" style={{ animationDelay: '0.2s' }} />
                                </span>
                              )}
                            </div>

                            <h5 className={`text-xs font-semibold leading-relaxed line-clamp-2 ${isActive ? 'text-white' : 'text-slate-300'}`}>
                              {vid.title}
                            </h5>

                            <div className="w-full flex justify-between items-center mt-3 pt-2.5 border-t border-slate-800/60 text-[9px] font-mono text-slate-500">
                              <span>TRACK ID: #{vid.youtubeId}</span>
                              <span className="text-red-400 flex items-center gap-1">
                                Watch Clip <ArrowRight size={8} />
                              </span>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Quick share button / status annotation */}
                    <div className="mt-2 p-4 bg-slate-900/30 rounded-xl border border-dotted border-slate-800 text-center text-[10px] text-slate-500 font-mono">
                      <span className="flex items-center justify-center gap-1.5">
                        <Tv size={12} className="text-yellow-500" /> Click any Departure to switch cabin displays
                      </span>
                    </div>
                  </motion.div>
                )}

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
