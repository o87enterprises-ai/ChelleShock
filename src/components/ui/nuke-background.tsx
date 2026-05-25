"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const TOTAL_DURATION = 8.0;

export function NukeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a0a00);
    scene.fog = new THREE.FogExp2(0x1a0a00, 0.0004);

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    camera.position.set(0, 12, 180);
    camera.lookAt(0, 0, 0);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: 0x2b1408, roughness: 0.9, metalness: 0.1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    scene.add(ground);

    const gridHelper = new THREE.GridHelper(400, 40, 0x331100, 0x110800);
    scene.add(gridHelper);

    // Flash
    const flashMat = new THREE.ShaderMaterial({
      uniforms: { opacity: { value: 0 }, color: { value: new THREE.Color(0xffffff) } },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        uniform float opacity;
        uniform vec3 color;
        void main() {
          float falloff = 1.0 - length(vPos) / 10.0;
          gl_FragColor = vec4(color, opacity * max(falloff, 0.0) * 2.5);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flash = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), flashMat);
    scene.add(flash);

    // Mushroom cloud
    const cloudGroup = new THREE.Group();

    const stemCount = 3000;
    const stemGeo = new THREE.BufferGeometry();
    const stemPos = new Float32Array(stemCount * 3);
    const stemCol = new Float32Array(stemCount * 3);
    for (let i = 0; i < stemCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2 + Math.random() * 10;
      stemPos[i * 3] = Math.cos(angle) * radius;
      stemPos[i * 3 + 1] = -20 + Math.random() * 60;
      stemPos[i * 3 + 2] = Math.sin(angle) * radius;
      const t = Math.random();
      stemCol[i * 3] = 1.0;
      stemCol[i * 3 + 1] = 0.2 + t * 0.6;
      stemCol[i * 3 + 2] = t * 0.5;
    }
    stemGeo.setAttribute("position", new THREE.BufferAttribute(stemPos, 3));
    stemGeo.setAttribute("color", new THREE.BufferAttribute(stemCol, 3));
    cloudGroup.add(
      new THREE.Points(
        stemGeo,
        new THREE.PointsMaterial({
          size: 1.2,
          vertexColors: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.8,
        })
      )
    );

    // Cap
    const capMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0xff4400) },
        color2: { value: new THREE.Color(0xffaa00) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vPos = worldPos.xyz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform float time;
        uniform vec3 color1;
        uniform vec3 color2;
        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 1.0, 0.0))), 2.5);
          float height = clamp((vPos.y + 5.0) / 30.0, 0.0, 1.0);
          vec3 col = mix(color1, color2, height);
          float alpha = fresnel * 0.8 + 0.4;
          gl_FragColor = vec4(col * 1.2, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), capMat);
    cap.position.y = 25;
    cap.scale.set(1.2, 0.6, 1.2);
    cloudGroup.add(cap);

    // Inner fireball
    const fireball = new THREE.Mesh(
      new THREE.SphereGeometry(7, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffaa22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.9,
      })
    );
    fireball.position.y = 20;
    cloudGroup.add(fireball);

    cloudGroup.scale.set(0, 0, 0);
    scene.add(cloudGroup);

    // Shockwave
    const shockMat = new THREE.ShaderMaterial({
      uniforms: { opacity: { value: 0 }, color: { value: new THREE.Color(0xffaa44) } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float opacity;
        uniform vec3 color;
        void main() {
          float thickness = 0.1;
          float dist = abs(vUv.x - 0.5) * 2.0;
          float alpha = smoothstep(1.0, 1.0 - thickness, dist) *
                        (1.0 - smoothstep(0.0, thickness, dist));
          gl_FragColor = vec4(color, opacity * alpha * 0.9);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shockwave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.8, 16, 64), shockMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.y = 0.1;
    shockwave.scale.set(0, 0, 0);
    scene.add(shockwave);

    // Screen-white overlay
    const overlayDiv = document.createElement("div");
    overlayDiv.style.cssText =
      "position:absolute;top:0;left:0;width:100%;height:100%;background:white;opacity:0;transition:opacity 0.1s;pointer-events:none;z-index:5";
    canvas.parentElement?.appendChild(overlayDiv);

    // Lighting
    scene.add(new THREE.AmbientLight(0x221100, 1.5));
    const dirLight = new THREE.DirectionalLight(0xffccaa, 2);
    dirLight.position.set(50, 80, 50);
    scene.add(dirLight);

    // Animation
    const clock = new THREE.Clock();
    let frameId: number;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const t = elapsed % TOTAL_DURATION;

      const flashStart = 0.0;
      const flashEnd = 0.6;
      const cloudStart = 0.3;
      const cloudFull = 4.0;
      const shockStart = 1.0;
      const shockCameraHit = 5.5;
      const resetStart = 7.5;

      // Flash
      if (t >= flashStart && t <= flashEnd) {
        const flashT = (t - flashStart) / (flashEnd - flashStart);
        flashMat.uniforms.opacity.value = Math.sin(flashT * Math.PI) * 2.5;
        flash.scale.setScalar(1 + flashT * 15);
      } else {
        flashMat.uniforms.opacity.value = 0;
      }

      // Cloud rise
      const cloudRise = Math.max(0, Math.min(1, (t - cloudStart) / (cloudFull - cloudStart)));
      const easedRise = cloudRise * cloudRise * (3 - 2 * cloudRise);
      cloudGroup.scale.setScalar(easedRise);
      cloudGroup.position.y = -10 + easedRise * 35;
      capMat.uniforms.time.value = elapsed;

      if (t > cloudFull) {
        cloudGroup.scale.setScalar(1 + Math.sin(elapsed * 2) * 0.02);
      }

      // Shockwave
      if (t >= shockStart && t <= shockCameraHit + 0.5) {
        const swT = Math.max(0, Math.min(1, (t - shockStart) / (shockCameraHit - shockStart)));
        shockwave.scale.set(swT * 160, swT * 160, 1);
        shockMat.uniforms.opacity.value = (1 - swT * 0.7) * 0.8;
      } else {
        shockMat.uniforms.opacity.value = 0;
        shockwave.scale.set(0, 0, 0);
      }

      // Blast overlay
      if (t > shockCameraHit && t < shockCameraHit + 0.3) {
        overlayDiv.style.opacity = "0.8";
      } else {
        overlayDiv.style.opacity = "0";
      }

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
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      overlayDiv.remove();
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full -z-10">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute inset-0 bg-black/30 pointer-events-none" />
    </div>
  );
}
