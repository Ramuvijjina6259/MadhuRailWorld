import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GalleryImage } from '../types';
import { Upload, X, ZoomIn, Calendar, Camera, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import godavariBridgeImg from '../assets/godavari_bridge.jpeg';
import steamHeritageImg from '../assets/steam_heritage.jpeg';
import firstElectricTrainImg from '../assets/first_electric_train.jpeg';
import biggestTrainAccidentImg from '../assets/biggest_train_accident.jpg';
import firstDieselLocomotiveImg from '../assets/first_diesel_locomotive.webp';
import longestRunningTrainImg from '../assets/longest_running_train.jpg';

export default function GallerySection() {
  const [images, setImages] = useState<GalleryImage[]>([
    {
      id: 'g_steam',
      url: steamHeritageImg,
      src: steamHeritageImg,
      image: steamHeritageImg,
      title: 'Captured Steam Heritage',
      caption: 'Steam trains in India are a preserved heritage. While regular main-line steam operations ended in 1995, you can still experience operational historic steam engines on specific tourist routes, heritage hill railways, and during national holiday special runs across the country',
      date: 'JUN 08, 2026'
    },
    {
      id: 'g1',
      url: biggestTrainAccidentImg,
      src: biggestTrainAccidentImg,
      image: biggestTrainAccidentImg,
      title: 'Biggest Train Accident in India',
      caption: 'The railroad accident in India on June 6, 1981, stands as one of the most devastating disasters in railway history, with an official death toll of 800 and over 100 injuries after a tornado derailed a train in Bihar, causing it to plunge into the Bagmati River',
      date: 'JUN 06, 1981'
    },
    {
      id: 'g2',
      url: firstElectricTrainImg,
      src: firstElectricTrainImg,
      image: firstElectricTrainImg,
      title: 'First Electric Train in India',
      caption: "India's first electric train ran on February 3, 1925. It was an Electric Multiple Unit (EMU) that operated between Bombay Victoria Terminus (now CSMT) and Kurla on the Harbour Line, covering a distance of roughly 16 kilometers on a 1500-volt DC system",
      date: 'FEB 03, 1925'
    },
    {
      id: 'g3',
      url: firstDieselLocomotiveImg,
      src: firstDieselLocomotiveImg,
      image: firstDieselLocomotiveImg,
      title: 'First Diesel Locomotive in India',
      caption: "India's first mainline diesel-electric locomotive was the WDM1, imported from the American Locomotive Company (ALCO) in New York in 1957. Indian Railways procured about 100 of these 1,950-horsepower single-cab engines, which were used primarily for freight and mixed passenger duties.The WDM1 marked a major technological transition for Indian Railways, ushering in the diesel era before the highly successful, domestically built WDM2 class took over in the 1960s",
      date: '1957'
    },
    {
      id: 'g4',
      url: godavariBridgeImg,
      title: 'GODAVARI ROAD-CUM-RAIL BRIDGE',
      src: godavariBridgeImg,
      image: godavariBridgeImg,
      caption: 'The Godavari Road-cum-Rail Bridge is the longest train bridge in Andhra Pradesh. Spanning 4.1 km across the Godavari River between Kovvur and Rajahmundry, it features a single-track rail deck on the bottom and a road deck on top',
      date: 'OCT 24, 2024'
    },
    {
      id: 'g5',
      url: longestRunningTrainImg,
      src: longestRunningTrainImg,
      image: longestRunningTrainImg,
      title: 'Longest Running Train in India',
      caption: "The Dibrugarh–Kanyakumari Vivek Express (Train Nos. 15905/15906) is the longest-running train in India. It connects the northeastern state of Assam to the southernmost tip of mainland India in Tamil Nadu, covering the greatest distance and travel time",
      date: 'NOV 19, 2011'
    }
  ]);

  const [activeImageIdx, setActiveImageIdx] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync uploaded images with localStorage
  useEffect(() => {
    const saved = localStorage.getItem('madhu_railworld_uploaded_images');
    if (saved) {
      try {
        const parsed: GalleryImage[] = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) {
          const uniqueUserImages: GalleryImage[] = [];
          const seenImageIds = new Set<string>();
          const seenUrls = new Set<string>();
          parsed.forEach((img: GalleryImage) => {
            if (img && img.id && img.url) {
              if (!seenImageIds.has(img.id) && !seenUrls.has(img.url)) {
                seenImageIds.add(img.id);
                seenUrls.add(img.url);
                uniqueUserImages.push(img);
              }
            }
          });
          // Prepend user uploads to active list, ensuring no duplicates on default seed id
          const filteredSeed = images.filter(img => !img.isUserUploaded && !seenImageIds.has(img.id));
          setImages([...uniqueUserImages, ...filteredSeed]);
        }
      } catch (e) {
        console.warn('Could not parse uploaded images list', e);
      }
    }
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file only.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;

      const newImage: GalleryImage = {
        id: 'uploaded_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        url: dataUrl,
        src: dataUrl,
        title: file.name.substring(0, file.name.lastIndexOf('.')) || 'Uploaded Train Spot',
        caption: `Custom Railfan snapshot uploaded at ${new Date().toLocaleDateString()}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        isUserUploaded: true
      };

      const updated = [newImage, ...images];
      setImages(updated);
      
      // Save only user uploaded images to localstorage to avoid heavy sizes
      const userUploadedOnly = updated.filter(img => img.isUserUploaded);
      localStorage.setItem('madhu_railworld_uploaded_images', JSON.stringify(userUploadedOnly));
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteImage = (imgId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = images.filter(img => img.id !== imgId);
    setImages(updated);

    const userUploadedOnly = updated.filter(img => img.isUserUploaded);
    localStorage.setItem('madhu_railworld_uploaded_images', JSON.stringify(userUploadedOnly));

    if (activeImageIdx !== null && images[activeImageIdx]?.id === imgId) {
      setActiveImageIdx(null);
    }
  };

  // Lightbox navigational controls
  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeImageIdx === null) return;
    setActiveImageIdx((activeImageIdx + 1) % images.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeImageIdx === null) return;
    setActiveImageIdx((activeImageIdx - 1 + images.length) % images.length);
  };

  return (
    <section 
      id="gallery-section-root" 
      className="relative w-full min-h-screen bg-slate-950 py-24 px-6 overflow-hidden border-t border-slate-900"
    >
      <div className="max-w-6xl mx-auto relative z-10">

        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-950/40 border border-red-500/30 rounded-full text-red-500 font-mono text-[9px] uppercase tracking-widest mb-4"
          >
            <Camera size={10} /> RAILFAN GALLERY ARCHIVE
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight uppercase">
            Captured Spots & Vault
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-xs md:text-sm mt-3 font-sans">
            A beautiful masonry layout of Indian Railways photography. Drag and drop your own train captures or mobile shots here to display them on the main grid!
          </p>
        </div>

        {/* DRAG AND DROP FILE UPLOAD AREA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
          className={`max-w-3xl mx-auto mb-16 p-8 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 select-none ${
            dragActive 
              ? 'border-yellow-500 bg-yellow-500/5 shadow-[0_0_20px_rgba(234,179,8,0.15)]' 
              : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60'
          }`}
        >
          <input
            id="gallery-file-input"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="p-4 rounded-full bg-slate-950/80 border border-slate-800 text-red-500 mb-4 group-hover:scale-110 transition-transform">
            <Upload className="w-6 h-6 animate-bounce" style={{ animationDuration: '2.5s' }} />
          </div>

          <h4 className="text-white text-sm font-bold font-mono tracking-wide uppercase mb-1">
            {dragActive ? 'Drop Rail Photo Here' : 'Drag & Drop Train Capture'}
          </h4>
          <p className="text-slate-500 text-xs max-w-sm mt-1 leading-relaxed">
            Supports JPEG, PNG formats. Files undergo instant data-base64 conversion. No server uploading is requested, making loading extremely fast.
          </p>
        </motion.div>

        {/* MASONRY PICTURES GRID */}
        {images.length === 0 ? (
          <div className="w-full text-center py-20 border border-dashed border-slate-900 rounded-2xl bg-slate-900/10">
            <p className="font-mono text-xs text-slate-600 uppercase">Gallery Vault Empty. Choose images above.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
            {images.map((card, idx) => (
              <motion.div
                key={`${card.id}-${idx}`}
                layout
                whileHover={{ y: -4 }}
                onClick={() => setActiveImageIdx(idx)}
                className="relative group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.15)] hover:border-slate-700/60 transition break-inside-avoid"
              >
                {/* Visual Image container with fallback coloring */}
                <div className="relative overflow-hidden w-full h-auto bg-slate-950">
                  <img
                    src={card.src || card.image || card.url}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-cover max-h-[480px] group-hover:scale-105 transition-transform duration-500 select-none pointer-events-none"
                    onError={(e) => console.log("Image load error:", e)}
                  />
                  {/* Subtle black overlay on hover */}
                  <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/45 transition-colors duration-300" />
                </div>

                {/* Detail Description overlay on hover */}
                <div className="p-5 flex flex-col items-start text-left bg-gradient-to-t from-slate-950 via-slate-950/90 to-slate-905 border-t border-slate-800">
                  <div className="flex justify-between items-center w-full mb-1">
                    <span className="font-mono text-[9px] text-yellow-500 tracking-wider uppercase flex items-center gap-1">
                      <Calendar size={10} /> {card.date}
                    </span>
                    
                    {card.isUserUploaded && (
                      <button
                        id={`delete-image-${card.id}`}
                        onClick={(e) => handleDeleteImage(card.id, e)}
                        className="text-slate-500 hover:text-red-500 p-1 rounded hover:bg-slate-950/60 transition cursor-pointer"
                        title="Delete custom upload"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>

                  <h4 className="text-white text-xs md:text-sm font-bold tracking-wide uppercase">
                    {card.title}
                  </h4>
                  <p className="text-slate-400 text-[10px] md:text-[11px] leading-relaxed mt-1 line-clamp-2">
                    {card.caption}
                  </p>
                </div>

                {/* Shimmering glass zoom icon */}
                <div className="absolute top-4 right-4 p-2.5 rounded-full bg-slate-950/75 border border-slate-800/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <ZoomIn size={12} className="text-white" />
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>

      {/* FULLSCREEN CINEMATIC LIGHTBOX OVERLAY */}
      <AnimatePresence>
        {activeImageIdx !== null && images[activeImageIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveImageIdx(null)}
            className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col justify-between items-center p-4 md:p-8 select-none"
          >
            {/* Upper control header */}
            <div className="w-full max-w-5xl flex justify-between items-center z-10 text-white">
              <span className="font-mono text-xs text-slate-400 uppercase tracking-widest">
                CABIN SLIDE {activeImageIdx + 1} OF {images.length}
              </span>

              <button
                id="close-lightbox-btn"
                onClick={() => setActiveImageIdx(null)}
                className="p-2.5 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700/80 hover:text-red-500 transition cursor-pointer flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* Core picture slides with horizontal togglers */}
            <div className="w-full max-w-5xl flex-1 flex justify-between items-center gap-4 relative py-6">
              
              {/* Left Selector Arrow */}
              <button
                id="prev-lightbox-btn"
                onClick={handlePrev}
                className="p-3 rounded-full bg-slate-900/60 border border-slate-800/80 hover:text-yellow-500 hover:border-yellow-500/40 text-white cursor-pointer z-10 transition active:scale-95 flex items-center justify-center"
              >
                <ArrowLeft size={16} />
              </button>

              {/* Active Image Visual Display */}
              <div 
                className="max-h-[70vh] flex items-center justify-center relative overflow-hidden"
                onClick={(e) => e.stopPropagation()} // stop auto-dismiss clicks on core photo
              >
                <motion.img
                  key={`lightbox-img-${images[activeImageIdx].id}-${activeImageIdx}`}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1.0, opacity: 1 }}
                  exit={{ scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  src={images[activeImageIdx].src || images[activeImageIdx].image || images[activeImageIdx].url}
                  alt={images[activeImageIdx].title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[66vh] md:max-h-[68vh] object-contain rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.8)] border border-slate-900 select-none"
                  onError={(e) => console.log("Lightbox Image load error:", e)}
                />
              </div>

              {/* Right Selector Arrow */}
              <button
                id="next-lightbox-btn"
                onClick={handleNext}
                className="p-3 rounded-full bg-slate-900/60 border border-slate-800/80 hover:text-yellow-500 hover:border-yellow-500/40 text-white cursor-pointer z-10 transition active:scale-95 flex items-center justify-center"
              >
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Bottom descriptions slide deck details */}
            <div 
              className="w-full max-w-3xl bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-left mb-4 shadow-xl z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-mono text-[10px] text-yellow-500 tracking-wider uppercase block mb-1">
                {images[activeImageIdx].date} || CAPTURED VIA LANDMARK SYSTEM
              </span>
              <h3 className="text-white text-base md:text-xl font-bold uppercase tracking-wide">
                {images[activeImageIdx].title}
              </h3>
              <p className="text-slate-300 text-xs md:text-sm mt-2 leading-relaxed">
                {images[activeImageIdx].caption}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
