import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';
import { useInViewPause } from '../hooks/useInViewPause';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const Gyro3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();
  const { ref: visibilityRef, isVisible } = useInViewPause<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 160;
    const height = container.clientHeight || 160;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const strokeColor = theme === 'dark' ? 0xffffff : 0x000000;
    const mutedColor = theme === 'dark' ? 0x525252 : 0xa3a3a3;

    const group = new THREE.Group();
    scene.add(group);

    // Outer gimbal ring
    const ring1Geo = new THREE.TorusGeometry(1.55, 0.018, 8, 64);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: strokeColor });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    group.add(ring1);

    // Middle gimbal ring
    const ring2Geo = new THREE.TorusGeometry(1.18, 0.015, 8, 56);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: mutedColor });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 3;
    group.add(ring2);

    // Inner wireframe icosahedron core
    const coreGeo = new THREE.IcosahedronGeometry(0.68, 0);
    const coreWire = new THREE.WireframeGeometry(coreGeo);
    const coreMat = new THREE.LineBasicMaterial({ color: strokeColor });
    const core = new THREE.LineSegments(coreWire, coreMat);
    group.add(core);

    const onWindowMouseMove = (e: MouseEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onWindowMouseMove, { passive: true });

    let rafId = 0;
    const animate = () => {
      if (!isVisible) return;

      if (!reducedMotion) {
        const beat = (window as unknown as { __sahilBeat?: number }).__sahilBeat || 0;
        const boost = 1 + beat * 2.8;

        ring1.rotation.x += 0.006 * boost;
        ring1.rotation.y += 0.008 * boost;
        ring2.rotation.y -= 0.009 * boost;
        ring2.rotation.z += 0.005 * boost;
        core.rotation.x -= 0.007 * boost;
        core.rotation.y += 0.01 * boost;

        const targetScale = 1 + beat * 0.16;
        group.scale.x += (targetScale - group.scale.x) * 0.25;
        group.scale.y = group.scale.x;
        group.scale.z = group.scale.x;

        group.rotation.y += (pointerRef.current.x * 0.55 - group.rotation.y) * 0.06;
        group.rotation.x += (-pointerRef.current.y * 0.45 - group.rotation.x) * 0.06;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 160;
      const h = container.clientHeight || 160;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', onWindowMouseMove);
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      coreGeo.dispose();
      coreWire.dispose();
      coreMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, isVisible, reducedMotion]);

  return (
    <div
      ref={visibilityRef}
      className="relative w-32 h-32 sm:w-36 sm:h-36 border border-[var(--border-hairline)] bg-[var(--bg-surface)] shrink-0"
      title="Interactive 3D Wireframe Gyroscope"
    >
      <div ref={mountRef} className="w-full h-full" />
      <span className="pointer-events-none absolute bottom-1.5 right-2 font-mono-tech text-[8px] tracking-[0.16em] text-[var(--text-muted)]">
        GYRO · 3D
      </span>
    </div>
  );
};
