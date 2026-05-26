"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const CYCLE_DURATION = 20; // seconds for one full loop

// Home color variants
const HOME_COLORS = [0x4a90e2, 0x50e3c2, 0xf5a623]; // Blue, Teal, Orange

// Three clearing positions (x, z) – arranged in a triangle
const CLEARINGS = [
  { center: new THREE.Vector3(0, 0, 25), color: HOME_COLORS[0] },
  { center: new THREE.Vector3(25, 0, -10), color: HOME_COLORS[1] },
  { center: new THREE.Vector3(-25, 0, -10), color: HOME_COLORS[2] },
];

// Helper: create a simple prefab cabin
function createCabin(color: number): THREE.Group {
  const group = new THREE.Group();

  // Main body (box)
  const bodyGeo = new THREE.BoxGeometry(4, 3, 5);
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 1.5;
  group.add(body);

  // Roof (two triangles to make a simple pitched roof)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.5, 0);
  roofShape.lineTo(0, 1.2);
  roofShape.lineTo(2.5, 0);
  roofShape.closePath();
  const extrudeSettings = { steps: 1, depth: 5.5, bevelEnabled: false };
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, extrudeSettings);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xccddff, roughness: 0.7 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(-2.5, 3, -2.75);
  roof.rotation.y = 0;
  roof.rotation.x = 0;
  group.add(roof);

  // Door
  const doorGeo = new THREE.PlaneGeometry(0.8, 2);
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const door = new THREE.Mesh(doorGeo, doorMat);
  door.position.set(0, 1, 2.51);
  group.add(door);

  // Windows
  const winGeo = new THREE.PlaneGeometry(0.7, 0.7);
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffffaa,
    emissive: 0x444400,
    side: THREE.DoubleSide,
  });
  const winLeft = new THREE.Mesh(winGeo, winMat);
  winLeft.position.set(-1.5, 2, 2.51);
  group.add(winLeft);
  const winRight = winLeft.clone();
  winRight.position.x = 1.5;
  group.add(winRight);

  return group;
}

export default function PopUpBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // ----- Scene, Camera, Renderer -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // sky blue
    scene.fog = new THREE.Fog(0x87ceeb, 30, 100);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0, 12, 50);
    camera.lookAt(0, 0, 25);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // ----- Lights -----
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xfff5e6, 1.2);
    sun.position.set(50, 50, 30);
    scene.add(sun);

    // ----- Ground -----
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3a6b35, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    scene.add(ground);

    // ----- Trees (dense forest) -----
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.8 });

    // Exclusion zones for clearings (radius 8 around each clearing center)
    const clearingRadius = 8;
    function isInsideClearing(x: number, z: number): boolean {
      for (const c of CLEARINGS) {
        const dx = x - c.center.x;
        const dz = z - c.center.z;
        if (Math.sqrt(dx * dx + dz * dz) < clearingRadius) return true;
      }
      return false;
    }

    // Random trees in a 80x80 area
    for (let i = 0; i < 300; i++) {
      const x = (Math.random() - 0.5) * 80;
      const z = (Math.random() - 0.5) * 80;
      if (isInsideClearing(x, z)) continue;

      const tree = new THREE.Group();
      const height = 3 + Math.random() * 5;
      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.4, height);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = height / 2;
      tree.add(trunk);

      // Foliage cones
      const levels = 2 + Math.floor(Math.random() * 2);
      for (let j = 0; j < levels; j++) {
        const radius = 1.2 - j * 0.3;
        const coneGeo = new THREE.ConeGeometry(radius, 1.5, 8);
        const cone = new THREE.Mesh(coneGeo, foliageMat);
        cone.position.y = height - 0.2 + j * 1.2;
        tree.add(cone);
      }

      tree.position.set(x, 0, z);
      treeGroup.add(tree);
    }

    // ----- Cabins -----
    CLEARINGS.forEach(({ center, color }) => {
      const cabin = createCabin(color);
      cabin.position.copy(center);
      cabin.position.y = 0;
      scene.add(cabin);
    });

    // ----- Camera Path Waypoints (closed loop) -----
    // The path goes: View1 -> Forest1 -> Forest2_entry -> View2 -> Forest2 -> Forest3_entry -> View3 -> Forest3 -> Forest1_entry -> back to View1
    // We'll define positions and lookAt targets
    const waypointsPos: THREE.Vector3[] = [];
    const waypointsLook: THREE.Vector3[] = [];

    // Helper to add a pair
    const addWaypoint = (pos: THREE.Vector3, look: THREE.Vector3) => {
      waypointsPos.push(pos);
      waypointsLook.push(look);
    };

    // Clearing 1 view
    addWaypoint(
      new THREE.Vector3(0, 10, 45),
      CLEARINGS[0].center.clone()
    );
    // Forest near clearing 1 (camera low, looking toward clearing)
    addWaypoint(
      new THREE.Vector3(0, 3, 33),
      CLEARINGS[0].center.clone().add(new THREE.Vector3(0, 2, 0))
    );
    // Forest travel to clearing 2 (through trees)
    addWaypoint(
      new THREE.Vector3(17, 3, 3),
      CLEARINGS[1].center.clone().add(new THREE.Vector3(0, 2, 0))
    );
    // Clearing 2 view
    addWaypoint(
      new THREE.Vector3(35, 10, -15),
      CLEARINGS[1].center.clone()
    );
    // Forest near clearing 2
    addWaypoint(
      new THREE.Vector3(30, 3, -5),
      CLEARINGS[1].center.clone().add(new THREE.Vector3(0, 2, 0))
    );
    // Forest travel to clearing 3
    addWaypoint(
      new THREE.Vector3(-5, 3, -3),
      CLEARINGS[2].center.clone().add(new THREE.Vector3(0, 2, 0))
    );
    // Clearing 3 view
    addWaypoint(
      new THREE.Vector3(-35, 10, -15),
      CLEARINGS[2].center.clone()
    );
    // Forest near clearing 3
    addWaypoint(
      new THREE.Vector3(-30, 3, -5),
      CLEARINGS[2].center.clone().add(new THREE.Vector3(0, 2, 0))
    );
    // Forest travel back to clearing 1
    addWaypoint(
      new THREE.Vector3(-5, 3, 25),
      CLEARINGS[0].center.clone().add(new THREE.Vector3(0, 2, 0))
    );
    // Back to View1 (closing the loop)
    addWaypoint(
      new THREE.Vector3(0, 10, 45),
      CLEARINGS[0].center.clone()
    );

    // Create a closed spline
    const splinePos = new THREE.CatmullRomCurve3(waypointsPos, true);
    const splineLook = new THREE.CatmullRomCurve3(waypointsLook, true);

    // ----- Animation Loop -----
    const clock = new THREE.Clock();
    let animationId: number;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      // Progress 0..1 over the cycle, but we want slow pauses at the view points.
      // We'll map raw progress with easing that spends more time at view indices.
      const raw = (elapsed % CYCLE_DURATION) / CYCLE_DURATION;

      // The waypoints with indices 0,3,6 are "view" points. We can stretch time there.
      // Simple approach: use a piecewise linear mapping, but for simplicity just use a sine ease.
      // Alternatively, we'll just use the spline directly and accept that movement is constant.
      // For a quick result, we'll go with constant speed along the spline.
      const t = raw; // 0→1 along the closed spline

      const pos = splinePos.getPointAt(t);
      const lookTarget = splineLook.getPointAt(t);

      camera.position.copy(pos);
      camera.lookAt(lookTarget);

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
