import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Trophy, Sparkles, AlertTriangle, TrainFront, ShieldAlert, Cpu } from 'lucide-react';
import { audioSystem } from './AudioEngine';

interface Obstacle {
  x: number;
  width: number;
  height: number;
  speed: number;
  passed: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

// Custom hook to play a subtle 'clack-clack' railway audio loop when the train is moving
function useRailwayAudioLoop(isPlaying: boolean, isSoundEnabled: boolean, speedRef: React.MutableRefObject<number>) {
  useEffect(() => {
    if (!isPlaying || !isSoundEnabled) return;

    let timeoutId: any = null;

    const playClickClack = () => {
      audioSystem.init();
      audioSystem.resume();
      audioSystem.playClickClackSound();
      
      const currentSpeed = speedRef.current || 6;
      // Synthesize railway joint spacing: as the train runs faster, wheels hit rail gaps more frequently.
      const interval = Math.max(450, 1600 - (currentSpeed * 90));
      timeoutId = setTimeout(playClickClack, interval);
    };

    // Begin loop with a small introductory delay once the train is dispatching
    timeoutId = setTimeout(playClickClack, 600);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [isPlaying, isSoundEnabled, speedRef]);
}

export default function TrainGame() {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAMEOVER'>('START');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Gameplay parameters
  const gameSpeedRef = useRef<number>(6);
  const trainYRef = useRef<number>(200);
  const trainVelocityYRef = useRef<number>(0);
  const isJumpingRef = useRef<boolean>(false);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const frameCountRef = useRef<number>(0);
  const nextObstacleInRef = useRef<number>(100);
  const animationFrameIdRef = useRef<number | null>(null);

  // Trigger the immersive clack-clack audio loop while playing
  useRailwayAudioLoop(gameState === 'PLAYING', soundEnabled, gameSpeedRef);

  // Ground level relative to canvas height
  const CONST_GROUND_Y = 240;
  const CONST_TRAIN_HEIGHT = 42;
  const CONST_TRAIN_WIDTH = 110;
  const CONST_GRAVITY = 0.6;
  const CONST_JUMP_FORCE = -11.5;

  // Load High Score
  useEffect(() => {
    const saved = localStorage.getItem('madhu_railworld_game_highscore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  // Synthesize game sounds
  const playSynthSound = (type: 'JUMP' | 'CRASH' | 'START' | 'MILESTONE') => {
    if (!soundEnabled) return;

    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (type === 'JUMP') {
        // Indian Railways WAP-7 characteristic dual-tone horn spurts
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        // 311Hz & 370Hz WAP-7 dual tonality
        osc1.frequency.setValueAtTime(311, ctx.currentTime);
        osc2.frequency.setValueAtTime(370, ctx.currentTime);

        gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.36);
        osc2.stop(ctx.currentTime + 0.36);
      } else if (type === 'CRASH') {
        // High severity emergency braking hiss & crash rumble
        const bufferSize = ctx.sampleRate * 0.5; // Half second
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.45);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.48);

        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noise.start();
        noise.stop(ctx.currentTime + 0.5);

        // Sub bass thump
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(120, ctx.currentTime);
        bOsc.frequency.linearRampToValueAtTime(10, ctx.currentTime + 0.3);
        bGain.gain.setValueAtTime(0.2, ctx.currentTime);
        bGain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        bOsc.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start();
        bOsc.stop(ctx.currentTime + 0.3);

      } else if (type === 'START') {
        // Station entry 4-tone platform bell chord (C5 - E5 - G5 - C6)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
          
          gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.06, ctx.currentTime + idx * 0.12 + 0.02);
          gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.4);

          osc.connect(gainNode);
          gainNode.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.12);
          osc.stop(ctx.currentTime + idx * 0.12 + 0.45);
        });
      } else if (type === 'MILESTONE') {
        // Direct chime bell to mark scores
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
        
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch (e) {
      console.warn('Web Audio synthesis not allowed or supported by environment layout:', e);
    }
  };

  // Keyboard Jump triggers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  const triggerJump = () => {
    if (gameState !== 'PLAYING') return;
    if (!isJumpingRef.current) {
      trainVelocityYRef.current = CONST_JUMP_FORCE;
      isJumpingRef.current = true;
      playSynthSound('JUMP');
      
      // Inject some spark particles underneath
      for (let i = 0; i < 8; i++) {
        particlesRef.current.push({
          x: 100 + 10,
          y: trainYRef.current + CONST_TRAIN_HEIGHT,
          vx: -3 - Math.random() * 4,
          vy: Math.random() * 2 - 1,
          color: '#ef4444',
          size: Math.random() * 3 + 1,
          life: 0,
          maxLife: 20 + Math.random() * 15
        });
      }
    }
  };

  const handleStartGame = () => {
    playSynthSound('START');
    setGameState('PLAYING');
    setScore(0);
    gameSpeedRef.current = 6;
    trainYRef.current = CONST_GROUND_Y - CONST_TRAIN_HEIGHT;
    trainVelocityYRef.current = 0;
    isJumpingRef.current = false;
    obstaclesRef.current = [];
    particlesRef.current = [];
    frameCountRef.current = 0;
    nextObstacleInRef.current = 80;
  };

  const handleGameOver = () => {
    playSynthSound('CRASH');
    setGameState('GAMEOVER');
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('madhu_railworld_game_highscore', score.toString());
    }
  };

  // Game Core Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localScore = 0;

    const loop = () => {
      frameCountRef.current++;

      // Increase speed slightly over time
      if (frameCountRef.current % 300 === 0) {
        gameSpeedRef.current += 0.5;
        playSynthSound('MILESTONE');
      }

      // Increment distance-based score every 5 frames
      if (frameCountRef.current % 5 === 0) {
        localScore += 1;
        setScore(localScore);
      }

      // 1. UPDATE PHYSICS
      // Train physics gravity mechanics
      trainYRef.current += trainVelocityYRef.current;
      trainVelocityYRef.current += CONST_GRAVITY;

      const restY = CONST_GROUND_Y - CONST_TRAIN_HEIGHT;
      if (trainYRef.current >= restY) {
        trainYRef.current = restY;
        trainVelocityYRef.current = 0;
        isJumpingRef.current = false;
      }

      // Spawn Obstacles
      nextObstacleInRef.current--;
      if (nextObstacleInRef.current <= 0) {
        // Red signal post obstacles or electric line faults
        obstaclesRef.current.push({
          x: canvas.width + 20,
          width: 24,
          height: 52 + Math.random() * 24,
          speed: gameSpeedRef.current,
          passed: false
        });
        // Randomize gap between obstacles to keep game thrilling
        nextObstacleInRef.current = 100 + Math.random() * 80 - gameSpeedRef.current * 4;
        if (nextObstacleInRef.current < 55) nextObstacleInRef.current = 55;
      }

      // Update Obstacles position
      obstaclesRef.current.forEach((obs) => {
        obs.x -= obs.speed;
      });

      // Filter out off-canvas obstacles
      obstaclesRef.current = obstaclesRef.current.filter((obs) => obs.x + obs.width > -50);

      // Continuous Catenary sparks
      if (frameCountRef.current % 4 === 0) {
        // Electric wire sits around Y = 120
        particlesRef.current.push({
          x: 100 + 40 + Math.random() * 30,
          y: 110,
          vx: -gameSpeedRef.current - (Math.random() * 2),
          vy: Math.random() * 1.5 - 0.75,
          color: Math.random() > 0.4 ? '#38bdf8' : '#e0f2fe',
          size: Math.random() * 2.5 + 0.8,
          life: 0,
          maxLife: 15 + Math.random() * 10
        });
      }

      // Update Particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
      });
      particlesRef.current = particlesRef.current.filter(p => p.life < p.maxLife);

      // Collision Detections
      let crashed = false;
      const trainBox = {
        left: 100 + 10,
        right: 100 + CONST_TRAIN_WIDTH - 15,
        top: trainYRef.current + 4,
        bottom: trainYRef.current + CONST_TRAIN_HEIGHT
      };

      obstaclesRef.current.forEach((obs) => {
        const obstacleBox = {
          left: obs.x + 3,
          right: obs.x + obs.width - 3,
          top: CONST_GROUND_Y - obs.height,
          bottom: CONST_GROUND_Y
        };

        if (
          trainBox.right > obstacleBox.left &&
          trainBox.left < obstacleBox.right &&
          trainBox.bottom > obstacleBox.top &&
          trainBox.top < obstacleBox.bottom
        ) {
          crashed = true;
        }
      });

      if (crashed) {
        handleGameOver();
        return;
      }

      // 2. RENDER STAGE
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dynamic metal background sky
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      skyGradient.addColorStop(0, '#020617'); // slate-950
      skyGradient.addColorStop(1, '#0f172a'); // slate-900
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars in the distance scrolling slowly
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      for (let i = 0; i < 20; i++) {
        const starX = (i * 50 - (frameCountRef.current * 0.25)) % canvas.width;
        const finalStarX = starX < 0 ? starX + canvas.width : starX;
        ctx.fillRect(finalStarX, 30 + (i % 3) * 20, 1.5, 1.5);
      }

      // Draw Overhead Catenary Electric Wire
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 110);
      ctx.lineTo(canvas.width, 110);
      ctx.stroke();

      // Catenary Masts (Electric poles passing by)
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 4; i++) {
        const mastX = (i * 240 - (frameCountRef.current * gameSpeedRef.current * 0.8)) % (canvas.width + 100);
        const finalMastX = mastX < -50 ? mastX + canvas.width + 150 : mastX;
        
        // vertical post
        ctx.fillRect(finalMastX, 40, 8, CONST_GROUND_Y - 40);
        // bracket arm
        ctx.fillStyle = '#475569';
        ctx.fillRect(finalMastX, 105, 30, 4);
        ctx.fillStyle = '#1e293b';
      }

      // Draw Track wooden sleepers
      ctx.fillStyle = '#450a0a'; // dark red mahogany sleepers
      const sleeperSpacing = 35;
      const sleeperSpeed = gameSpeedRef.current;
      const sleeperOffset = (frameCountRef.current * sleeperSpeed) % sleeperSpacing;
      for (let x = -sleeperSpacing; x < canvas.width + sleeperSpacing; x += sleeperSpacing) {
        ctx.fillRect(x - sleeperOffset, CONST_GROUND_Y + 5, 8, 12);
      }

      // Double steel rails
      ctx.fillStyle = '#64748b'; // slate-500 silver lining
      ctx.fillRect(0, CONST_GROUND_Y, canvas.width, 4);
      ctx.fillStyle = '#cbd5e1'; // polished steel running edge
      ctx.fillRect(0, CONST_GROUND_Y + 4, canvas.width, 2);

      // Draw Obstacles (Red signal hazard posts)
      obstaclesRef.current.forEach((obs) => {
        // Steel ladder frame
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(obs.x + 8, CONST_GROUND_Y - obs.height, 8, obs.height);
        
        ctx.fillStyle = '#334155';
        ctx.fillRect(obs.x + 4, CONST_GROUND_Y - obs.height - 2, 16, 4);

        // Signal round head
        ctx.beginPath();
        ctx.arc(obs.x + 12, CONST_GROUND_Y - obs.height + 6, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#020617';
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Glistening Warning Aspect RED light pulsating
        const pulse = Math.abs(Math.sin(frameCountRef.current * 0.15));
        
        // Halo emission
        const glowRad = 6 + pulse * 7;
        const radGlow = ctx.createRadialGradient(
          obs.x + 12, CONST_GROUND_Y - obs.height + 6, 2,
          obs.x + 12, CONST_GROUND_Y - obs.height + 6, glowRad
        );
        radGlow.addColorStop(0, 'rgba(239, 68, 68, 1)');
        radGlow.addColorStop(0.3, 'rgba(239, 68, 68, 0.6)');
        radGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
        
        ctx.beginPath();
        ctx.arc(obs.x + 12, CONST_GROUND_Y - obs.height + 6, glowRad, 0, Math.PI * 2);
        ctx.fillStyle = radGlow;
        ctx.fill();

        // Core light
        ctx.beginPath();
        ctx.arc(obs.x + 12, CONST_GROUND_Y - obs.height + 6, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      });

      // Draw Particles/Electric lines sparks
      particlesRef.current.forEach((p) => {
        const opacity = 1 - (p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      });

      // 3. DRAW PROCEDURAL WAP-7 LOCOMOTIVE
      const tX = 100;
      const tY = trainYRef.current;

      // Draw headlamp beams cutting the dark
      const headlampGradient = ctx.createLinearGradient(tX + CONST_TRAIN_WIDTH, tY + 25, tX + CONST_TRAIN_WIDTH + 140, tY + 45);
      headlampGradient.addColorStop(0, 'rgba(251, 191, 36, 0.7)');
      headlampGradient.addColorStop(0.5, 'rgba(251, 191, 36, 0.25)');
      headlampGradient.addColorStop(1, 'rgba(251, 191, 36, 0)');
      
      ctx.beginPath();
      ctx.moveTo(tX + CONST_TRAIN_WIDTH - 5, tY + 21);
      ctx.lineTo(tX + CONST_TRAIN_WIDTH + 150, tY + 5);
      ctx.lineTo(tX + CONST_TRAIN_WIDTH + 150, tY + 55);
      ctx.closePath();
      ctx.fillStyle = headlampGradient;
      ctx.fill();

      // Pantographs (Two metal diamonds expanding to electric wire on top)
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;

      // Front Pantograph
      ctx.beginPath();
      ctx.moveTo(tX + 30, tY);
      ctx.lineTo(tX + 42, tY - 14);
      ctx.lineTo(tX + 34, tY - 26);
      ctx.lineTo(tX + 44, tY - 26); // contact plate riding the wire
      ctx.stroke();

      // Rear Pantograph (folded down or also raised)
      ctx.beginPath();
      ctx.moveTo(tX + 80, tY);
      ctx.lineTo(tX + 70, tY - 10);
      ctx.lineTo(tX + 76, tY - 16);
      ctx.lineTo(tX + 68, tY - 16);
      ctx.stroke();

      // Tiny safety lightning emblem under pantograph
      ctx.fillStyle = '#eab308';
      ctx.fillRect(tX + 39, tY - 27, 2, 2);

      // Main Cab body block
      ctx.fillStyle = '#0284c7'; // Sky-blue primary body WAP-7
      // Draw body curved corners
      ctx.beginPath();
      ctx.roundRect(tX, tY, CONST_TRAIN_WIDTH, CONST_TRAIN_HEIGHT - 10, [6, 6, 2, 2]);
      ctx.fill();

      // Metallic frame highlight / Dual twin cab panels
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(tX + 1, tY + 1, CONST_TRAIN_WIDTH - 2, CONST_TRAIN_HEIGHT - 12, [5, 5, 1, 1]);
      ctx.stroke();

      // Sharp Red stripe in the middle (classic Indian Railways electric theme)
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(tX, tY + 14, CONST_TRAIN_WIDTH, 7);

      // Yellow speed lining decoration below safety band
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(tX, tY + 21, CONST_TRAIN_WIDTH, 2);

      // Driver cab front window - Left side representation
      ctx.fillStyle = '#0f172a'; // Glass block
      ctx.beginPath();
      ctx.roundRect(tX + 4, tY + 3, 16, 12, [3, 2, 2, 2]);
      ctx.fill();

      // Driver cab Front window - Right side representation (aerodynamic dual cab)
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(tX + CONST_TRAIN_WIDTH - 20, tY + 3, 16, 12, [2, 3, 2, 2]);
      ctx.fill();

      // Side engine compartment ventilation grilles
      ctx.fillStyle = '#475569';
      for (let g = 0; g < 4; g++) {
        ctx.fillRect(tX + 28 + g * 13, tY + 4, 8, 8);
      }

      // Classic IR side technical white markings
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 5px Courier New';
      ctx.fillText("WAP-7 30215", tX + 32, tY + 28);
      ctx.fillText("RPM/GZB", tX + 32, tY + 34);

      // Under-chassis dark iron backing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tX + 6, tY + CONST_TRAIN_HEIGHT - 10, CONST_TRAIN_WIDTH - 12, 6);

      // Rolling Axles bogies & spinning wheels (Two bogies, 3 axles each)
      ctx.fillStyle = '#334155';
      const wheelRadius = 7.5;
      const spinAngle = (frameCountRef.current * 0.25) % (Math.PI * 2);

      // Front bogie wheels (X coordinates: tX + 20, tX + 36, tX + 52)
      const frontWheels = [tX + 18, tX + 33, tX + 48];
      frontWheels.forEach((cx) => {
        const cy = tY + CONST_TRAIN_HEIGHT - 5;
        // bogie steel linkage frame behind wheel
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cx - 9, cy - 2, 18, 4);

        // draw wheel
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius, 0, Math.PI * 2);
        ctx.fill();

        // outer steel rim
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius, 0, Math.PI * 2);
        ctx.stroke();

        // tire spikes spin lines
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(spinAngle) * wheelRadius, cy + Math.sin(spinAngle) * wheelRadius);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(spinAngle + Math.PI) * wheelRadius, cy + Math.sin(spinAngle + Math.PI) * wheelRadius);
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Rear bogie wheels (X coordinates: tX + 65, tX + 80, tX + 95)
      const rearWheels = [tX + 66, tX + 81, tX + 96];
      rearWheels.forEach((cx) => {
        const cy = tY + CONST_TRAIN_HEIGHT - 5;
        // bogie steel linkage frame behind wheel
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cx - 9, cy - 2, 18, 4);

        // draw wheel
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius, 0, Math.PI * 2);
        ctx.fill();

        // outer steel rim
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius, 0, Math.PI * 2);
        ctx.stroke();

        // tire spikes spin lines
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(spinAngle) * wheelRadius, cy + Math.sin(spinAngle) * wheelRadius);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(spinAngle + Math.PI) * wheelRadius, cy + Math.sin(spinAngle + Math.PI) * wheelRadius);
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Active headlamp bulb highlight
      ctx.beginPath();
      ctx.arc(tX + CONST_TRAIN_WIDTH - 2, tY + 23, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fce7f3';
      ctx.fill();

      // Recursively request next animation frame
      animationFrameIdRef.current = requestAnimationFrame(loop);
    };

    animationFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [gameState, soundEnabled]);

  return (
    <section 
      id="train-game-section-root" 
      className="relative w-full py-16 px-6 bg-slate-950 border-t border-slate-900 overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-950/15 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-950/50 border border-blue-500/30 rounded-full text-blue-400 font-mono text-[9px] uppercase tracking-widest mb-3"
          >
            <Cpu size={10} className="text-blue-400" /> KAVACH Collision Avoidance Simulation
          </motion.div>
          <h2 className="text-2.5xl md:text-4xl font-extrabold text-white uppercase tracking-tight">
            High-Speed Track Run
          </h2>
          <p className="max-w-lg mx-auto text-slate-400 text-xs mt-2">
            Steer the mighty WAP-7 locomotive past high voltage masts and jump over red signal hazards! Play with sound enabled to hear the legendary dual-tone horns.
          </p>
        </div>

        {/* Outer Dashboard Cabinet Frame */}
        <div className="relative p-2 md:p-4 rounded-3xl bg-slate-900 border-4 border-slate-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden">
          
          {/* Audio toggle rail & top status */}
          <div className="flex justify-between items-center px-4 py-2 bg-slate-950/80 rounded-t-xl border-b border-slate-800 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">
                CABIN CONSOLE PORTABLE V1.02
              </span>
            </div>
            
            {/* Live stats display */}
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-1">
                <Trophy size={11} className="text-yellow-500" />
                <span className="font-mono text-[10px] text-slate-400 uppercase">
                  HIGH SCORE: <strong className="text-yellow-400">{highScore} m</strong>
                </span>
              </div>
              <button
                id="toggle-sound-game"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`py-0.5 px-2 rounded font-mono text-[8px] uppercase tracking-wider transition ${
                  soundEnabled 
                    ? 'bg-blue-900/30 text-blue-400 border border-blue-500/30' 
                    : 'bg-slate-800 text-slate-500 border border-slate-700'
                }`}
              >
                {soundEnabled ? '🔈 Sound ON' : '🔇 Sound OFF'}
              </button>
            </div>
          </div>

          {/* Interactive Stage Canvas Container */}
          <div className="relative w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800">
            <canvas
              id="wap7-game-screen"
              ref={canvasRef}
              width={800}
              height={300}
              onClick={triggerJump}
              onTouchStart={(e) => {
                e.preventDefault();
                triggerJump();
              }}
              className="w-full bg-slate-950 text-white block max-md:aspect-[8/3] max-md:h-60"
            />

            {/* SCREEN OVERLAYS ACCORDING TO STATE */}
            <AnimatePresence>
              {gameState === 'START' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-950/85 flex flex-col items-center justify-center p-6 text-center z-20 backdrop-blur-sm"
                >
                  <motion.div
                    animate={{ scale: [1, 1.03, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                    className="w-14 h-14 rounded-full bg-blue-900/40 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4"
                  >
                    <TrainFront size={28} className="text-blue-400 animate-pulse" />
                  </motion.div>
                  
                  <h3 className="text-xl md:text-2xl font-black font-tech text-white uppercase tracking-wider mb-2">
                    ENGAGE THROTTLE
                  </h3>
                  <p className="max-w-xs text-slate-400 text-[10px] md:text-xs mb-6 leading-relaxed">
                    Set WAP-7 electric traction coordinates. Avoid red hazard signals to safe-guard the passengers.
                  </p>

                  <button
                    id="start-button-game"
                    onClick={handleStartGame}
                    className="flex items-center gap-2 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-mono text-xs uppercase tracking-widest py-3 px-8 rounded-xl border border-red-500/40 shadow-[0_4px_15px_rgba(220,38,38,0.3)] transition active:scale-95 cursor-pointer font-bold"
                  >
                    <Play size={12} fill="white" /> Dispatch Train
                  </button>
                  
                  <span className="font-mono text-[8px] text-slate-600 mt-4 uppercase tracking-widest">
                    Press [SPACEBAR] or TAP Canvas to Jump
                  </span>
                </motion.div>
              )}

              {gameState === 'PLAYING' && (
                <div className="absolute top-4 left-4 pointer-events-none flex flex-col items-start gap-1 p-3 bg-slate-950/70 border border-slate-900/80 backdrop-blur-md rounded-xl">
                  <span className="font-mono text-[8px] text-red-500 uppercase tracking-widest">Speed Monitor</span>
                  <span className="font-mono text-yellow-400 font-bold text-xs uppercase tracking-tight">
                    {Math.floor(gameSpeedRef.current * 18)} km/h
                  </span>
                  <div className="w-16 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                    <div 
                      className="h-full bg-red-500 transition-all duration-300" 
                      style={{ width: `${Math.min((gameSpeedRef.current - 6) * 15 + 15, 100)}%` }} 
                    />
                  </div>
                </div>
              )}

              {gameState === 'PLAYING' && (
                <div className="absolute top-4 right-4 pointer-events-none p-3 bg-slate-950/70 border border-slate-900/80 backdrop-blur-md rounded-xl text-right">
                  <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">DURABLE ODO</span>
                  <div className="font-mono text-white text-md font-extrabold tracking-tight">
                    {score} <span className="text-[10px] text-slate-400 font-normal">m</span>
                  </div>
                </div>
              )}

              {gameState === 'GAMEOVER' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center z-20 backdrop-blur-sm"
                >
                  <div className="w-12 h-12 rounded-full bg-red-950/60 border border-red-500/30 flex items-center justify-center text-red-500 mb-4 animate-bounce">
                    <ShieldAlert size={24} />
                  </div>

                  <h3 className="text-xl md:text-2xl font-black font-tech text-red-500 uppercase tracking-wider mb-1">
                    EMERGENCY BRAKE APPLIED
                  </h3>
                  <span className="font-mono text-[9px] text-yellow-500 bg-yellow-950/40 border border-yellow-500/20 px-2.5 py-0.5 rounded uppercase tracking-widest mb-4">
                    KAVACH Signal Penalty Tripped
                  </span>
                  
                  <div className="flex gap-8 justify-center mb-6 py-3 px-5 bg-slate-900/50 rounded-xl border border-slate-800">
                    <div className="text-center">
                      <p className="font-mono text-[8px] text-slate-500 uppercase mb-0.5">RUN DISTANCE</p>
                      <p className="font-mono font-bold text-white text-sm">{score} meters</p>
                    </div>
                    <div className="w-[1px] bg-slate-800" />
                    <div className="text-center">
                      <p className="font-mono text-[8px] text-slate-500 uppercase mb-0.5">BEST DISTANCE</p>
                      <p className="font-mono font-bold text-yellow-400 text-sm">{highScore} meters</p>
                    </div>
                  </div>

                  <button
                    id="retry-button-game"
                    onClick={handleStartGame}
                    className="flex items-center gap-2 bg-slate-100 hover:bg-white text-slate-950 font-mono text-xs uppercase tracking-widest py-3 px-8 rounded-xl font-bold transition active:scale-95 cursor-pointer"
                  >
                    <RotateCcw size={12} /> Reset System
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Underbed markings */}
          <div className="flex justify-between items-center px-4 py-2.5 bg-slate-950/80 rounded-b-xl border-t border-slate-850 text-slate-500 font-mono text-[8px] mt-2">
            <span>TRACTION: CO-CO WAP-7 THREE-AXLE AXIAL FORCE REGULATOR</span>
            <span className="hidden md:inline">SYSTEM: KAVACH SECURITY GRIDS</span>
          </div>

        </div>

      </div>
    </section>
  );
}
