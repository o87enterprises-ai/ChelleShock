"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_DURATION = 16; // Increased duration for a longer pause

export default function DoomsdayBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // ----- Scene, Camera, Renderer -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080005);
    scene.fog = new THREE.FogExp2(0x080005, 0.003);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    containerRef.current.appendChild(renderer.domElement);

    // ----- Shared: Nebula sky backdrop (restored from landing page) -----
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

    // ----- Mountains (restored from landing page) -----
    const mountainColors = [{ z: -140, h: 90, color: 0x1a1a2e, op: 0.85 }];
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

    // ----- Doomsday Mushroom Cloud (restored from landing page) -----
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

    // Cap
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

    // Shockwave ring
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xff6600, transparent: true, opacity: 0.4,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const shockwave = new THREE.Mesh(new THREE.RingGeometry(5, 30, 48), shockMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.y = -50;
    doomGroup.add(shockwave);

    doomGroup.position.set(0, 0, 0); // Already risen
    scene.add(doomGroup);

    // ----- Bunker Floor Plan (from previous implementation) -----
    const bunkerGroup = new THREE.Group();
    bunkerGroup.visible = false;
    scene.add(bunkerGroup);

    const gridHelper = new THREE.GridHelper(20, 20, 0x00ffff, 0x003344);
    gridHelper.position.y = -80;
    bunkerGroup.add(gridHelper);

    const wallMat = new THREE.MeshBasicMaterial({
      color: 0x00ccff,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    function addWall(x: number, z: number, w: number, d: number) {
      const wallGeo = new THREE.BoxGeometry(w, 2, d);
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.set(x, -79, z);
      bunkerGroup.add(wall);
    }

    addWall(0, -3, 6, 0.2);
    addWall(-3, 0, 0.2, 6);
    addWall(2, -1, 4, 0.2);
    addWall(0, 1, 6, 0.2);

    // ----- Camera Path Waypoints -----
    const keyPositions = [
      new THREE.Vector3(0, 25, 300),   // Hero start
      new THREE.Vector3(0, 150, 0),    // Overhead bomb (restored y: 150)
      new THREE.Vector3(0, 40, 0),     // Entering cloud top
      new THREE.Vector3(0, -50, 0),    // Ground level
      new THREE.Vector3(0, -80, 3),    // Bunker view (Target for pause)
      new THREE.Vector3(0, -80, 3),    // Hold bunker view
    ];

    const keyLookAts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 50, 0),     // Aim at cloud cap
      new THREE.Vector3(0, 50, 0),
      new THREE.Vector3(0, -50, -5),
      new THREE.Vector3(0, -80, 0),
      new THREE.Vector3(0, -80, 0),
    ];

    // ----- Animation Loop -----
    const clock = new THREE.Clock();
    let animationId: number;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const raw = (elapsed % CYCLE_DURATION) / CYCLE_DURATION;
      
      // Triangle wave with extra time at the bottom (0 -> 1 -> 0)
      // To create a significant pause, we'll spend 40% of the time at the "1" state
      let progress;
      if (raw < 0.3) {
        progress = raw / 0.3; // 0 to 1 over first 30%
      } else if (raw < 0.7) {
        progress = 1;         // Hold at 1 for next 40% (pause)
      } else {
        progress = (1 - raw) / 0.3; // 1 to 0 over last 30%
      }

      // Smooth the progress for camera transition
      const eased = progress * progress * (3 - 2 * progress);

      const segCount = keyPositions.length - 1;
      const segFloat = eased * segCount;
      const segIndex = Math.min(Math.floor(segFloat), segCount - 1);
      const t = segFloat - segIndex;

      camera.position.copy(keyPositions[segIndex]).lerp(keyPositions[segIndex + 1], t);
      const lookTarget = keyLookAts[segIndex].clone().lerp(keyLookAts[segIndex + 1], t);
      camera.lookAt(lookTarget);

      // Visibility & Fog
      bunkerGroup.visible = camera.position.y < -25;
      if (camera.position.y < 0) {
        scene.fog = new THREE.FogExp2(0x000011, 0.01); // Thicker fog underground
      } else {
        scene.fog = new THREE.FogExp2(0x080005, 0.003);
      }

      nebulaMat.uniforms.time.value = elapsed;
      capMat.uniforms.time.value    = elapsed;

      renderer.render(scene, camera);
    }

    animate();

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
      className="fixed inset-0 z-0"
      style={{ pointerEvents: "none" }}
    />
  );
}
