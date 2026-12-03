"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Ambient Three.js layer: floating 3D hearts + golden sparkles, mouse/scroll parallax. */
export default function HeartsScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = window.innerWidth < 768;
    const HEARTS = isSmall ? 16 : 32;
    const SPARKS = isSmall ? 160 : 360;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSmall, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // WebGL unavailable — the page still works without the ambient layer.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 14;

    // Lights: warm gold key + crimson and violet rims.
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const key = new THREE.PointLight(0xf0d38a, 60, 60);
    key.position.set(6, 8, 10);
    const rim1 = new THREE.PointLight(0xe0446d, 45, 50);
    rim1.position.set(-10, -4, 6);
    const rim2 = new THREE.PointLight(0x9b5de5, 40, 50);
    rim2.position.set(8, -8, 4);
    scene.add(key, rim1, rim2);

    // Heart geometry.
    const s = new THREE.Shape();
    s.moveTo(0, 0.35);
    s.bezierCurveTo(0, 0.35, -0.05, 0.6, -0.3, 0.6);
    s.bezierCurveTo(-0.65, 0.6, -0.65, 0.2, -0.65, 0.2);
    s.bezierCurveTo(-0.65, -0.05, -0.4, -0.35, 0, -0.6);
    s.bezierCurveTo(0.4, -0.35, 0.65, -0.05, 0.65, 0.2);
    s.bezierCurveTo(0.65, 0.2, 0.65, 0.6, 0.3, 0.6);
    s.bezierCurveTo(0.05, 0.6, 0, 0.35, 0, 0.35);
    const geometry = new THREE.ExtrudeGeometry(s, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 4,
      curveSegments: 18,
    });
    geometry.center();

    const material = new THREE.MeshStandardMaterial({
      metalness: 0.55,
      roughness: 0.28,
      transparent: true,
      opacity: 0.85,
    });
    const hearts = new THREE.InstancedMesh(geometry, material, HEARTS);
    const palette = [0xd4af37, 0xe8b4a0, 0x9b1239, 0xc2185b, 0x7b2cbf, 0xf0d38a].map((c) => new THREE.Color(c));

    type HeartData = { x: number; y: number; z: number; speed: number; spin: number; rot: number; scale: number; sway: number; phase: number };
    const spreadX = 22;
    const spreadY = 18;
    const data: HeartData[] = Array.from({ length: HEARTS }, (_, i) => {
      hearts.setColorAt(i, palette[i % palette.length]);
      return {
        x: (Math.random() - 0.5) * spreadX,
        y: (Math.random() - 0.5) * spreadY,
        z: -Math.random() * 10 + 2,
        speed: 0.004 + Math.random() * 0.01,
        spin: (Math.random() - 0.5) * 0.02,
        rot: Math.random() * Math.PI * 2,
        scale: 0.35 + Math.random() * 0.65,
        sway: 0.2 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      };
    });
    if (hearts.instanceColor) hearts.instanceColor.needsUpdate = true;

    // Golden sparkle particles.
    const sparkGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(SPARKS * 3);
    for (let i = 0; i < SPARKS; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = -Math.random() * 14;
    }
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const sparks = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({
        color: 0xf0d38a,
        size: 0.06,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );

    const group = new THREE.Group();
    group.add(hearts, sparks);
    scene.add(group);

    const dummy = new THREE.Object3D();
    const pointer = { x: 0, y: 0 };
    let scrollY = window.scrollY;
    let frame = 0;
    let t = 0;

    const update = () => {
      t += 0.016;
      for (let i = 0; i < HEARTS; i++) {
        const h = data[i];
        h.y += h.speed;
        h.rot += h.spin;
        if (h.y > spreadY / 2 + 1) {
          h.y = -spreadY / 2 - 1;
          h.x = (Math.random() - 0.5) * spreadX;
        }
        dummy.position.set(h.x + Math.sin(t + h.phase) * h.sway, h.y, h.z);
        dummy.rotation.set(Math.sin(t * 0.6 + h.phase) * 0.4, h.rot, Math.sin(t * 0.4 + h.phase) * 0.2);
        const pulse = 1 + Math.sin(t * 2 + h.phase) * 0.04;
        dummy.scale.setScalar(h.scale * pulse);
        dummy.updateMatrix();
        hearts.setMatrixAt(i, dummy.matrix);
      }
      hearts.instanceMatrix.needsUpdate = true;
      sparks.rotation.y = t * 0.02;

      camera.position.x += (pointer.x * 1.6 - camera.position.x) * 0.04;
      camera.position.y += (-pointer.y * 1.2 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      group.rotation.x = scrollY * 0.0002;
      group.position.y = scrollY * 0.0015;
      renderer.render(scene, camera);
    };

    const loop = () => {
      update();
      frame = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (reduce) update();
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduce) loop();
    };

    window.addEventListener("resize", onResize);
    if (reduce) {
      update();
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      loop();
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      sparkGeo.dispose();
      (sparks.material as THREE.Material).dispose();
      hearts.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
