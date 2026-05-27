"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const PLANET_DATA = [
  { name: "Mercury", size: 0.8, distance: 15, speed: 0.04, color: 0xA5A5A5, tilt: 0.03, rotationSpeed: 0.01 },
  { name: "Venus", size: 1.2, distance: 22, speed: 0.015, color: 0xE3BB76, tilt: 177.3 * (Math.PI / 180), rotationSpeed: 0.005 },
  { name: "Earth", size: 1.3, distance: 30, speed: 0.01, color: 0x2233FF, tilt: 23.5 * (Math.PI / 180), rotationSpeed: 0.02, hasMoon: true },
  { name: "Mars", size: 1.0, distance: 38, speed: 0.008, color: 0xFF4422, tilt: 25.2 * (Math.PI / 180), rotationSpeed: 0.018 },
  { name: "Jupiter", size: 3.5, distance: 55, speed: 0.004, color: 0xD39C7E, tilt: 3.1 * (Math.PI / 180), rotationSpeed: 0.04 },
  { name: "Saturn", size: 3.0, distance: 75, speed: 0.002, color: 0xC5AB6E, tilt: 26.7 * (Math.PI / 180), rotationSpeed: 0.038, hasRings: true },
  { name: "Uranus", size: 1.8, distance: 92, speed: 0.001, color: 0xBBE1E4, tilt: 97.8 * (Math.PI / 180), rotationSpeed: 0.03 },
  { name: "Neptune", size: 1.7, distance: 105, speed: 0.0008, color: 0x6081FF, tilt: 28.3 * (Math.PI / 180), rotationSpeed: 0.032 },
];

export function SolarSystem() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // ----- Scene Setup -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000005);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.set(0, 100, 250);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    // ----- Stars Background -----
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 10000;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 800 + Math.random() * 400;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.7, transparent: true, opacity: 0.8 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // ----- Lighting -----
    const sunLight = new THREE.PointLight(0xFFFFFF, 3, 1000);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x222222);
    scene.add(ambientLight);

    // ----- The Sun -----
    const sunGroup = new THREE.Group();
    scene.add(sunGroup);

    const sunGeo = new THREE.SphereGeometry(8, 64, 64);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xFFDD44 });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sunGroup.add(sun);

    // Sun Glow (Corona)
    const coronaGeo = new THREE.SphereGeometry(9, 64, 64);
    const coronaMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color(0xFF8800) }
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.7 - dot(vNormal, vec3(0, 0, 1.0)), 4.0);
          gl_FragColor = vec4(color, intensity * (0.8 + 0.2 * sin(time * 2.0)));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);
    sunGroup.add(corona);

    // ----- Planets Implementation -----
    const planetMeshes: THREE.Mesh[] = [];
    const planetGroups: THREE.Group[] = []; // Orbit groups

    PLANET_DATA.forEach((data) => {
      const orbitGroup = new THREE.Group();
      scene.add(orbitGroup);
      planetGroups.push(orbitGroup);

      // Planet Tilt Group
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = data.tilt;
      orbitGroup.add(tiltGroup);

      // Planet Mesh
      const geo = new THREE.SphereGeometry(data.size, 32, 32);
      const mat = new THREE.MeshStandardMaterial({
        color: data.color,
        roughness: 0.7,
        metalness: 0.2,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.x = data.distance;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      tiltGroup.add(mesh);
      planetMeshes.push(mesh);

      // Saturn Rings
      if (data.hasRings) {
        const ringGeo = new THREE.RingGeometry(data.size * 1.4, data.size * 2.2, 64);
        const ringMat = new THREE.MeshStandardMaterial({
          color: data.color,
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide
        });
        const rings = new THREE.Mesh(ringGeo, ringMat);
        rings.rotation.x = Math.PI / 2;
        mesh.add(rings);
      }

      // Earth's Moon
      if (data.hasMoon) {
        const moonGeo = new THREE.SphereGeometry(0.3, 16, 16);
        const moonMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.x = 2.5;
        mesh.add(moon);
      }

      // Orbit Path (Ring)
      const pathGeo = new THREE.RingGeometry(data.distance - 0.05, data.distance + 0.05, 128);
      const pathMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.1, side: THREE.DoubleSide });
      const path = new THREE.Mesh(pathGeo, pathMat);
      path.rotation.x = Math.PI / 2;
      scene.add(path);
    });

    // ----- Animation -----
    const clock = new THREE.Clock();
    let animationId: number;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Sun rotation & corona pulse
      sun.rotation.y += 0.002;
      coronaMat.uniforms.time.value = elapsed;

      // Planets movement
      PLANET_DATA.forEach((data, i) => {
        const orbitGroup = planetGroups[i];
        const mesh = planetMeshes[i];

        // Orbital revolution
        orbitGroup.rotation.y = elapsed * data.speed;

        // Axial rotation
        mesh.rotation.y += data.rotationSpeed;
      });

      // Camera: Cinematic slow orbit
      const camAngle = elapsed * 0.05;
      const camDist = 280 + Math.sin(elapsed * 0.2) * 50;
      camera.position.x = Math.sin(camAngle) * camDist;
      camera.position.z = Math.cos(camAngle) * camDist;
      camera.position.y = 100 + Math.sin(elapsed * 0.1) * 30;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    // ----- Resize -----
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
