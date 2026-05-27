"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_DURATION = 20; // seconds for one full expand-contract cycle

export function UniverseBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // ----- Scene, Camera, Renderer -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000011);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      500
    );
    camera.position.set(0, 20, 80);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // ----- Lights (minimal — objects are self-emissive) -----
    scene.add(new THREE.AmbientLight(0x111122));

    // ===== 1. BLACK HOLE (center) =====
    const blackHoleGroup = new THREE.Group();
    scene.add(blackHoleGroup);

    // Event horizon (dark sphere with inner glow)
    const horizonGeo = new THREE.SphereGeometry(1.5, 64, 64);
    const horizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const horizon = new THREE.Mesh(horizonGeo, horizonMat);
    blackHoleGroup.add(horizon);

    // Accretion disk – ring of glowing particles
    const diskParticlesCount = 2000;
    const diskPositions = new Float32Array(diskParticlesCount * 3);
    const diskColors = new Float32Array(diskParticlesCount * 3);
    for (let i = 0; i < diskParticlesCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      // Radial distribution: dense near inner edge, thinning outwards
      const r = 2.2 + Math.pow(Math.random(), 0.5) * 4.5;
      const y = (Math.random() - 0.5) * 0.3; // slight vertical scatter
      diskPositions[i * 3] = Math.cos(angle) * r;
      diskPositions[i * 3 + 1] = y;
      diskPositions[i * 3 + 2] = Math.sin(angle) * r;

      // Color gradient from inner (white/blue) to outer (red/orange)
      const mixFactor = (r - 2.2) / 4.5;
      const innerColor = new THREE.Color(0x88ccff);
      const outerColor = new THREE.Color(0xff4400);
      const c = innerColor.clone().lerp(outerColor, mixFactor);
      diskColors[i * 3] = c.r;
      diskColors[i * 3 + 1] = c.g;
      diskColors[i * 3 + 2] = c.b;
    }
    const diskGeo = new THREE.BufferGeometry();
    diskGeo.setAttribute("position", new THREE.BufferAttribute(diskPositions, 3));
    diskGeo.setAttribute("color", new THREE.BufferAttribute(diskColors, 3));
    const diskMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const diskPoints = new THREE.Points(diskGeo, diskMat);
    blackHoleGroup.add(diskPoints);

    // ===== 2. SPIRAL GALAXY ARMS =====
    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const arms = 3;
    const armColors = [0x44aaff, 0xff44aa, 0xffaa44]; // blue, magenta, gold
    const starsPerArm = 1500;

    for (let a = 0; a < arms; a++) {
      const armParticlesCount = starsPerArm;
      const armGeo = new THREE.BufferGeometry();
      const armPositionsArr = new Float32Array(armParticlesCount * 3);
      const armColorsArr = new Float32Array(armParticlesCount * 3);
      const baseColor = new THREE.Color(armColors[a]);

      for (let i = 0; i < armParticlesCount; i++) {
        // Logarithmic spiral: r = a * e^(b*theta)
        // We'll place stars with angle theta from 0 to 4*PI, with some scatter
        const t = i / armParticlesCount;
        const theta = t * Math.PI * 4 + (a * Math.PI * 2) / arms; // offset each arm
        const aVal = 0.15;
        const bVal = 0.22;
        const r = aVal * Math.exp(bVal * theta);
        // Scatter around the spiral line
        const radialJitter = (Math.random() - 0.5) * 1.2;
        const angleJitter = (Math.random() - 0.5) * 0.2;
        const actualR = r + radialJitter;
        const actualAngle = theta + angleJitter;
        const x = Math.cos(actualAngle) * actualR;
        const z = Math.sin(actualAngle) * actualR;
        const y = (Math.random() - 0.5) * 0.6; // thin disk

        armPositionsArr[i * 3] = x;
        armPositionsArr[i * 3 + 1] = y;
        armPositionsArr[i * 3 + 2] = z;

        // Slight color variation per star
        const variation = 0.2 + Math.random() * 0.8;
        const starColor = baseColor.clone().multiplyScalar(variation);
        armColorsArr[i * 3] = starColor.r;
        armColorsArr[i * 3 + 1] = starColor.g;
        armColorsArr[i * 3 + 2] = starColor.b;
      }

      armGeo.setAttribute("position", new THREE.BufferAttribute(armPositionsArr, 3));
      armGeo.setAttribute("color", new THREE.BufferAttribute(armColorsArr, 3));
      const armMat = new THREE.PointsMaterial({
        size: 0.12,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const armPoints = new THREE.Points(armGeo, armMat);
      galaxyGroup.add(armPoints);
    }

    // ===== 3. NEBULAE (colored cloud clusters) =====
    const nebulaeGroup = new THREE.Group();
    scene.add(nebulaeGroup);

    // Create several nebula clusters positioned randomly around the galaxy
    const nebulaClusters = [
      { pos: [30, 5, -20], color: 0x8844ff, count: 500 },  // purple
      { pos: [-25, -3, 25], color: 0xff4488, count: 600 }, // pink
      { pos: [-15, 10, -30], color: 0x44ff88, count: 400 }, // green
      { pos: [40, -8, 10], color: 0x44aaff, count: 550 },   // blue
    ];

    nebulaClusters.forEach((cluster) => {
      const nebGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(cluster.count * 3);
      for (let i = 0; i < cluster.count; i++) {
        const offset = new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 12
        );
        const worldPos = new THREE.Vector3(cluster.pos[0], cluster.pos[1], cluster.pos[2]).add(offset);
        positions[i * 3] = worldPos.x;
        positions[i * 3 + 1] = worldPos.y;
        positions[i * 3 + 2] = worldPos.z;
      }
      nebGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const nebMat = new THREE.PointsMaterial({
        color: cluster.color,
        size: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.4,
        map: createGlowTexture(), // optional soft glow
      });
      const nebPoints = new THREE.Points(nebGeo, nebMat);
      nebulaeGroup.add(nebPoints);
    });

    // helper to create a radial gradient texture for soft particles
    function createGlowTexture() {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext("2d")!;
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);
      const texture = new THREE.CanvasTexture(canvas);
      return texture;
    }

    // ===== 4. SOLAR SYSTEM (planets orbiting a star) =====
    const solarSystemGroup = new THREE.Group();
    // Position the solar system off to one side
    solarSystemGroup.position.set(50, 2, 40);
    scene.add(solarSystemGroup);

    // Central star (small but bright)
    const starGeo = new THREE.SphereGeometry(0.8, 32, 32);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffdd88 });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    solarSystemGroup.add(starMesh);

    // Planets
    const planets = [
      { size: 0.2, distance: 2.5, color: 0x44aaff, speed: 2.0 },
      { size: 0.35, distance: 4.0, color: 0xff8844, speed: 1.5 },
      { size: 0.25, distance: 5.8, color: 0x44ff88, speed: 1.0 },
    ];

    const planetMeshes: THREE.Mesh[] = [];
    const planetOrbits: { distance: number; speed: number; angle: number }[] = [];

    planets.forEach((p) => {
      const geo = new THREE.SphereGeometry(p.size, 16, 16);
      const mat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.5 });
      const mesh = new THREE.Mesh(geo, mat);
      solarSystemGroup.add(mesh);
      planetMeshes.push(mesh);
      planetOrbits.push({ distance: p.distance, speed: p.speed, angle: Math.random() * Math.PI * 2 });
    });

    // ===== Animation Loop =====
    const clock = new THREE.Clock();
    let animationId: number;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      // Big Bang ↔ Big Crunch: progress 0 (small/contracted) → 1 (expanded) → 0
      const raw = (elapsed % CYCLE_DURATION) / CYCLE_DURATION;
      const cycleProgress = raw < 0.5 ? raw * 2 : 2 - raw * 2;

      // Universe scale: 0.2 (contracted) → 1.2 (expanded)
      const universeScale = 0.2 + cycleProgress * 1.0;

      // Scale entire galaxy, nebulae, and black hole
      galaxyGroup.scale.setScalar(universeScale);
      nebulaeGroup.scale.setScalar(universeScale);
      blackHoleGroup.scale.setScalar(universeScale);

      // Rotate galaxy slowly
      galaxyGroup.rotation.y += 0.001;
      // Rotate accretion disk faster
      diskPoints.rotation.y += 0.015 * universeScale;

      // Solar system: its scale changes, but also planets orbit
      solarSystemGroup.scale.setScalar(universeScale);
      planetMeshes.forEach((mesh, i) => {
        const orbit = planetOrbits[i];
        orbit.angle += orbit.speed * 0.01 * universeScale;
        mesh.position.x = Math.cos(orbit.angle) * orbit.distance;
        mesh.position.z = Math.sin(orbit.angle) * orbit.distance;
        mesh.position.y = 0;
      });

      // Camera: slowly rotate around the center to show off the scene
      const cameraRadius = 70 + cycleProgress * 30;
      const camAngle = elapsed * 0.1;
      camera.position.x = Math.cos(camAngle) * cameraRadius;
      camera.position.z = Math.sin(camAngle) * cameraRadius;
      camera.position.y = 15 + Math.sin(elapsed * 0.3) * 5;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }

    animate();

    // ----- Resize Handler -----
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 -z-10"
      style={{ pointerEvents: "none" }}
    />
  );
}
