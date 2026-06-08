import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { audioSystem } from './AudioEngine';

interface ThreeTrainCanvasProps {
  onTrainStopped: () => void;
  isTriggered: boolean;
  scrollProgress: number; // 0 to 1
  introCompleted: boolean;
}

export default function ThreeTrainCanvas({ onTrainStopped, isTriggered, scrollProgress, introCompleted }: ThreeTrainCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  // Keep interaction states in refs for use in the animation loop
  const stateRef = useRef({
    trainZ: -81, // Start visible in the mist
    targetTrainZ: -18, // Stop near the screen
    speed: 0,
    isSlowingDown: false,
    wheelsRotation: 0,
    time: 0,
    isStopped: false,
    hasAnnouncedStop: false,
    particles: [] as { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number }[],
    sparks: [] as { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number; maxLife: number }[],
    spokeGroup: [] as THREE.Group[],
    locoGroup: null as THREE.Group | null,
    bodyMaterial: null as THREE.MeshStandardMaterial | null,
    triggerTime: 0,
    lastFrameTime: 0,
    isGoingAway: false,
    goAwayTime: 0,
  });

  useEffect(() => {
    if (!containerRef.current) return;

    stateRef.current.triggerTime = 0;
    stateRef.current.lastFrameTime = 0;
    stateRef.current.isStopped = false;
    stateRef.current.trainZ = -55;
    stateRef.current.speed = 0;
    stateRef.current.particles = [];
    stateRef.current.sparks = [];
    stateRef.current.isGoingAway = false;
    stateRef.current.goAwayTime = 0;
    if (stateRef.current.locoGroup) {
      stateRef.current.locoGroup.visible = true;
    }

    // --- SETUP SCENE, CAMERA & RENDERER ---
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    
    // Iconic dark railway night with thick heavy fog
    scene.background = new THREE.Color(0x050811);
    scene.fog = new THREE.FogExp2(0x050811, 0.02);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 3, 10); // Elevated, looking slightly down

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      containerRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;
      setLoading(false);
    } catch (e) {
      setInitError("WebGL is not fully supported in this browser. Showing cinematic fallback.");
      setLoading(false);
      return;
    }

    // --- LIGHTS ---
    // Ambient moonlit background
    const ambientLight = new THREE.AmbientLight(0x0a0c16, 1.2);
    scene.add(ambientLight);

    // Dynamic blue overhead atmospheric light
    const skyLight = new THREE.DirectionalLight(0x354b7c, 1.0);
    skyLight.position.set(20, 40, -10);
    scene.add(skyLight);

    // Soft fill light from camera direction to illuminate the front of the locomotive
    const frontFillLight = new THREE.DirectionalLight(0xffffff, 0.7);
    frontFillLight.position.set(0, 5, 20);
    scene.add(frontFillLight);

    // --- TRACK ENVIRONMENT ---
    const trackGroup = new THREE.Group();
    scene.add(trackGroup);

    // Ballast bed (Gravel floor)
    const ballastGeometry = new THREE.BoxGeometry(12, 0.5, 300);
    const ballastMaterial = new THREE.MeshStandardMaterial({
      color: 0x1f2127,
      roughness: 0.9,
    });
    const ballast = new THREE.Mesh(ballastGeometry, ballastMaterial);
    ballast.position.set(0, -0.25, -100);
    ballast.receiveShadow = true;
    trackGroup.add(ballast);

    // Steel Rails (Left & Right)
    const railGeometry = new THREE.BoxGeometry(0.12, 0.15, 300);
    const railMaterial = new THREE.MeshStandardMaterial({
      color: 0xa1a1b5,
      metalness: 0.9,
      roughness: 0.2,
    });
    
    const leftRail = new THREE.Mesh(railGeometry, railMaterial);
    leftRail.position.set(-1.1, 0.1, -100);
    leftRail.castShadow = true;
    leftRail.receiveShadow = true;
    trackGroup.add(leftRail);

    const rightRail = leftRail.clone();
    rightRail.position.x = 1.1;
    trackGroup.add(rightRail);

    // Wooden Sleepers (Ties) spaced every 2.2 units
    const sleeperGeometry = new THREE.BoxGeometry(3.2, 0.15, 0.4);
    const sleeperMaterial = new THREE.MeshStandardMaterial({
      color: 0x3d2719,
      roughness: 0.95,
    });

    for (let z = 20; z > -250; z -= 2.2) {
      const sleeper = new THREE.Mesh(sleeperGeometry, sleeperMaterial);
      sleeper.position.set(0, 0.04, z);
      sleeper.receiveShadow = true;
      trackGroup.add(sleeper);
    }

    // Overhead Electric Catenary Poles & Wires
    const poleGeometry = new THREE.CylinderGeometry(0.08, 0.12, 7, 8);
    const poleArmGeometry = new THREE.BoxGeometry(2.5, 0.06, 0.06);
    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x3a3f4e, metalness: 0.7 });

    for (let z = 10; z > -250; z -= 25) {
      const pole = new THREE.Mesh(poleGeometry, poleMaterial);
      pole.position.set(-3.5, 3.5, z);
      pole.castShadow = true;
      trackGroup.add(pole);

      const arm = new THREE.Mesh(poleArmGeometry, poleMaterial);
      arm.position.set(-2.25, 6.8, z);
      trackGroup.add(arm);
    }

    // Continuous Overhead Electric Wire representing high voltage lines
    const wireGeom = new THREE.BoxGeometry(0.015, 0.015, 300);
    const wireMaterial = new THREE.MeshBasicMaterial({ color: 0x51648a });
    const electricWire = new THREE.Mesh(wireGeom, wireMaterial);
    electricWire.position.set(0, 6.7, -100);
    trackGroup.add(electricWire);


    // --- THE LOCOMOTIVE "INDIAN RAILWAYS WAP-7" ---
    const trainGroup = new THREE.Group();
    scene.add(trainGroup);

    // Chassis Base Plate (Gray steel frame)
    const chassisGeom = new THREE.BoxGeometry(2.6, 0.5, 9.6);
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1e, metalness: 0.8, roughness: 0.4 });
    const chassis = new THREE.Mesh(chassisGeom, chassisMat);
    chassis.position.set(0, 0.7, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    trainGroup.add(chassis);

    // Locomotive Main Cabin Body (Deep Blue Indian Railways Color Theme)
    const bodyGeom = new THREE.BoxGeometry(2.5, 2.3, 8.8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0a192f, // Luxurious dark navy blue (Indian Railways superfast colors)
      roughness: 0.35,
      metalness: 0.5,
    });
    stateRef.current.bodyMaterial = bodyMat;
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.set(0, 2.1, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    trainGroup.add(body);

    // Striking Red front buffer panels (Cowcatcher cow-guards)
    const cowcatcherGeom = new THREE.BoxGeometry(2.6, 0.6, 0.4);
    const redRailMat = new THREE.MeshStandardMaterial({ color: 0x8a0b0b, roughness: 0.4 }); // Railway Red
    const cowcatcher = new THREE.Mesh(cowcatcherGeom, redRailMat);
    cowcatcher.position.set(0, 0.4, 4.7);
    cowcatcher.castShadow = true;
    trainGroup.add(cowcatcher);

    // Front Metal Wedge / Plow Grate
    const plowGeom = new THREE.ConeGeometry(1.3, 0.6, 4);
    const plow = new THREE.Mesh(plowGeom, chassisMat);
    plow.rotation.y = Math.PI / 4;
    plow.position.set(0, 0.25, 4.8);
    trainGroup.add(plow);

    // Golden / Yellow warning Speed Stripe decals spanning the sides
    const stripeGeom = new THREE.BoxGeometry(2.55, 0.15, 8.85);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe0a916, roughness: 0.2, emissive: 0x332200 }); // golden-yellow trim
    const stripe = new THREE.Mesh(stripeGeom, stripeMat);
    stripe.position.set(0, 1.8, 0);
    trainGroup.add(stripe);

    // Cabin Windows - Front Windows (looking outward)
    const winGeom = new THREE.BoxGeometry(0.9, 0.5, 0.05);
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 0.05,
      metalness: 0.95,
    });

    const leftFrontWindow = new THREE.Mesh(winGeom, winMat);
    leftFrontWindow.position.set(-0.55, 2.5, 4.41);
    trainGroup.add(leftFrontWindow);

    const rightFrontWindow = leftFrontWindow.clone();
    rightFrontWindow.position.x = 0.55;
    trainGroup.add(rightFrontWindow);

    // Front windshield shield borders (Metallic silver rings)
    // Side view windows
    const sideWinGeom = new THREE.BoxGeometry(0.05, 0.45, 0.8);
    const leftSideWin1 = new THREE.Mesh(sideWinGeom, winMat);
    leftSideWin1.position.set(-1.26, 2.5, 3.2);
    trainGroup.add(leftSideWin1);

    const leftSideWin2 = leftSideWin1.clone();
    leftSideWin2.position.set(-1.26, 2.5, -3.2);
    trainGroup.add(leftSideWin2);

    const rightSideWin1 = leftSideWin1.clone();
    rightSideWin1.position.x = 1.26;
    trainGroup.add(rightSideWin1);

    const rightSideWin2 = leftSideWin2.clone();
    rightSideWin2.position.x = 1.26;
    trainGroup.add(rightSideWin2);

    // High Voltage Roof Pantograph Structure 
    const pantoBaseGeom = new THREE.BoxGeometry(1.2, 0.07, 1.2);
    const pantoBase = new THREE.Mesh(pantoBaseGeom, chassisMat);
    pantoBase.position.set(0, 3.3, -2.5);
    trainGroup.add(pantoBase);

    // Pantograph Arm links mapping to wire (Thin cylinders)
    const rodGeom = new THREE.CylinderGeometry(0.015, 0.015, 2.1, 6);
    const redIronMat = new THREE.MeshStandardMaterial({ color: 0xaa2211, roughness: 0.3 });

    const lowerArm = new THREE.Mesh(rodGeom, redIronMat);
    lowerArm.rotation.x = -Math.PI / 5;
    lowerArm.position.set(0, 4.1, -2.5);
    trainGroup.add(lowerArm);

    const upperArm = new THREE.Mesh(rodGeom, redIronMat);
    upperArm.rotation.x = Math.PI / 4;
    upperArm.position.set(0, 5.4, -2.2);
    trainGroup.add(upperArm);

    // Slider contact head touching the wire
    const contactHeadGeom = new THREE.BoxGeometry(1.0, 0.04, 0.15);
    const contactHead = new THREE.Mesh(contactHeadGeom, chassisMat);
    contactHead.position.set(0, 6.2, -2.0);
    trainGroup.add(contactHead);


    // --- WHEELS AND AXLES (6 Wheel Bogies on each side) ---
    const wheelGroup = new THREE.Group();
    trainGroup.add(wheelGroup);

    const axleGeom = new THREE.CylinderGeometry(0.1, 0.1, 2.3, 8);
    const wheelGeom = new THREE.CylinderGeometry(0.44, 0.44, 0.15, 16);
    const spokeGeom = new THREE.BoxGeometry(0.08, 0.38, 0.82);
    
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x4f535c,
      metalness: 0.9,
      roughness: 0.15,
    });

    // Position positions for 6 axles under the chassis
    const axleZPositions = [3.0, 1.8, 0.6, -1.0, -2.2, -3.4];
    stateRef.current.spokeGroup = [];

    axleZPositions.forEach(zPos => {
      // Axle shaft
      const axle = new THREE.Mesh(axleGeom, chassisMat);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(0, 0.44, zPos);
      wheelGroup.add(axle);

      // Left wheel assembly
      const wheelL = new THREE.Mesh(wheelGeom, wheelMat);
      wheelL.rotation.z = Math.PI / 2;
      wheelL.position.set(-1.18, 0.44, zPos);
      wheelL.castShadow = true;
      wheelGroup.add(wheelL);

      // Left wheel detailing spokes
      const spokesL = new THREE.Group();
      spokesL.position.copy(wheelL.position);
      spokesL.rotation.x = Math.PI / 2; // match alignment
      
      const spk1 = new THREE.Mesh(spokeGeom, chassisMat);
      spokesL.add(spk1);
      const spk2 = spk1.clone();
      spk2.rotation.y = Math.PI / 3;
      spokesL.add(spk2);
      const spk3 = spk1.clone();
      spk3.rotation.y = Math.PI / 1.5;
      spokesL.add(spk3);

      scene.add(spokesL); // keep track in flat scene or child
      stateRef.current.spokeGroup.push(spokesL);

      // Right wheel assembly
      const wheelR = wheelL.clone();
      wheelR.position.x = 1.18;
      wheelGroup.add(wheelR);

      const spokesR = spokesL.clone();
      spokesR.position.x = 1.18;
      scene.add(spokesR);
      stateRef.current.spokeGroup.push(spokesR);
    });


    // --- LED HEADLIGHTS AND VOLUMETRIC SPOTLIGHTS ---
    // Traditional prominent single round headlight at the cabin nose
    const headlightCylinder = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
    const headlightGlassMat = new THREE.MeshBasicMaterial({ color: 0xfffccc });
    const headlightCase = new THREE.Mesh(headlightCylinder, chassisMat);
    headlightCase.rotation.x = Math.PI / 2;
    headlightCase.position.set(0, 2.2, 4.42);
    trainGroup.add(headlightCase);

    const headlightGlass = new THREE.Mesh(headlightCylinder, headlightGlassMat);
    headlightGlass.rotation.x = Math.PI / 2;
    headlightGlass.position.set(0, 2.2, 4.51);
    trainGroup.add(headlightGlass);

    // Two lower auxiliary twin marker lights (red & orange)
    const markerSphere = new THREE.SphereGeometry(0.08, 8, 8);
    const markerRed = new THREE.Mesh(markerSphere, new THREE.MeshBasicMaterial({ color: 0xff1e1e }));
    markerRed.position.set(-0.8, 1.2, 4.61);
    trainGroup.add(markerRed);

    const markerYellowHook = new THREE.Mesh(markerSphere, new THREE.MeshBasicMaterial({ color: 0xffaa02 }));
    markerYellowHook.position.set(0.8, 1.2, 4.61);
    trainGroup.add(markerYellowHook);

    // The Volumetric spotlight cutting the mist
    const spotLight = new THREE.SpotLight(0xfffae0, 22, 180, Math.PI / 7, 0.4, 0.8);
    spotLight.position.set(0, 2.2, 4.6);
    
    // Add custom helper target in front to aim the light
    const lightTarget = new THREE.Object3D();
    lightTarget.position.set(0, 1.2, 100);
    trainGroup.add(lightTarget);
    spotLight.target = lightTarget;
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.width = 1024;
    spotLight.shadow.mapSize.height = 1024;
    trainGroup.add(spotLight);

    // Volumetric Beam Visual Cone
    const beamGeom = new THREE.ConeGeometry(5.5, 38, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffeeaa,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeom, beamMat);
    // Align cone facing frontward
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 0, 19); // centered along the length
    headlightGlass.add(beam);


    // Store standard refs for animation tick
    stateRef.current.locoGroup = trainGroup;
    trainGroup.position.z = stateRef.current.trainZ;


    // --- FOG PARTICLES (RAILWAY SMOKE / STEAM / STATIC WEATHER) ---
    // Exhaust stack on top of diesel/generator
    const exhaustStack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.3, 8),
      chassisMat
    );
    exhaustStack.position.set(0, 3.4, 1.8);
    trainGroup.add(exhaustStack);

    // Smoke spheres structure helper
    const createSmokeParticle = (startZ: number) => {
      const scale = 0.3 + Math.random() * 0.4;
      const smokeGeom = new THREE.SphereGeometry(scale, 6, 6);
      const smokeMat = new THREE.MeshBasicMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.15 + Math.random() * 0.15,
        blending: THREE.NormalBlending,
      });
      const mesh = new THREE.Mesh(smokeGeom, smokeMat);
      
      // Spawn at smoke exhaust top
      mesh.position.set(
        trainGroup.position.x + (Math.random() * 0.2 - 0.1),
        trainGroup.position.y + 3.5,
        trainGroup.position.z + 1.8
      );
      
      scene.add(mesh);
      stateRef.current.particles.push({
        mesh,
        vx: (Math.random() * 0.15 - 0.075),
        vy: 0.08 + Math.random() * 0.07,
        vz: 0.05 + Math.random() * 0.1, // puff backward as train moves forward
        life: 1.0,
      });
    };


    // --- SPARKS FOR ELECTRIC PANTOGRAPH ---
    const triggerElectricSpark = () => {
      if (Math.random() > 0.06 || stateRef.current.speed < 0.01) return;
      
      const numSparks = 6 + Math.floor(Math.random() * 8);
      for (let i = 0; i < numSparks; i++) {
        const size = 0.03 + Math.random() * 0.04;
        const sparkGeom = new THREE.BoxGeometry(size, size, size);
        const sparkMat = new THREE.MeshBasicMaterial({
          color: 0x77ddff, // Electric light blue / white
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
        });
        const mesh = new THREE.Mesh(sparkGeom, sparkMat);
        
        // Spawn right at overhead contact slider
        mesh.position.set(
          trainGroup.position.x + (Math.random() * 0.4 - 0.2),
          trainGroup.position.y + 6.2,
          trainGroup.position.z - 2.0
        );

        scene.add(mesh);
        stateRef.current.sparks.push({
          mesh,
          vx: (Math.random() * 0.6 - 0.3),
          vy: (Math.random() * 0.3 - 0.15) + 0.1,
          vz: (Math.random() * 0.4 - 0.2) + stateRef.current.speed,
          life: 1.0,
          maxLife: 20 + Math.random() * 30, // frames
        });
      }
    };


    // --- RESIZE EVENT HANDLER ---
    const handleResize = () => {
      if (!containerRef.current || !renderer) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);


    // --- ANIMATION MAIN LOOP ---
    let frameId: number;
    let clickClackTimer = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      stateRef.current.time += 0.01;

      // Update speed based on triggering status
      if (isTriggered) {
        if (stateRef.current.triggerTime === 0) {
          stateRef.current.triggerTime = performance.now();
        }

        const now = performance.now();
        if (stateRef.current.lastFrameTime === 0) {
          stateRef.current.lastFrameTime = now;
        }
        const deltaTime = Math.min(0.1, (now - stateRef.current.lastFrameTime) / 1000);
        stateRef.current.lastFrameTime = now;

        let currentSpeed = 0; // units per second
        let currentZ = stateRef.current.trainZ;

        if (stateRef.current.isGoingAway) {
          // Accelerate rapidly forward to zoom past the camera
          const tGo = (now - stateRef.current.goAwayTime) / 1000;
          currentSpeed = 15.0 * tGo;
          currentZ = -18 + 0.5 * 15.0 * tGo * tGo;
          
          if (currentZ > 40) {
            currentZ = 40;
            currentSpeed = 0;
            if (trainGroup) {
              trainGroup.visible = false;
            }
          }
        } else {
          // Arriving animation
          const t = (now - stateRef.current.triggerTime) / 1000;

          if (t < 3) {
            currentZ = -55;
            currentSpeed = 0;
          } else if (t < 7) {
            const dt = t - 3;
            currentZ = -55 + 0.4375 * dt * dt;
            currentSpeed = 0.875 * dt;
          } else if (t < 14) {
            const dt = t - 7;
            currentZ = -48 + 3.5 * dt;
            currentSpeed = 3.5;
          } else if (t < 17) {
            const dt = t - 14;
            currentZ = -23.5 + 3.5 * dt - 0.5 * (3.5 / 3) * dt * dt;
            currentSpeed = 3.5 - (3.5 / 3) * dt;
          } else {
            currentZ = -18;
            currentSpeed = 0;
            if (!stateRef.current.isStopped) {
              stateRef.current.isStopped = true;
              audioSystem.stopChugging();
              audioSystem.playClickClackSound(); // Final metallic brake release rumble
              onTrainStopped();
            }
          }
        }

        stateRef.current.trainZ = currentZ;
        stateRef.current.speed = currentSpeed / 60; // keep in units/frame for compatibility
        
        // Update wheels rotation based on physical rolling
        stateRef.current.wheelsRotation += currentSpeed * deltaTime * 2.27;
      } else {
        // Idle breathing before click-start
        stateRef.current.speed = 0;
        stateRef.current.triggerTime = 0;
        stateRef.current.lastFrameTime = 0;
        stateRef.current.isStopped = false;
        stateRef.current.trainZ = -55;
        stateRef.current.isGoingAway = false;
        stateRef.current.goAwayTime = 0;
        if (trainGroup) {
          trainGroup.visible = true;
        }
      }

      // 1. Position loco & apply engine idle vibration (jitter shaker)
      if (trainGroup) {
        trainGroup.position.z = stateRef.current.trainZ;
        
        if (stateRef.current.speed > 0) {
          // Rolling rattle shake
          trainGroup.position.y = 0.0 + Math.sin(stateRef.current.time * 28) * 0.015 * Math.min(stateRef.current.speed, 0.5);
          trainGroup.rotation.z = Math.sin(stateRef.current.time * 16) * 0.003 * Math.min(stateRef.current.speed, 0.5);
        } else if (isTriggered && stateRef.current.isStopped) {
          // Stopped idling rumble haptic
          trainGroup.position.y = 0.0 + Math.sin(stateRef.current.time * 35) * 0.002;
          trainGroup.rotation.z = 0;
        } else {
          // Idle breathing vibration while waiting on the landing page
          trainGroup.position.y = 0.0 + Math.sin(stateRef.current.time * 20) * 0.0015;
          trainGroup.rotation.z = Math.sin(stateRef.current.time * 10) * 0.0005;
        }
      }

      // Adjust Audio generator frequency in real-time
      if (isTriggered && !stateRef.current.isStopped) {
        audioSystem.adjustEngineSpeed(stateRef.current.speed * 10);
      }

      // 2. Play iconic periodic track-joint "click-clack" sound effect while moving
      if (stateRef.current.speed > 0.08) {
        clickClackTimer += stateRef.current.speed;
        if (clickClackTimer > 18) {
          audioSystem.playClickClackSound();
          clickClackTimer = 0;
        }
      }

      // 3. Rotate bogie wheels
      if (stateRef.current.speed > 0) {
        stateRef.current.spokeGroup.forEach(spokes => {
          spokes.position.z = trainGroup.position.z + (spokes.position.z - trainGroup.position.z); // align
          spokes.rotation.y = stateRef.current.wheelsRotation;
        });
      }

      // Update parent spoke positions dynamically relative to global parent
      stateRef.current.spokeGroup.forEach((spokes, i) => {
        // We calculate correct global visual offset so wheels don't drift away
        // 12 wheels correspond to 6 axles, left and right.
        const axIdx = Math.floor(i / 2);
        const sideFactor = i % 2 === 0 ? -1.18 : 1.18;
        const zAx = axleZPositions[axIdx];
        spokes.position.set(
          trainGroup.position.x + sideFactor,
          trainGroup.position.y + 0.44,
          trainGroup.position.z + zAx
        );
      });

      // 4. Update headbeam intensity
      if (spotLight) {
        spotLight.intensity = 20 + Math.sin(stateRef.current.time * 40) * 1.5; // faint realistic electrical hum flicker
      }

      // 5. Generate and dissipate smoke steam plumes
      if (stateRef.current.speed > 0 || (isTriggered && stateRef.current.isStopped && Math.random() < 0.2)) {
        if (Math.random() < (stateRef.current.speed > 0 ? 0.35 : 0.08)) {
          createSmokeParticle(trainGroup.position.z);
        }
      }

      // Update smoke particles life
      for (let i = stateRef.current.particles.length - 1; i >= 0; i--) {
        const pt = stateRef.current.particles[i];
        pt.mesh.position.x += pt.vx;
        pt.mesh.position.y += pt.vy;
        pt.mesh.position.z += pt.vz;
        
        // Dissolve & expand
        pt.life -= 0.007; // fade factor
        const currentScale = pt.mesh.scale.x + 0.02;
        pt.mesh.scale.set(currentScale, currentScale, currentScale);
        
        if (pt.mesh.material instanceof THREE.MeshBasicMaterial) {
          pt.mesh.material.opacity = pt.life * 0.25;
        }

        if (pt.life <= 0) {
          scene.remove(pt.mesh);
          pt.mesh.geometry.dispose();
          if (pt.mesh.material instanceof THREE.Material) pt.mesh.material.dispose();
          stateRef.current.particles.splice(i, 1);
        }
      }

      // 6. Generate Electric sparks at high speed
      if (stateRef.current.speed > 0.06 && Math.random() < 0.1) {
        triggerElectricSpark();
      }

      // Update electric sparks life
      for (let i = stateRef.current.sparks.length - 1; i >= 0; i--) {
        const spk = stateRef.current.sparks[i];
        spk.mesh.position.x += spk.vx;
        spk.mesh.position.y += spk.vy;
        spk.mesh.position.z += spk.vz;
        spk.vy -= 0.015; // Gravity pull down

        spk.life -= 1 / spk.maxLife;
        if (spk.mesh.material instanceof THREE.MeshBasicMaterial) {
          spk.mesh.material.opacity = spk.life;
        }

        if (spk.life <= 0) {
          scene.remove(spk.mesh);
          spk.mesh.geometry.dispose();
          if (spk.mesh.material instanceof THREE.Material) spk.mesh.material.dispose();
          stateRef.current.sparks.splice(i, 1);
        }
      }

      // 7. Render scene
      renderer.render(scene, camera);
    };

    animate();

    // CLEANUP ON UNMOUNT
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      // Dispose resources
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach(m => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        }
      });
      stateRef.current.particles.forEach(p => {
        scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        if (p.mesh.material instanceof THREE.Material) p.mesh.material.dispose();
      });
      stateRef.current.sparks.forEach(s => {
        scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        if (s.mesh.material instanceof THREE.Material) s.mesh.material.dispose();
      });
      stateRef.current.spokeGroup.forEach(spk => scene.remove(spk));
    };
  }, [isTriggered]);

  // Adjust engine colors or other features on scrollProgress update
  useEffect(() => {
    if (stateRef.current.bodyMaterial && scrollProgress !== undefined) {
      // Transition cab glow based on scroll
      // As the user scrolls deep in, let's turn on a beautiful internal gold driver cab illumination
      const normGlow = Math.min(1, Math.max(0, scrollProgress));
    }
  }, [scrollProgress]);

  // Listen for intro completion to trigger the go-away animation
  useEffect(() => {
    if (introCompleted) {
      stateRef.current.isGoingAway = true;
      stateRef.current.goAwayTime = performance.now();
      stateRef.current.isStopped = false;
      if (stateRef.current.locoGroup) {
        stateRef.current.locoGroup.visible = true;
      }
      audioSystem.playHorn(1.8);
      audioSystem.startChugging();
    }
  }, [introCompleted]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-950">
      {/* 3D Container render target */}
      <div id="three-train-canvas-mount" ref={containerRef} className="w-full h-full" />

      {/* 3D Loading Fallback */}
      {loading && (
        <div className="absolute inset-0 flex flex-col justify-center items-center bg-slate-950 text-white z-20">
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-mono text-sm uppercase tracking-widest text-slate-400">Loading 3D Loco Modules...</p>
        </div>
      )}

      {/* WebGL Unsupported Fallback */}
      {initError && (
        <div className="absolute inset-0 flex flex-col justify-center items-center p-8 bg-slate-950 text-slate-300 text-center z-10">
          <div className="w-24 h-24 rounded-full border-t-2 border-r-2 border-red-500 animate-spin mb-6 flex items-center justify-center">
            <span className="text-4xl">🚂</span>
          </div>
          <h3 className="text-2xl font-bold text-white tracking-wide mb-2">CINEMATIC STEAM SYSTEM ACTIVE</h3>
          <p className="max-w-md text-sm text-slate-400 leading-relaxed mb-6">{initError}</p>
          <button 
            id="error-fallback-btn"
            onClick={() => onTrainStopped()}
            className="px-6 py-3 bg-red-800 text-white uppercase text-xs font-bold tracking-widest hover:bg-red-700 transition"
          >
            Enter Madhu Railworld
          </button>
        </div>
      )}
    </div>
  );
}
