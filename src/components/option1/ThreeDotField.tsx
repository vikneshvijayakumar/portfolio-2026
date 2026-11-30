import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ThreeDotFieldProps {
  theme: "light" | "dark";
}

export function ThreeDotField({ theme }: ThreeDotFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const materialRef = useRef<THREE.PointsMaterial | null>(null);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.color.set(theme === "dark" ? 0xa1a1aa : 0x52525b);
      materialRef.current.opacity = theme === "dark" ? 0.34 : 0.28;
    }
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 4.2, 8.8);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const cols = 42;
    const rows = 24;
    const spacing = 0.56;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const baseCoords = new Float32Array(count * 2);

    let ptr = 0;
    let bPtr = 0;
    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        const x = (ix - cols / 2) * spacing;
        const z = (iz - rows / 2) * spacing;
        positions[ptr++] = x;
        positions[ptr++] = 0;
        positions[ptr++] = z;
        baseCoords[bPtr++] = x;
        baseCoords[bPtr++] = z;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: theme === "dark" ? 0xa1a1aa : 0x52525b,
      size: 0.052,
      transparent: true,
      opacity: theme === "dark" ? 0.34 : 0.28,
      sizeAttenuation: true,
    });
    materialRef.current = material;

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      pointer.targetX = nx * 7;
      pointer.targetY = -ny * 4.5;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = reducedMotion ? 0 : clock.getElapsedTime();
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < count; i++) {
        const bx = baseCoords[i * 2];
        const bz = baseCoords[i * 2 + 1];

        const wave =
          Math.sin(bx * 0.45 + t * 0.7) * 0.22 +
          Math.cos(bz * 0.5 + t * 0.55) * 0.18;

        const dx = bx - pointer.x;
        const dz = bz - pointer.y;
        const dist = Math.sqrt(dx * dx + dz * dz);
        const ripple = Math.exp(-dist * 0.38) * 0.95;

        arr[i * 3 + 1] = wave + ripple;
      }

      posAttr.needsUpdate = true;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_85%)]"
    />
  );
}
