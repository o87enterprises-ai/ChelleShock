"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_DURATION = 14; // seconds

export default function DoomsdayBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // ----- Scene, Camera, Renderer -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);
    scene.fog = new THREE.Fog(0x0a0a1a, 1, 400);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 25, 300);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // ----- Lights -----
    scene.add(new THREE.AmbientLight(0x404066, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffeedd, 1.5);
    dirLight.position.set(1, 1, 1);
    scene.add(dirLight);

    // ===== MOUNTAINS (copied from hero section) =====
    const mountainsGroup = new THREE.Group();
    scene.add(mountainsGroup);

    const mountainMat = new THREE.MeshStandardMaterial({
      color: 0x223344,
      roughness: 0.8,
    });

    for (let i = 0; i < 40; i++) {
      const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(8 + Math.random() * 20, 15 + Math.random() * 50, 8),
        mountainMat
      );
      const angle = (i / 40) * Math.PI * 2;
      const radius = 120 + Math.random() * 60;
      mountain.position.x = Math.cos(angle) * radius;
      mountain.position.z = Math.sin(angle) * radius;
      mountain.position.y = -10 - Math.random() * 10;
      mountainsGroup.add(mountain);
    }

    // ===== DOOMSDAY MUSHROOM CLOUD (copied & adapted) =====
    const doomGroup = new THREE.Group();
    scene.add(doomGroup);

    // Stem particles
    const stemGeo = new THREE.BufferGeometry();
    const stemCount = 300;
    const stemPositions = new Float32Array(stemCount * 3);
    for (let i = 0; i < stemCount; i++) {
      const i3 = i * 3;
      const y = -25 + Math.random() * 65;
      const radius = 2 + Math.random() * 6;
      const angle = Math.random() * Math.PI * 2;
      stemPositions[i3] = Math.cos(angle) * radius;
      stemPositions[i3 + 1] = y;
      stemPositions[i3 + 2] = Math.sin(angle) * radius;
    }
    stemGeo.setAttribute("position", new THREE.BufferAttribute(stemPositions, 3));
    const stemMat = new THREE.PointsMaterial({
      color: 0xcc8844,
      size: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const stemPoints = new THREE.Points(stemGeo, stemMat);
    doomGroup.add(stemPoints);

    // Cap
    const capGeo = new THREE.SphereGeometry(22, 32, 32);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x332211,
      emissive: 0x110000,
      roughness: 1,
      transparent: true,
      opacity: 0.85,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 50;
    doomGroup.add(capMesh);

    // Flash (point light)
    const flashLight = new THREE.PointLight(0xff8800, 2, 80);
    doomGroup.add(flashLight);

    // Shockwave ring
    const ringGeo = new THREE.TorusGeometry(15, 0.8, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.6,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -25;
    doomGroup.add(ring);

    // ===== BUNKER FLOOR PLAN =====
    const bunkerGroup = new THREE.Group();
    bunkerGroup.visible = false; // hidden until underground
    scene.add(bunkerGroup);

    // Grid floor
    const gridHelper = new THREE.GridHelper(20, 20, 0x00ffff, 0x003344);
    gridHelper.position.y = -80;
    bunkerGroup.add(gridHelper);

    // Room outlines (thin boxes as walls)
    const wallMat = new THREE.MeshBasicMaterial({
      color: 0x00ccff,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    function addWall(x: number, z: number, w: number, d: number) {
      const wallGeo = new THREE.BoxGeometry(w, 2, d);
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.set(x, -79, z); // slightly above grid
      bunkerGroup.add(wall);
    }

    // Simple L-shaped bunker rooms
    addWall(0, -3, 6, 0.2);
    addWall(-3, 0, 0.2, 6);
    addWall(2, -1, 4, 0.2);
    addWall(0, 1, 6, 0.2);

    // ===== CAMERA PATH KEY POINTS =====
    const keyPositions = [
      new THREE.Vector3(0, 25, 300),   // Hero start
      new THREE.Vector3(0, 100, 0),    // Overhead bomb
      new THREE.Vector3(0, 40, 0),     // Entering cloud top
      new THREE.Vector3(0, -50, 0),    // Ground level
      new THREE.Vector3(0, -80, 3),    // Bunker view
    ];

    const keyLookAts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 50, 0),
      new THREE.Vector3(0, 50, 0),
      new THREE.Vector3(0, -50, -5),
      new THREE.Vector3(0, -80, 0),
    ];

    // ===== ANIMATION LOOP =====
    const clock = new THREE.Clock();
    let animationId: number;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      // Triangle wave: 0 → 1 → 0
      const raw = (elapsed % CYCLE_DURATION) / CYCLE_DURATION;
      const progress = raw < 0.5 ? raw * 2 : 2 - raw * 2;

      // Mushroom cloud rise (0 to 1 over progress=0..0.25, then stay at 1)
      const cloudRise = Math.min(1, progress / 0.25);
      doomGroup.position.y = -25 + cloudRise * 25; // starts at -25, ends at 0
      flashLight.intensity = 2 * cloudRise;
      ring.scale.setScalar(0.5 + cloudRise * 1.5);

      // Camera interpolation using progress
      const segCount = keyPositions.length - 1;
      const segFloat = progress * segCount;
      const segIndex = Math.min(Math.floor(segFloat), segCount - 1);
      const t = segFloat - segIndex;

      camera.position.copy(keyPositions[segIndex]).lerp(keyPositions[segIndex + 1], t);
      const lookTarget = keyLookAts[segIndex].clone().lerp(keyLookAts[segIndex + 1], t);
      camera.lookAt(lookTarget);

      // Show bunker when camera y < -25
      bunkerGroup.visible = camera.position.y < -25;

      // Optionally fade fog for underground feel
      if (camera.position.y < 0) {
        scene.fog = new THREE.Fog(0x000011, 0.5, 100);
      } else {
        scene.fog = new THREE.Fog(0x0a0a1a, 1, 400);
      }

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

    // ----- Cleanup -----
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
