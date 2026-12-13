/* eslint-disable react/no-unknown-property -- three.js props (intensity, position, uniforms…) are valid in R3F JSX */
/* eslint-disable react/prop-types -- project does not use PropTypes */
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { BackSide, Color, SRGBColorSpace, TextureLoader } from "three";
import {
  MAX_TILT,
  ROTATION_SPEED,
  motionSettings,
  moonOpacity,
  supportsWebGL,
  textureUrl,
} from "../three/moonConfig";

const GLOW_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec2 vUv;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Back-side fresnel: brightest just outside the moon's edge, fading to 0 at the glow's rim.
const GLOW_FRAGMENT = /* glsl */ `
  uniform vec3 colorA;
  uniform vec3 colorB;
  varying vec3 vNormal;
  varying vec2 vUv;
  void main() {
    float facing = clamp(-dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
    float intensity = pow(facing, 1.2) * 2.2;
    gl_FragColor = vec4(mix(colorA, colorB, vUv.y), clamp(intensity, 0.0, 1.0));
  }
`;

function query(q) {
  return typeof window !== "undefined" && window.matchMedia ? window.matchMedia(q).matches : false;
}

/** Shared mouse position in [-1, 1], tracked on window because the canvas ignores pointer events. */
function useWindowPointer(enabled) {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!enabled) return undefined;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [enabled]);
  return pointer;
}

function Moon({ motion, pointer, onReady }) {
  const group = useRef();
  const sphere = useRef();
  const map = useLoader(TextureLoader, textureUrl(import.meta.env.BASE_URL, "moon_color.jpg"));
  map.colorSpace = SRGBColorSpace;

  const glowUniforms = useMemo(
    () => ({ colorA: { value: new Color("#3b82f6") }, colorB: { value: new Color("#8b5cf6") } }),
    []
  );

  useEffect(() => { onReady(); }, [onReady]);

  useFrame((_, delta) => {
    if (motion.rotate && sphere.current) sphere.current.rotation.y += ROTATION_SPEED * delta;
    if (motion.followMouse && group.current) {
      const g = group.current.rotation;
      g.x += (-pointer.current.y * MAX_TILT - g.x) * 0.05;
      g.y += (pointer.current.x * MAX_TILT - g.y) * 0.05;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={sphere} rotation={[0.1, -1.2, 0]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial map={map} roughness={1} metalness={0} />
      </mesh>
      <mesh scale={1.22}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          vertexShader={GLOW_VERTEX}
          fragmentShader={GLOW_FRAGMENT}
          uniforms={glowUniforms}
          side={BackSide}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Renders nothing on error (e.g. texture failed / context lost) so the hero looks as before. */
class MoonErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Moon3D({ dark }) {
  const wrapper = useRef(null);
  const [visible, setVisible] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const webgl = useMemo(() => supportsWebGL(), []);
  const mobile = useMemo(() => query("(max-width: 640px)"), []);
  const motion = useMemo(
    () => motionSettings({
      reducedMotion: query("(prefers-reduced-motion: reduce)"),
      touch: query("(pointer: coarse)"),
    }),
    []
  );
  const pointer = useWindowPointer(motion.followMouse);
  const onReady = useMemo(() => () => setLoaded(true), []);

  useEffect(() => {
    if (!wrapper.current || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(wrapper.current);
    return () => io.disconnect();
  }, [webgl]);

  if (!webgl) return null;

  const animated = motion.rotate || motion.followMouse;
  const frameloop = !visible ? "never" : animated ? "always" : "demand";

  return (
    <div
      ref={wrapper}
      className="hero-moon"
      aria-hidden="true"
      style={{ opacity: loaded ? moonOpacity({ dark, mobile }) : 0 }}
    >
      <MoonErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          style={{ pointerEvents: "none" }}
          frameloop={frameloop}
          camera={{ position: [0, 0, 3], fov: 45 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        >
          <ambientLight intensity={0.06} />
          <directionalLight position={[-3, 1.5, 1]} intensity={3.2} color="#dbeafe" />
          <directionalLight position={[3, 0.5, -1]} intensity={1.2} color="#8b5cf6" />
          <Suspense fallback={null}>
            <Moon motion={motion} pointer={pointer} onReady={onReady} />
          </Suspense>
        </Canvas>
      </MoonErrorBoundary>
    </div>
  );
}
