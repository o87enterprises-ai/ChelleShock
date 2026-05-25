"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_DURATION = 14;

export function UniverseBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050510);

    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 250);
    camera.lookAt(0, 0, 0);

    // Core glow
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 32), coreMat);
    scene.add(core);

    // Particles
    const PARTICLE_COUNT = 4000;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const directions: THREE.Vector3[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      directions.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.sin(phi) * Math.sin(theta),
          Math.cos(phi)
        )
      );
      colors[i * 3] = 0.9 + Math.random() * 0.2;
      colors[i * 3 + 1] = 0.5 + Math.random() * 0.5;
      colors[i * 3 + 2] = 0.8 + Math.random() * 0.4;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 0.6,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.8,
      })
    );
    scene.add(particles);

    // Nebula ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(80, 90, 128),
      new THREE.MeshBasicMaterial({
        color: 0x3333aa,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);

    const light = new THREE.PointLight(0xffffff, 2, 50);
    scene.add(light);

    const clock = new THREE.Clock();
    let animationId: number;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const phase = (elapsed % CYCLE_DURATION) / CYCLE_DURATION;
      const expansionFactor = Math.sin(phase * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
      const holdFactor = Math.pow(expansionFactor, 1.2);
      const maxRadius = 120;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const dir = directions[i];
        const r = maxRadius * holdFactor;
        positions[i * 3] = dir.x * r;
        positions[i * 3 + 1] = dir.y * r;
        positions[i * 3 + 2] = dir.z * r;
      }
      particleGeo.attributes.position.needsUpdate = true;

      core.scale.setScalar(1 + holdFactor * 2);
      coreMat.opacity = 0.5 + holdFactor * 0.5;
      light.intensity = 1 + holdFactor * 3;
      light.color.setHSL(0.1, 1, 0.6 + holdFactor * 0.3);
      ring.scale.setScalar(holdFactor * 1.5);

      camera.position.x = Math.sin(elapsed * 0.05) * 10;
      camera.position.y = Math.cos(elapsed * 0.07) * 10;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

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
