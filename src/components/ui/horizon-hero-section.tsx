"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";

// Camera zones – used for both smooth transitions and pause snapshots.
// Zone 0 → Hero (mountains), Zone 1 → Doomsday, Zone 2 → Pop‑Up, Zone 3 → Luxury.
const ZONES = [
  { label: "",         subtitle: "",                                          camera: { x: 0,   y: 25,  z: 300  }, lookAt: { x: 0, y: 0,   z: 0    } },
  // Bird’s‑eye view of the blast epicenter – same shot forward & backward
  { label: "DOOMSDAY", subtitle: "Bunkers, Shelters, and Hideouts",      camera: { x: 0,   y: 100, z: 0    }, lookAt: { x: 0, y: -50, z: 0    } },
  // Ground-level clearing in a vast evergreen forest
  { label: "POP-UP",   subtitle: "Off Grid, Bug Outs, Portables",   camera: { x: 0,   y: 12,  z: -320 }, lookAt: { x: 0, y: 3,   z: -420 } },
  { label: "LUXURY",   subtitle: "Above the clouds, elevated living",         camera: { x: 0,   y: 120, z: -700 }, lookAt: { x: 0, y: 40,  z: -800 } },
];
const TOTAL_SECTIONS = ZONES.length - 1; // 3

// Scroll mapping with built‑in pauses.
// rawProgress (0‑1) → virtualTotal (0‑3) with holds at each zone.
const BREAKPOINTS = [
  { rawEnd: 0.08, virtual: 0 }, // hold at Hero (zone 0)
  { rawEnd: 0.14, virtual: 1 }, // transition 0→1 (quick rise of mushroom cloud)
  { rawEnd: 0.24, virtual: 1 }, // hold DOOMSDAY (pause)
  { rawEnd: 0.29, virtual: 2 }, // transition 1→2 (fast)
  { rawEnd: 0.50, virtual: 2 }, // hold POP‑UP (long pause — pinned)
  { rawEnd: 0.62, virtual: 3 }, // transition 2→3 (slow — fly over miles of forest)
  { rawEnd: 1.0,  virtual: 3 }, // hold LUXURY (very long pause — pinned)
];

function computeVirtualTotal(progress: number): number {
  if (progress <= 0) return 0;
  let prevRaw = 0, prevVirtual = 0;
  for (const bp of BREAKPOINTS) {
    if (progress <= bp.rawEnd) {
      const t = (progress - prevRaw) / (bp.rawEnd - prevRaw);
      return prevVirtual + t * (bp.virtual - prevVirtual);
    }
    prevRaw = bp.rawEnd;
    prevVirtual = bp.virtual;
  }
  return 3;
}

export function HeroSection() {
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const containerRef   = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [currentZone, setCurrentZone] = useState(0);
  const [heroActive, setHeroActive]   = useState(true);

  const rawProgress    = useRef(0);
  const animProgress   = useRef(0);
  const currentZoneRef = useRef(0);

  useEffect(() => {
    const canvas    = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // ── Renderer ──────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;

    // ── Scene / Camera ────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080005);
    scene.fog = new THREE.FogExp2(0x080005, 0.003);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.set(0, 25, 300);

    // ── Shared: Nebula sky backdrop ───────────────────────────────────────
    const nebulaMat = new THREE.ShaderMaterial({
      uniforms: {
        time:   { value: 0 },
        color1: { value: new THREE.Color(0xff7700) },
        color2: { value: new THREE.Color(0xcc2233) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float time;
        uniform vec3 color1, color2;
        void main() {
          float n = sin(vUv.x * 3.0 + time * 0.2) * cos(vUv.y * 2.0 + time * 0.15) * 0.5 + 0.5;
          vec3 col = mix(color1, color2, n) * 0.15;
          gl_FragColor = vec4(col, n * 0.4);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const nebula = new THREE.Mesh(new THREE.PlaneGeometry(2000, 1000), nebulaMat);
    nebula.position.set(0, 120, -900);
    scene.add(nebula);

    // ── Shared: Synthwave grid (floor) ────────────────────────────────────
    const grid = new THREE.GridHelper(2000, 80, 0xff00ff, 0x220044);
    (grid.material as THREE.Material).opacity = 0.25;
    (grid.material as THREE.Material).transparent = true;
    grid.position.set(0, -25, -200);
    scene.add(grid);

    // ── ZONE 0: Hero mountains (single layer) ─────────────────────────────
    const mountainColors = [
      { z: -140, h: 90, color: 0x1a1a2e, op: 0.85 },
    ];
    mountainColors.forEach(({ z, h, color, op }) => {
      const shape = new THREE.Shape();
      const w = 700;
      shape.moveTo(-w / 2, -80);
      let x = -w / 2;
      while (x < w / 2) {
        shape.lineTo(
          x + Math.random() * 20,
          Math.sin(x * 0.015) * h * 0.5 + Math.sin(x * 0.04 + 1) * h * 0.3 + Math.random() * h * 0.2
        );
        x += 8 + Math.random() * 12;
      }
      shape.lineTo(w / 2, -80);
      shape.lineTo(-w / 2, -80);
      const mesh = new THREE.Mesh(
        new THREE.ShapeGeometry(shape),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide })
      );
      mesh.position.set(0, -20, z);
      scene.add(mesh);
    });

    // ── ZONE 1: Doomsday — mushroom cloud (z: 0 → +60) ───────────────────
    const doomGroup = new THREE.Group();

    // Stem particles
    const stemGeo = new THREE.BufferGeometry();
    const stemCount = 2500;
    const stemPos = new Float32Array(stemCount * 3);
    const stemCol = new Float32Array(stemCount * 3);
    for (let i = 0; i < stemCount; i++) {
      const angle  = Math.random() * Math.PI * 2;
      const radius = 3 + Math.random() * 12;
      stemPos[i * 3]     = Math.cos(angle) * radius;
      stemPos[i * 3 + 1] = -50 + Math.random() * 90;
      stemPos[i * 3 + 2] = Math.sin(angle) * radius;
      stemCol[i * 3]     = 1.0;
      stemCol[i * 3 + 1] = 0.1 + Math.random() * 0.3;
      stemCol[i * 3 + 2] = 0.0;
    }
    stemGeo.setAttribute("position", new THREE.BufferAttribute(stemPos, 3));
    stemGeo.setAttribute("color",    new THREE.BufferAttribute(stemCol, 3));
    const stemPts = new THREE.Points(stemGeo, new THREE.PointsMaterial({
      size: 2.2, vertexColors: true,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9,
    }));
    doomGroup.add(stemPts);

    // Cap: solid squashed sphere with height/fresnel shader
    const capMat = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, color: { value: new THREE.Color(0xff4400) } },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform float time;
        void main() {
          vec3 pos = position;
          pos *= 1.0 + sin(time * 1.6 + pos.y * 0.08) * 0.04;
          vNormal = normalize(normalMatrix * normal);
          vPos    = pos;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform vec3  color;
        uniform float time;
        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.2);
          float ht  = clamp((vPos.y + 20.0) / 55.0, 0.0, 1.0);
          vec3  col = mix(color, vec3(1.0, 0.85, 0.5), ht);
          float pulse = 0.75 + sin(time * 2.2) * 0.25;
          gl_FragColor = vec4(col * pulse, (fresnel * 0.65 + 0.15) * 0.9);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(34, 28, 18), capMat);
    cap.scale.set(1.5, 0.65, 1.5);
    cap.position.y = 50;
    doomGroup.add(cap);

    // Explosion flash sphere
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffcc44, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const flash = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), flashMat);
    flash.position.y = -50;
    doomGroup.add(flash);

    // Shockwave ring
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xff6600, transparent: true, opacity: 0.4,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const shockwave = new THREE.Mesh(new THREE.RingGeometry(5, 30, 48), shockMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.y = -50;
    doomGroup.add(shockwave);

    doomGroup.position.set(0, -130, 0);
    scene.add(doomGroup);

    // ── ZONE 2: Pop-Up — vast sunlit evergreen forest (z: -250 → -650) ──
    const popGroup = new THREE.Group();

    // Sunlit foliage materials — bright greens catching daylight
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d1f0a, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x1a6b2a, emissive: 0x0a3d12, emissiveIntensity: 0.4, roughness: 0.7,
    });
    const foliageDarkMat = new THREE.MeshStandardMaterial({
      color: 0x0f5218, emissive: 0x062a0c, emissiveIntensity: 0.25, roughness: 0.8,
    });
    const foliageLitMat = new THREE.MeshStandardMaterial({
      color: 0x2d8a3e, emissive: 0x145520, emissiveIntensity: 0.5, roughness: 0.65,
    });

    // Plant trees across a massive span — forest stretches for miles
    const forestZStart = -260;
    const forestZSpan  = 400;
    for (let i = 0; i < 280; i++) {
      const treeX = (Math.random() - 0.5) * 600;
      const treeZ = forestZStart - Math.random() * forestZSpan;
      // Leave a clearing around center for the campsite
      const distFromCenter = Math.sqrt(treeX * treeX + (treeZ - -380) * (treeZ - -380));
      if (distFromCenter < 25) continue;

      const treeH = 10 + Math.random() * 26;
      const treeR = 2.0 + Math.random() * 3.2;

      const treeGroup = new THREE.Group();

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(treeR * 0.12, treeR * 0.18, treeH * 0.32, 6),
        trunkMat
      );
      trunk.position.y = treeH * 0.16 - 25;
      treeGroup.add(trunk);

      const tierData = [
        { yOff: 0.30, rMul: 1.15, hMul: 0.48, mat: foliageLitMat   },
        { yOff: 0.52, rMul: 0.82, hMul: 0.42, mat: foliageMat      },
        { yOff: 0.72, rMul: 0.50, hMul: 0.36, mat: foliageDarkMat  },
      ];
      tierData.forEach(({ yOff, rMul, hMul, mat }) => {
        const coneH = treeH * hMul;
        const cone  = new THREE.Mesh(new THREE.ConeGeometry(treeR * rMul, coneH, 7), mat);
        cone.position.y = treeH * yOff - 25 + coneH / 2;
        treeGroup.add(cone);
      });

      treeGroup.position.set(treeX, 0, treeZ);
      treeGroup.rotation.y = Math.random() * Math.PI * 2;
      popGroup.add(treeGroup);
    }

    // Forest floor — warm brown earth with more patches
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3d2210, roughness: 1.0 });
    for (let i = 0; i < 50; i++) {
      const patch = new THREE.Mesh(
        new THREE.CircleGeometry(10 + Math.random() * 22, 8),
        groundMat
      );
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(
        (Math.random() - 0.5) * 580,
        -25.1,
        forestZStart - Math.random() * forestZSpan
      );
      popGroup.add(patch);
    }

    // Clearing ground (campsite area)
    const clearingMat = new THREE.MeshStandardMaterial({ color: 0x4a3320, roughness: 0.95 });
    const clearing = new THREE.Mesh(new THREE.CircleGeometry(22, 16), clearingMat);
    clearing.rotation.x = -Math.PI / 2;
    clearing.position.set(0, -24.9, -380);
    popGroup.add(clearing);

    // ── Tent — a simple A-frame using a cone ──
    const tentMat = new THREE.MeshStandardMaterial({ color: 0x8b6914, emissive: 0x3d2f0a, emissiveIntensity: 0.3, roughness: 0.8 });
    const tent = new THREE.Mesh(new THREE.ConeGeometry(5, 6, 4), tentMat);
    tent.position.set(8, -22, -378);
    tent.rotation.y = Math.PI / 4;
    popGroup.add(tent);

    // Tent door flap (dark opening)
    const doorMat = new THREE.MeshBasicMaterial({ color: 0x1a0e04 });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.5), doorMat);
    door.position.set(8, -23.5, -374.4);
    popGroup.add(door);

    // ── Campfire — ring of stones + animated flame particles ──
    // Stone ring
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 1.0 });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.SphereGeometry(0.6, 5, 4), stoneMat);
      stone.position.set(
        Math.cos(angle) * 2.2,
        -24.8,
        -382 + Math.sin(angle) * 2.2
      );
      stone.scale.y = 0.5;
      popGroup.add(stone);
    }

    // Fire glow (emissive sphere at center)
    const fireMat = new THREE.MeshBasicMaterial({
      color: 0xff6600, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const fireCore = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 8), fireMat);
    fireCore.position.set(0, -24, -382);
    popGroup.add(fireCore);

    // Fire particles (rising sparks)
    const fireGeo = new THREE.BufferGeometry();
    const fireCount = 120;
    const firePos = new Float32Array(fireCount * 3);
    const fireCol = new Float32Array(fireCount * 3);
    for (let i = 0; i < fireCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 1.5;
      firePos[i * 3]     = Math.cos(a) * r;
      firePos[i * 3 + 1] = -24 + Math.random() * 6;
      firePos[i * 3 + 2] = -382 + Math.sin(a) * r;
      fireCol[i * 3]     = 1.0;
      fireCol[i * 3 + 1] = 0.3 + Math.random() * 0.5;
      fireCol[i * 3 + 2] = 0.0;
    }
    fireGeo.setAttribute("position", new THREE.BufferAttribute(firePos, 3));
    fireGeo.setAttribute("color",    new THREE.BufferAttribute(fireCol, 3));
    const firePts = new THREE.Points(fireGeo, new THREE.PointsMaterial({
      size: 1.2, vertexColors: true,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9,
    }));
    popGroup.add(firePts);

    // Campfire point light — warm glow that flickers
    const campLight = new THREE.PointLight(0xff8833, 15, 40);
    campLight.position.set(0, -22, -382);
    popGroup.add(campLight);

    // ── Sunlight for the forest zone ──
    const sunLight = new THREE.DirectionalLight(0xfff5d6, 4);
    sunLight.position.set(50, 120, -350);
    sunLight.target.position.set(0, 0, -380);
    popGroup.add(sunLight);
    popGroup.add(sunLight.target);

    // Hemisphere light — blue sky above, warm earth below
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x4a3320, 2.5);
    hemiLight.position.set(0, 50, -380);
    popGroup.add(hemiLight);

    scene.add(popGroup);

    // ── ZONE 3: Luxury — city above clouds (z: -700 → -1100) ─────────────
    const luxGroup = new THREE.Group();

    for (let i = 0; i < 55; i++) {
      const h  = 40 + Math.random() * 220;
      const bw = 7  + Math.random() * 10;
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(bw, h, bw),
        new THREE.MeshStandardMaterial({
          color: 0x0e0e22, emissive: 0x1a0f33,
          emissiveIntensity: 0.5 + Math.random() * 0.8, roughness: 0.12,
        })
      );
      building.position.set(
        (Math.random() - 0.5) * 380,
        -40 + h / 2,
        -700 - Math.random() * 380
      );
      luxGroup.add(building);

      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(bw - 1.5, h * 0.55),
        new THREE.MeshBasicMaterial({
          color: 0xffdd66, blending: THREE.AdditiveBlending,
          transparent: true, opacity: 0.18 + Math.random() * 0.28,
        })
      );
      win.position.copy(building.position);
      win.position.z += bw / 2 + 2.0;
      luxGroup.add(win);

      const winSide = new THREE.Mesh(
        new THREE.PlaneGeometry(bw - 1.5, h * 0.55),
        new THREE.MeshBasicMaterial({
          color: 0xaaccff, blending: THREE.AdditiveBlending,
          transparent: true, opacity: 0.08 + Math.random() * 0.12,
        })
      );
      winSide.rotation.y = Math.PI / 2;
      winSide.position.copy(building.position);
      winSide.position.x += bw / 2 + 2.0;
      luxGroup.add(winSide);
    }

    const cloudMat = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, color: { value: new THREE.Color(0xddeeff) } },
      vertexShader: `
        varying vec2 vUv;
        uniform float time;
        void main() {
          vUv = uv;
          vec3 pos = position;
          pos.z += sin(pos.x * 0.012 + time * 0.3) * cos(pos.y * 0.012 + time * 0.22) * 22.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 color;
        void main() {
          vec2 d = vUv - 0.5;
          float alpha = (1.0 - smoothstep(0.15, 0.5, length(d))) * 0.55;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    });

    const cloudDeckDefs = [
      { y: 25,  z: -720, w: 900, d: 600 },
      { y: 80,  z: -850, w: 700, d: 500 },
      { y: 140, z: -1000, w: 600, d: 450 },
    ];
    cloudDeckDefs.forEach(({ y, z, w, d }) => {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 80, 80), cloudMat);
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(0, y, z);
      luxGroup.add(plane);
    });

    scene.add(luxGroup);

    // ── Lighting ──────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x111133, 3));
    const pl1 = new THREE.PointLight(0x00ffcc, 40, 80);
    pl1.position.set(0, 10, 50);
    scene.add(pl1);
    const pl2 = new THREE.PointLight(0xff006e, 30, 60);
    pl2.position.set(-20, 5, 20);
    scene.add(pl2);

    // ── GSAP intro ────────────────────────────────────────────────────────
    gsap.from(camera.position, { z: 400, y: 45, duration: 3, ease: "power3.out" });

    // ── Scroll handler ────────────────────────────────────────────────────
    const containerTop  = container.offsetTop;
    const getScrollable = () => container.offsetHeight - window.innerHeight;

    const handleScroll = () => {
      const scrollable = getScrollable();
      const scrolled   = window.scrollY - containerTop;
      rawProgress.current = Math.min(Math.max(scrolled / scrollable, 0), 1);
      setHeroActive(scrolled <= scrollable + 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // ── Mouse parallax ────────────────────────────────────────────────────
    let mouseX = 0, mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    // ── Animation loop ────────────────────────────────────────────────────
    let frameId: number;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const now  = performance.now();
      const dt   = (now - lastTime) / 1000;
      lastTime   = now;
      elapsed   += dt;
      const t    = elapsed;

      animProgress.current += (rawProgress.current - animProgress.current) * 0.045;

      // Compute virtual scroll position with built-in pauses
      const virtualTotal = computeVirtualTotal(animProgress.current);
      const idx = Math.min(Math.floor(virtualTotal), TOTAL_SECTIONS - 1);
      const sp  = virtualTotal - idx;
      const ep  = sp * sp * (3 - 2 * sp); // smoothstep

      // ── Camera lerp ──────────────────────────────────────────────────
      const zFrom = ZONES[idx];
      const zTo   = ZONES[idx + 1];
      const tcx = zFrom.camera.x + (zTo.camera.x - zFrom.camera.x) * ep;
      const tcy = zFrom.camera.y + (zTo.camera.y - zFrom.camera.y) * ep;
      const tcz = zFrom.camera.z + (zTo.camera.z - zFrom.camera.z) * ep;
      const lx  = zFrom.lookAt.x + (zTo.lookAt.x - zFrom.lookAt.x) * ep;
      const ly  = zFrom.lookAt.y + (zTo.lookAt.y - zFrom.lookAt.y) * ep;
      const lz  = zFrom.lookAt.z + (zTo.lookAt.z - zFrom.lookAt.z) * ep;

      camera.position.x += (tcx + mouseX * 2 - camera.position.x) * 0.08;
      camera.position.y += (tcy + mouseY * 1 - camera.position.y) * 0.08;
      camera.position.z += (tcz             - camera.position.z) * 0.08;
      camera.lookAt(lx, ly, lz);

      // ── Scene atmosphere per zone ─────────────────────────────────────
      if (idx >= 2) {
        // Luxury — dark night city
        (scene.fog as THREE.FogExp2).density = 0.0006;
        (scene.fog as THREE.FogExp2).color.set(0x000820);
        scene.background = new THREE.Color(0x000820);
      } else if (idx === 1 && ep > 0.5) {
        // Transitioning into Pop-Up — bright sunny forest
        const sunBlend = (ep - 0.5) * 2; // 0→1 over second half of transition
        const fogD = 0.002 - sunBlend * 0.0012;
        (scene.fog as THREE.FogExp2).density = fogD;
        const bg = new THREE.Color(0x110300).lerp(new THREE.Color(0x1a3a1a), sunBlend);
        (scene.fog as THREE.FogExp2).color.copy(bg);
        scene.background = bg;
      } else if (idx >= 1) {
        // Doomsday — fiery atmosphere
        (scene.fog as THREE.FogExp2).density = 0.002 + ep * 0.001;
        (scene.fog as THREE.FogExp2).color.set(0x110300);
        scene.background = new THREE.Color(0x110300);
      } else {
        (scene.fog as THREE.FogExp2).density = 0.003;
        (scene.fog as THREE.FogExp2).color.set(0x080005);
        scene.background = new THREE.Color(0x080005);
      }

      // ── Zone label ────────────────────────────────────────────────────
      const displayZone = ep >= 0.5 ? Math.min(idx + 1, TOTAL_SECTIONS) : idx;
      if (displayZone !== currentZoneRef.current) {
        currentZoneRef.current = displayZone;
        setCurrentZone(displayZone);
      }

      // ── Progress bar (follows virtualTotal, pausing with the camera) ─
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${(virtualTotal / TOTAL_SECTIONS) * 100}%`;
      }

      // ── Shader uniforms ───────────────────────────────────────────────
      nebulaMat.uniforms.time.value = t;
      capMat.uniforms.time.value    = t;
      cloudMat.uniforms.time.value  = t;

      // ── Grid scroll illusion ──────────────────────────────────────────
      grid.position.z = -200 + (t * 3.0) % 25;

      // ── Canopy drift ──────────────────────────────────────────────────
      popGroup.rotation.y = t * 0.002;

      // ── Campfire flicker ────────────────────────────────────────────
      campLight.intensity = 12 + Math.sin(t * 8) * 4 + Math.sin(t * 13) * 2;
      fireCore.scale.setScalar(0.8 + Math.sin(t * 6) * 0.2);
      // Animate fire sparks rising
      const fp = fireGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fireCount; i++) {
        fp.array[i * 3 + 1] += dt * (1.5 + Math.random() * 2);
        if (fp.array[i * 3 + 1] > -18) fp.array[i * 3 + 1] = -24;
      }
      fp.needsUpdate = true;

      // ── Doomsday: rise from underground, fully up before the pause ────
      // Rise from virtualTotal 0.7 → 1.0, then hold at 1.
      const doomRise = Math.max(0, Math.min(1, (virtualTotal - 0.7) / 0.3));
      const doomEase = doomRise * doomRise * (3 - 2 * doomRise);
      doomGroup.position.y = -130 + 130 * doomEase;

      // Explosion flash: expand & fade during rise
      const blastT    = Math.max(0, Math.min(1, (virtualTotal - 0.7) / 0.2));
      const blastFade = Math.max(0, 1 - (virtualTotal - 0.7) / 0.45);
      flash.scale.setScalar(1 + blastT * 35);
      (flashMat as THREE.MeshBasicMaterial).opacity = blastT * blastFade * 0.75;

      // Shockwave: expands with rise, then pulses gently
      const swExpand = 1 + doomEase * 2.8;
      const swPulse  = 1 + Math.sin(t * 1.5) * 0.06;
      shockwave.scale.set(swExpand * swPulse, swExpand * swPulse, swExpand * swPulse);
      (shockMat as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - doomEase * 0.5);

      // ── Pulse lights ──────────────────────────────────────────────────
      pl1.intensity = 35 + Math.sin(t * 1.5) * 10;
      pl2.intensity = 25 + Math.cos(t * 1.2) * 8;

      renderer.render(scene, camera);
    };
    animate();

    // ── Resize ────────────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  const zone = ZONES[currentZone];

  return (
    <div ref={containerRef} style={{ height: `${(TOTAL_SECTIONS + 2) * 100}vh`, position: "relative" }}>
      <div
        className="fixed top-0 left-0 w-full h-screen overflow-hidden"
        style={{
          zIndex: heroActive ? 10 : 1,
          pointerEvents: heroActive ? "auto" : "none",
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* CRT scanlines */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)" }}
        />

        {/* Vignette */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,8,0.8) 100%)" }}
        />

        {heroActive && (
          <>
            {/* Hero title — zone 0 */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none select-none"
              style={{ opacity: currentZone === 0 ? 1 : 0, transition: "opacity 0.7s" }}
            >
              <div className="text-center px-4">
                <p className="text-xs tracking-[0.08em] uppercase mb-6 font-mono" style={{ color: "#708090" }}>
                  prefab homes shipped quick
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/chelleshock-landing-logo.png"
                  alt="Chelle Shock"
                  className="mx-auto w-[clamp(280px,60vw,700px)] h-auto drop-shadow-[0_0_40px_rgba(255,102,51,0.3)]"
                />
                <p className="mt-8 font-light tracking-wide" style={{ fontSize: "clamp(1.25rem, 2.5vw, 1.75rem)", color: "#F0E6D6", lineHeight: "1.5", opacity: 0.7 }}>
                  Alternative housing for an uncertain future.
                </p>
              </div>
            </div>

            {/* Category label — zones 1–3 */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none select-none"
              style={{ opacity: currentZone > 0 ? 1 : 0, transition: "opacity 0.7s" }}
            >
              <div className="text-center px-4">
                <p className="text-xs tracking-[0.08em] uppercase mb-4 font-mono" style={{ color: "#708090" }}>
                  chelle shock · collection
                </p>
                <h2
                  className="font-light uppercase"
                  style={{
                    fontSize: "clamp(2.5rem, 10vw, 7rem)",
                    color: "#F0E6D6",
                    letterSpacing: "-0.03em",
                    lineHeight: "1.05",
                  }}
                >
                  {zone.label}
                </h2>
                <p className="mt-6 font-light tracking-wide font-mono" style={{ fontSize: "clamp(1rem, 2vw, 1.4rem)", color: "#F0E6D6", lineHeight: "1.5", opacity: 0.7 }}>
                  {zone.subtitle}
                </p>
              </div>
            </div>

            {/* Zone progress dots */}
            <div className="absolute right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
              {ZONES.map((z, i) => (
                <div
                  key={i}
                  title={z.label || "INTRO"}
                  style={{
                    width:  i === currentZone ? 10 : 6,
                    height: i === currentZone ? 10 : 6,
                    borderRadius: "50%",
                    background: i === currentZone ? "#00ffcc" : i < currentZone ? "#8338ec" : "#333",
                    boxShadow: i === currentZone ? "0 0 8px #00ffcc" : "none",
                    transition: "all 0.3s",
                  }}
                />
              ))}
            </div>

            {/* Scroll progress bar */}
            <div className="absolute bottom-0 left-0 right-0 z-20 h-0.5 bg-white/10">
              <div
                ref={progressBarRef}
                className="h-full bg-gradient-to-r from-cyan-400 to-pink-500"
                style={{ width: "0%" }}
              />
            </div>

            {/* Scroll cue */}
            {currentZone === 0 && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-cyan-400 animate-bounce">
                <span className="text-xs tracking-widest font-mono uppercase">Scroll to explore</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 3v14M10 17l-4-4M10 17l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
