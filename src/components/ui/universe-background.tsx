// src/components/ui/universe-background.tsx
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_DURATION = 18; // seconds for one full Big Bang -> Crunch -> Bounce

// Galaxy cluster data: each cluster has a base angle, orbit radius factor, color tint
const CLUSTERS = [
  { angleOffset: 0,          color: new THREE.Color(0xff8866) },
  { angleOffset: Math.PI / 2.5, color: new THREE.Color(0x88aaff) },
  { angleOffset: Math.PI,      color: new THREE.Color(0xff88cc) },
  { angleOffset: -Math.PI / 3, color: new THREE.Color(0xaaff88) },
];

const TOTAL_PARTICLES = 5000;
const CLUSTER_PARTICLES = Math.floor(TOTAL_PARTICLES / CLUSTERS.length);

export function UniverseBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // ── Renderer ────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    // ── Scene & Camera ──────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020210);

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 250);
    camera.lookAt(0, 0, 0);

    // ── Central Black Hole (sphere + accretion disk) ────────────────────
    const bhGroup = new THREE.Group();

    // Event horizon (dark sphere)
    const bhGeo = new THREE.SphereGeometry(5, 32, 32);
    const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const blackHole = new THREE.Mesh(bhGeo, bhMat);
    bhGroup.add(blackHole);

    // Accretion disk (thin torus, glowing)
    const diskGeo = new THREE.TorusGeometry(8, 1.5, 16, 64);
    const diskMat = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    });
    const disk = new THREE.Mesh(diskGeo, diskMat);
    disk.rotation.x = Math.PI / 2; // flat horizontal
    bhGroup.add(disk);

    // Outer glow ring
    const glowGeo = new THREE.TorusGeometry(10, 0.8, 16, 64);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.4,
    });
    const glowRing = new THREE.Mesh(glowGeo, glowMat);
    glowRing.rotation.x = Math.PI / 2;
    bhGroup.add(glowRing);

    bhGroup.scale.set(0.1, 0.1, 0.1); // start tiny
    scene.add(bhGroup);

    // ── Particle system (universe matter) ────────────────────────────────
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(TOTAL_PARTICLES * 3);
    const colors = new Float32Array(TOTAL_PARTICLES * 3);

    // Store per‑particle data: cluster index, base angle, base radius
    const clusterIdx = new Uint8Array(TOTAL_PARTICLES);
    const baseAngle = new Float32Array(TOTAL_PARTICLES);
    const baseRadius = new Float32Array(TOTAL_PARTICLES);
    const baseHeight = new Float32Array(TOTAL_PARTICLES);

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      const cIdx = Math.floor(i / CLUSTER_PARTICLES) % CLUSTERS.length;
      clusterIdx[i] = cIdx;

      // Distribution within cluster: spiral arm parameters
      baseAngle[i] = Math.random() * Math.PI * 2;
      // Use a power distribution so more particles near center
      baseRadius[i] = Math.pow(Math.random(), 0.7) * 25;
      baseHeight[i] = (Math.random() - 0.5) * 8;

      // Initial position (will be updated in animation loop)
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      colors[i * 3] = 0.5;
      colors[i * 3 + 1] = 0.5;
      colors[i * 3 + 2] = 0.5;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.9,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ── Nebula clouds (extra large faded particles) ──────────────────────
    const nebulaCount = 300;
    const nebulaGeo = new THREE.BufferGeometry();
    const nebulaPositions = new Float32Array(nebulaCount * 3);
    const nebulaColors = new Float32Array(nebulaCount * 3);
    const nebulaSizes = new Float32Array(nebulaCount);

    for (let i = 0; i < nebulaCount; i++) {
      nebulaPositions[i * 3] = 0;
      nebulaPositions[i * 3 + 1] = 0;
      nebulaPositions[i * 3 + 2] = 0;
      const col = CLUSTERS[Math.floor(Math.random() * CLUSTERS.length)].color.clone();
      col.multiplyScalar(0.6 + Math.random() * 0.4);
      nebulaColors[i * 3] = col.r;
      nebulaColors[i * 3 + 1] = col.g;
      nebulaColors[i * 3 + 2] = col.b;
      nebulaSizes[i] = 5 + Math.random() * 15;
    }

    nebulaGeo.setAttribute("position", new THREE.BufferAttribute(nebulaPositions, 3));
    nebulaGeo.setAttribute("color", new THREE.BufferAttribute(nebulaColors, 3));
    nebulaGeo.setAttribute("size", new THREE.BufferAttribute(nebulaSizes, 1));

    const nebulaMat = new THREE.PointsMaterial({
      size: 10,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.2,
      sizeAttenuation: true,
    });
    const nebulas = new THREE.Points(nebulaGeo, nebulaMat);
    scene.add(nebulas);

    // ── Lights ───────────────────────────────────────────────────────────
    const ambient = new THREE.AmbientLight(0x111122, 1);
    scene.add(ambient);
    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // ── Animation clock ──────────────────────────────────────────────────
    const clock = new THREE.Clock();
    let animationId: number;

    // Helper to compute galaxy cluster centers at a given cycleProgress
    function getClusterCenters(cycleProgress: number): THREE.Vector3[] {
      const centers: THREE.Vector3[] = [];
      // universe scale: 0 at crunch, 1 at max expansion
      const universeScale = 1 - Math.abs(cycleProgress - 0.5) * 2;
      const maxOrbitRadius = 80;

      for (let i = 0; i < CLUSTERS.length; i++) {
        const angle = CLUSTERS[i].angleOffset + cycleProgress * Math.PI * 2 * 0.5; // rotate slowly
        const radius = maxOrbitRadius * universeScale;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 2) * 10 * universeScale; // slight vertical offset
        centers.push(new THREE.Vector3(x, y, z));
      }
      return centers;
    }

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      // Triangle wave: 0 → 1 → 0
      const raw = (elapsed % CYCLE_DURATION) / CYCLE_DURATION;
      const cycleProgress = raw < 0.5 ? raw * 2 : 2 - raw * 2;
      // cycleProgress: 0 (crunch), 0.25 (expanding), 0.5 (max), 0.75 (contracting), 1 (crunch again), then back

      const universeScale = 1 - Math.abs(cycleProgress - 0.5) * 2; // 1 at 0.5, 0 at edges
      const galaxyFormation = Math.sin(cycleProgress * Math.PI); // 0 at 0 and 1, 1 at 0.5

      // ── Update particle positions ──────────────────────────────────────
      const clusterCenters = getClusterCenters(cycleProgress);
      const rotationSpeed = 0.8 * galaxyFormation; // galaxies rotate only when formed

      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        const cIdx = clusterIdx[i];
        const center = clusterCenters[cIdx];

        // Compute position relative to cluster center using spiral arm
        const spiralAngle = baseAngle[i] + elapsed * rotationSpeed * (1 + cIdx * 0.2);
        const spiralRadius = baseRadius[i] * universeScale * 0.8 + 2 * galaxyFormation;
        const spiralX = Math.cos(spiralAngle) * spiralRadius;
        const spiralZ = Math.sin(spiralAngle) * spiralRadius;
        const spiralY = baseHeight[i] * universeScale;

        positions[i * 3] = center.x + spiralX;
        positions[i * 3 + 1] = center.y + spiralY;
        positions[i * 3 + 2] = center.z + spiralZ;
      }

      // ── Particle colors based on phase ──────────────────────────────────
      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        const cIdx = clusterIdx[i];
        const tint = CLUSTERS[cIdx].color;
        // At crunch, everything is white‑hot; at expansion, tinted by galaxy color
        const hotness = 1 - universeScale; // 1 at crunch
        const r = tint.r * galaxyFormation + hotness * 1.0;
        const g = tint.g * galaxyFormation + hotness * 0.8;
        const b = tint.b * galaxyFormation + hotness * 0.6;
        colors[i * 3] = Math.min(1, r);
        colors[i * 3 + 1] = Math.min(1, g);
        colors[i * 3 + 2] = Math.min(1, b);
      }

      particleGeo.attributes.position.needsUpdate = true;
      particleGeo.attributes.color.needsUpdate = true;

      // ── Update nebula positions ─────────────────────────────────────────
      for (let i = 0; i < nebulaCount; i++) {
        const cIdx = Math.floor(Math.random() * CLUSTERS.length); // pseudo‑random
        const center = clusterCenters[cIdx];
        const offsetX = (Math.random() - 0.5) * 20 * universeScale;
        const offsetY = (Math.random() - 0.5) * 10 * universeScale;
        const offsetZ = (Math.random() - 0.5) * 20 * universeScale;
        nebulaPositions[i * 3] = center.x + offsetX;
        nebulaPositions[i * 3 + 1] = center.y + offsetY;
        nebulaPositions[i * 3 + 2] = center.z + offsetZ;
      }
      nebulaGeo.attributes.position.needsUpdate = true;
      nebulaMat.opacity = 0.15 + galaxyFormation * 0.25;

      // ── Black hole size and disk ────────────────────────────────────────
      // Black hole grows as galaxies merge during contraction
      const bhScale = 0.1 + (1 - universeScale) * 2.5; // small at expansion, big at crunch
      bhGroup.scale.setScalar(bhScale);
      blackHole.material.opacity = Math.min(1, bhScale * 0.5);
      disk.material.opacity = 0.3 + (1 - universeScale) * 0.7;
      glowRing.material.opacity = 0.1 + (1 - universeScale) * 0.5;

      // Light intensity follows universeScale
      pointLight.intensity = 1 + universeScale * 3;

      // ── Camera movement ─────────────────────────────────────────────────
      camera.position.x = Math.sin(elapsed * 0.03) * 20;
      camera.position.y = 5 + Math.cos(elapsed * 0.05) * 15;
      camera.lookAt(0, 0, 0);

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
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />
    </div>
  );
}
