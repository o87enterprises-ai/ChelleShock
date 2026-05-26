"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_HALF = 12; // seconds for one-way trip; full loop = 24s

export default function LuxuryBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // ----- Scene, Camera, Renderer -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    scene.fog = new THREE.Fog(0x1a1a2e, 40, 200);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      300
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // ----- Lights -----
    const ambient = new THREE.AmbientLight(0x404066);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffeedd, 1.2);
    dir.position.set(1, 1, 0.5);
    scene.add(dir);

    // ----- Skyscraper -----
    const buildingGroup = new THREE.Group();
    buildingGroup.position.y = 0;
    scene.add(buildingGroup);

    const buildingHeight = 60;
    const buildingWidth = 8;
    const buildingDepth = 8;

    // Main structure (glossy dark tower)
    const towerGeo = new THREE.BoxGeometry(buildingWidth, buildingHeight, buildingDepth);
    const towerMat = new THREE.MeshPhongMaterial({
      color: 0x222233,
      emissive: 0x000011,
      specular: 0x444466,
      shininess: 30,
    });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.y = buildingHeight / 2;
    buildingGroup.add(tower);

    // Windows (grid of emissive rectangles on all four sides)
    const windowMat = new THREE.MeshBasicMaterial({ color: 0xffdd99 });
    const windowGeo = new THREE.PlaneGeometry(1, 1.5);
    for (let floor = 0; floor < 20; floor++) {
      for (let col = -3; col <= 3; col++) {
        if (col === 0) continue; // skip center column
        const y = floor * 3 + 2;
        const offset = col * 1.2;
        // Front (z+ side)
        const w1 = new THREE.Mesh(windowGeo, windowMat);
        w1.position.set(offset, y, buildingDepth / 2 + 0.05);
        buildingGroup.add(w1);
        // Back (z-)
        const w2 = new THREE.Mesh(windowGeo, windowMat);
        w2.position.set(offset, y, -buildingDepth / 2 - 0.05);
        w2.rotation.y = Math.PI;
        buildingGroup.add(w2);
        // Left (x-)
        const w3 = new THREE.Mesh(windowGeo, windowMat);
        w3.position.set(-buildingWidth / 2 - 0.05, y, offset);
        w3.rotation.y = -Math.PI / 2;
        buildingGroup.add(w3);
        // Right (x+)
        const w4 = new THREE.Mesh(windowGeo, windowMat);
        w4.position.set(buildingWidth / 2 + 0.05, y, offset);
        w4.rotation.y = Math.PI / 2;
        buildingGroup.add(w4);
      }
    }

    // Rooftop spire
    const spireGeo = new THREE.ConeGeometry(0.5, 6, 8);
    const spireMat = new THREE.MeshPhongMaterial({ color: 0xaaaacc, emissive: 0x111122 });
    const spire = new THREE.Mesh(spireGeo, spireMat);
    spire.position.y = buildingHeight + 3;
    buildingGroup.add(spire);

    // Ground plane (city base)
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x111122, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    scene.add(ground);

    // Surrounding small buildings for context
    const smallBuildingMat = new THREE.MeshPhongMaterial({ color: 0x334455 });
    for (let i = 0; i < 30; i++) {
      const w = 1 + Math.random() * 3;
      const d = 1 + Math.random() * 3;
      const h = 2 + Math.random() * 15;
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, smallBuildingMat);
      const angle = Math.random() * Math.PI * 2;
      const radius = 18 + Math.random() * 30;
      mesh.position.x = Math.cos(angle) * radius;
      mesh.position.z = Math.sin(angle) * radius;
      mesh.position.y = h / 2;
      scene.add(mesh);
    }

    // ----- Camera path key points (one-way) -----
    const keyPositions = [
      new THREE.Vector3(-35, 6, 35),   // Start – street level side A
      new THREE.Vector3(-18, 35, 18),  // Ascending side A
      new THREE.Vector3(-5, 55, 5),    // Top corner side A
      new THREE.Vector3(0, 75, 0),     // Bird's-eye directly overhead
      new THREE.Vector3(5, 55, -5),    // Top corner side B
      new THREE.Vector3(18, 35, -18),  // Descending side B
      new THREE.Vector3(35, 6, -35),   // End – street level side B (mirror)
    ];

    const keyLookAts = [
      new THREE.Vector3(0, 30, 0),     // look at building middle
      new THREE.Vector3(0, 45, 0),
      new THREE.Vector3(0, 58, 0),
      new THREE.Vector3(0, 30, 0),     // looking down at roof from above
      new THREE.Vector3(0, 58, 0),
      new THREE.Vector3(0, 45, 0),
      new THREE.Vector3(0, 30, 0),
    ];

    // Interpolation helper (catmull-rom for smooth curves)
    const curvePos = new THREE.CatmullRomCurve3(keyPositions);
    const curveLook = new THREE.CatmullRomCurve3(keyLookAts);

    // ----- Animation loop -----
    const clock = new THREE.Clock();
    let animationId: number;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      // Triangle wave: 0 → 1 → 0 over CYCLE_HALF seconds forward + CYCLE_HALF reverse
      const raw = (elapsed % (CYCLE_HALF * 2)) / CYCLE_HALF; // 0..2
      const progress = raw <= 1 ? raw : 2 - raw; // 0→1→0

      // Along the one-way curve: progress 0 = start, 1 = end
      const pos = curvePos.getPointAt(progress);
      const lookTarget = curveLook.getPointAt(progress);
      camera.position.copy(pos);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    }

    animate();

    // ----- Resize handler -----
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
