import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

interface HeroDotGridProps {
  theme: "light" | "dark";
}

const VERTEX_SHADER = `
  uniform vec2 uMouse;
  uniform float uHover;
  uniform vec2 uRippleOrigin;
  uniform float uRippleRadius;
  uniform float uRippleStrength;
  uniform float uPixelRatio;

  attribute vec2 aBasePos;
  varying float vGlow;
  varying float vCore;

  void main() {
    vec2 pos = aBasePos;
    float glow = 0.0;
    float core = 0.0;

    // Calm, restrained zoom + very gentle magnetic drift
    vec2 toCursor = pos - uMouse;
    float dist = length(toCursor);
    float influenceRadius = 145.0;

    if (dist < influenceRadius && uHover > 0.001) {
      float falloff = 1.0 - (dist / influenceRadius);
      float smoothFalloff = falloff * falloff * (3.0 - 2.0 * falloff);
      vec2 dir = dist > 0.001 ? normalize(toCursor) : vec2(0.0);
      pos += dir * smoothFalloff * 2.8 * uHover;
      glow = max(glow, smoothFalloff * uHover);
      core = max(core, pow(smoothFalloff, 2.2) * uHover);
    }

    // Gentle click ripple
    if (uRippleStrength > 0.001) {
      vec2 toRipple = pos - uRippleOrigin;
      float rDist = length(toRipple);
      float band = abs(rDist - uRippleRadius);
      float ringWidth = 48.0;
      if (band < ringWidth) {
        float wave = 1.0 - (band / ringWidth);
        wave = wave * wave * (3.0 - 2.0 * wave);
        vec2 rDir = rDist > 0.001 ? normalize(toRipple) : vec2(0.0);
        pos += rDir * wave * 4.0 * uRippleStrength;
        glow = max(glow, wave * uRippleStrength * 0.75);
        core = max(core, wave * uRippleStrength * 0.6);
      }
    }

    float size = (2.4 + glow * 1.65) * uPixelRatio;

    vGlow = clamp(glow, 0.0, 1.0);
    vCore = clamp(core, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 0.0, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = size;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uBaseColor;
  uniform vec3 uMidColor;
  uniform vec3 uCoreColor;
  uniform float uBaseAlpha;
  varying float vGlow;
  varying float vCore;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);
    if (d > 0.5) discard;

    float alphaEdge = 1.0 - smoothstep(0.36, 0.5, d);
    // Subtle multi-stop tint: neutral -> indigo -> soft cyan/violet whisper at core
    vec3 tinted = mix(uBaseColor, uMidColor, vGlow);
    vec3 color = mix(tinted, uCoreColor, vCore * 0.75);
    float alpha = mix(uBaseAlpha, 0.72, vGlow) * alphaEdge;

    gl_FragColor = vec4(color, alpha);
  }
`;

export function HeroDotGrid({ theme }: HeroDotGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const uniformsRef = useRef<{
    uBaseColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uCoreColor: { value: THREE.Color };
    uBaseAlpha: { value: number };
  } | null>(null);

  useEffect(() => {
    if (!uniformsRef.current) return;
    if (theme === "dark") {
      uniformsRef.current.uBaseColor.value.set(0x71717a);
      uniformsRef.current.uMidColor.value.set(0x818cf8);
      uniformsRef.current.uCoreColor.value.set(0x38bdf8);
      uniformsRef.current.uBaseAlpha.value = 0.22;
    } else {
      uniformsRef.current.uBaseColor.value.set(0x71717a);
      uniformsRef.current.uMidColor.value.set(0x6366f1);
      uniformsRef.current.uCoreColor.value.set(0x0ea5e9);
      uniformsRef.current.uBaseAlpha.value = 0.24;
    }
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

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

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
    camera.position.z = 5;

    const uniforms = {
      uMouse: { value: new THREE.Vector2(-9999, -9999) },
      uHover: { value: 0 },
      uRippleOrigin: { value: new THREE.Vector2(0, 0) },
      uRippleRadius: { value: 0 },
      uRippleStrength: { value: 0 },
      uPixelRatio: { value: dpr },
      uBaseColor: { value: new THREE.Color(0x71717a) },
      uMidColor: {
        value: new THREE.Color(theme === "dark" ? 0x818cf8 : 0x6366f1),
      },
      uCoreColor: {
        value: new THREE.Color(theme === "dark" ? 0x38bdf8 : 0x0ea5e9),
      },
      uBaseAlpha: { value: theme === "dark" ? 0.22 : 0.24 },
    };
    uniformsRef.current = uniforms;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
    });

    let points: THREE.Points | null = null;
    let geometry: THREE.BufferGeometry | null = null;

    const buildGrid = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height);

      camera.left = 0;
      camera.right = width;
      camera.top = 0;
      camera.bottom = height;
      camera.updateProjectionMatrix();

      if (points) {
        scene.remove(points);
        geometry?.dispose();
      }

      const spacing = 26;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const count = cols * rows;
      const positions = new Float32Array(count * 3);
      const basePos = new Float32Array(count * 2);

      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;

      let p = 0;
      let b = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          positions[p++] = x;
          positions[p++] = y;
          positions[p++] = 0;
          basePos[b++] = x;
          basePos[b++] = y;
        }
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );
      geometry.setAttribute("aBasePos", new THREE.BufferAttribute(basePos, 2));

      points = new THREE.Points(geometry, material);
      scene.add(points);
    };

    buildGrid();

    const mouseState = { x: -9999, y: -9999 };
    const xTo = gsap.quickTo(mouseState, "x", {
      duration: 0.4,
      ease: "power3.out",
      onUpdate: () => {
        uniforms.uMouse.value.x = mouseState.x;
      },
    });
    const yTo = gsap.quickTo(mouseState, "y", {
      duration: 0.4,
      ease: "power3.out",
      onUpdate: () => {
        uniforms.uMouse.value.y = mouseState.y;
      },
    });

    const parent = container.parentElement ?? container;

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (uniforms.uHover.value < 0.05) {
        mouseState.x = x;
        mouseState.y = y;
        uniforms.uMouse.value.set(x, y);
      }
      xTo(x);
      yTo(y);
      gsap.to(uniforms.uHover, {
        value: 1,
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const onPointerLeave = () => {
      gsap.to(uniforms.uHover, {
        value: 0,
        duration: 0.55,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      uniforms.uRippleOrigin.value.set(x, y);
      uniforms.uRippleRadius.value = 0;
      uniforms.uRippleStrength.value = 0.85;

      gsap.killTweensOf(uniforms.uRippleRadius);
      gsap.killTweensOf(uniforms.uRippleStrength);

      gsap.to(uniforms.uRippleRadius, {
        value: Math.max(rect.width, rect.height) * 0.55,
        duration: 1.0,
        ease: "power2.out",
      });
      gsap.to(uniforms.uRippleStrength, {
        value: 0,
        duration: 1.0,
        ease: "power3.out",
      });
    };

    parent.addEventListener("pointermove", onPointerMove, { passive: true });
    parent.addEventListener("pointerleave", onPointerLeave, { passive: true });
    parent.addEventListener("pointerdown", onPointerDown, { passive: true });

    const resizeObserver = new ResizeObserver(() => buildGrid());
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(container);

    let rafId = 0;

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      if (!isVisible) return;
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerleave", onPointerLeave);
      parent.removeEventListener("pointerdown", onPointerDown);
      gsap.killTweensOf(uniforms.uHover);
      gsap.killTweensOf(uniforms.uRippleRadius);
      gsap.killTweensOf(uniforms.uRippleStrength);
      geometry?.dispose();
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
      className="pointer-events-none absolute inset-0 overflow-hidden animate-[fade-in_0.8s_ease-out] [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_95%)]"
    />
  );
}
