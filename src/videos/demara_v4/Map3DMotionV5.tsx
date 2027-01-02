import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SERIF, STEEL_LAMP, clamp01, easeInOutCubic, easeOutExpo, lerp } from "../demara/theme";
import { heightFieldToNormalTexture } from "../demara3d/realismStack";

/**
 * True 3D Motion-Graphics Cartography Engine (`Map3DMotionV5.tsx`).
 * Upgrades flat 2D maps into cinema-grade *Fern / Johnny Harris / Vox* 3D tilted maps:
 *   - Extruded beveled dark-slate continental map slab (Natural Earth 50m texture + subtle relief normal)
 *   - Subtle glowing latitude/longitude wireframe graticule floating slightly above water
 *   - Elevated curved 3D TubeGeometry route arc + glowing moving ship/signal beacon head
 *   - Rising 3D brass/crimson city pin monoliths + expanding sonar/radar pulse rings
 *   - Curved CatmullRomCurve3 sweeping drone camera tracking Point A -> Arc -> Point B
 *   - Crisp floating HUD coordinates, title bar, and animated year/distance readout
 */

export interface GeoStop3D {
  id: string;
  label: string;
  sub?: string;
  lon: number;
  lat: number;
  active?: boolean;
}

export interface Map3DMotionV5Props {
  region: "north_america" | "trans_pacific" | "korea_west_coast";
  stops: GeoStop3D[];
  mapTexture: THREE.Texture;
  localFrame: number;
  durationFrames: number;
  title?: string;
  footnote?: string;
}

const SLAB_W = 16.0;
const SLAB_D = 8.0;

function lonLatToWorld(region: Map3DMotionV5Props["region"], lon: number, lat: number): [number, number] {
  let u = 0.5;
  let v = 0.5;
  if (region === "north_america") {
    u = (lon - -131.0) / (-56.0 - -131.0);
    v = (57.0 - lat) / (57.0 - 26.5);
  } else if (region === "trans_pacific") {
    const lonE = lon < 0 ? lon + 360.0 : lon;
    u = (lonE - 106.0) / (308.0 - 106.0);
    v = (64.0 - lat) / (64.0 - 16.0);
  } else {
    u = (lon - 118.0) / (133.5 - 118.0);
    v = (42.2 - lat) / (42.2 - 33.0);
  }
  const x = (u - 0.5) * SLAB_W;
  const z = (v - 0.5) * SLAB_D;
  return [x, z];
}

function haversineKm(a: GeoStop3D, b: GeoStop3D): number {
  const R = 6371;
  const dLat = THREE.MathUtils.degToRad(b.lat - a.lat);
  const dLon = THREE.MathUtils.degToRad(b.lon - a.lon);
  const lat1 = THREE.MathUtils.degToRad(a.lat);
  const lat2 = THREE.MathUtils.degToRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function projectToScreen(
  wp: THREE.Vector3,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
): { x: number; y: number; visible: boolean } {
  const v = wp.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (-v.y * 0.5 + 0.5) * height,
    visible: v.z > -1 && v.z < 1 && v.x > -1.08 && v.x < 1.08 && v.y > -1.08 && v.y < 1.08,
  };
}

interface InnerSceneProps {
  region: Map3DMotionV5Props["region"];
  stops: GeoStop3D[];
  mapTexture: THREE.Texture;
  localFrame: number;
  durationFrames: number;
}

const Map3DScene: React.FC<InnerSceneProps> = ({ region, stops, mapTexture, localFrame, durationFrames }) => {
  const { camera } = useThree();
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const routeU = easeInOutCubic(clamp01((localFrame - 4) / Math.max(18, safeDur * 0.68)));
  const pinRiseU = easeOutExpo(clamp01(localFrame / 16));

  const worldStops = useMemo(
    () =>
      stops.map((s) => {
        const [x, z] = lonLatToWorld(region, s.lon, s.lat);
        return { ...s, pos: new THREE.Vector3(x, 0.02, z) };
      }),
    [region, stops],
  );

  // Build raised 3D arc route curve connecting stops
  const arcData = useMemo(() => {
    if (worldStops.length < 2) return null;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < worldStops.length - 1; i++) {
      const a = worldStops[i].pos;
      const b = worldStops[i + 1].pos;
      const dist = a.distanceTo(b);
      const lift = Math.min(2.6, Math.max(0.75, dist * (region === "trans_pacific" ? 0.24 : 0.2)));
      const segs = 40;
      for (let k = i === 0 ? 0 : 1; k <= segs; k++) {
        const u = k / segs;
        const p = new THREE.Vector3().lerpVectors(a, b, u);
        p.y = 0.08 + Math.sin(u * Math.PI) * lift;
        pts.push(p);
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const fullTube = new THREE.TubeGeometry(curve, 96, 0.055, 10, false);
    const shadowCurvePts = pts.map((p) => new THREE.Vector3(p.x, 0.025, p.z));
    const shadowGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shadowCurvePts), 96, 0.032, 6, false);
    return { curve, fullTube, shadowGeo };
  }, [worldStops, region]);

  // Subtle paper/relief normal map so light rakes across the map surface cleanly
  const reliefNormal = useMemo(() => {
    const sz = 128;
    const h = new Float32Array(sz * sz);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        h[y * sz + x] =
          0.5 +
          0.25 * Math.sin(x * 0.22 + y * 0.14) +
          0.15 * Math.cos(x * 0.51 - y * 0.43);
      }
    }
    return heightFieldToNormalTexture(h, sz, sz, 0.32, 6, 3);
  }, []);

  // Build crisp 3D lat/lon graticule grid lines just above the map plane
  const gridGeo = useMemo(() => {
    const verts: number[] = [];
    for (let i = 0; i <= 16; i++) {
      const x = -SLAB_W / 2 + (i / 16) * SLAB_W;
      verts.push(x, 0.015, -SLAB_D / 2, x, 0.015, SLAB_D / 2);
    }
    for (let j = 0; j <= 8; j++) {
      const z = -SLAB_D / 2 + (j / 8) * SLAB_D;
      verts.push(-SLAB_W / 2, 0.015, z, SLAB_W / 2, 0.015, z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      reliefNormal.dispose();
      gridGeo.dispose();
      if (arcData) {
        arcData.fullTube.dispose();
        arcData.shadowGeo.dispose();
      }
    };
  }, [reliefNormal, gridGeo, arcData]);

  // Progressive partial tube reveal using setDrawRange (deterministic & zero re-alloc!)
  if (arcData) {
    const totalIndices = arcData.fullTube.index ? arcData.fullTube.index.count : 0;
    arcData.fullTube.setDrawRange(0, Math.floor(totalIndices * routeU));
    const sIdx = arcData.shadowGeo.index ? arcData.shadowGeo.index.count : 0;
    arcData.shadowGeo.setDrawRange(0, Math.floor(sIdx * routeU));
  }

  // Sweeping curved R3F camera gliding low behind Point A -> Arc -> settling over Point B!
  if (worldStops.length >= 2) {
    const a = worldStops[0].pos;
    const b = worldStops[worldStops.length - 1].pos;
    const mid = new THREE.Vector3().lerpVectors(a, b, 0.5);
    const camPosA = new THREE.Vector3(a.x * 0.72 - 1.2, 5.4, a.z * 0.5 + 6.4);
    const camPosMid = new THREE.Vector3(mid.x * 0.65, 6.4, mid.z * 0.45 + 7.6);
    const camPosB = new THREE.Vector3(b.x * 0.68 + 0.8, 4.9, b.z * 0.5 + 5.8);
    const camPath = new THREE.CatmullRomCurve3([camPosA, camPosMid, camPosB]);
    const lookPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(a.x * 0.65, 0.1, a.z * 0.65),
      new THREE.Vector3(mid.x * 0.55, 0.3, mid.z * 0.55),
      new THREE.Vector3(b.x * 0.65, 0.1, b.z * 0.65),
    ]);
    const camU = easeInOutCubic(t);
    camera.position.copy(camPath.getPoint(camU));
    camera.lookAt(lookPath.getPoint(camU));
  } else {
    camera.position.set(lerp(-1.2, 1.2, t), lerp(6.2, 5.6, t), 8.2);
    camera.lookAt(0, 0, -0.2);
  }
  camera.updateMatrixWorld();

  const headPos = arcData ? arcData.curve.getPoint(Math.max(0.001, Math.min(1, routeU))) : null;

  const pulsePhase = (localFrame % 30) / 30;
  const pulseScale = 1 + pulsePhase * 2.4;
  const pulseOp = (1 - pulsePhase) * 0.7;

  return (
    <group>
      <color attach="background" args={["#0f1620"]} />
      <fog attach="fog" args={["#0f1620", 16, 40]} />
      <hemisphereLight args={["#c8dcf0", "#1e2a38", 1.85]} />
      <directionalLight position={[-6, 12, 8]} color="#ffeed0" intensity={1.75} />
      <directionalLight position={[8, 6, -6]} color="#9ec4e8" intensity={0.95} />

      {/* Thick beveled dark obsidian table plinth beneath map (strictly below y=0 -> ZERO z-fighting!) */}
      <mesh position={[0, -0.42, 0]}>
        <boxGeometry args={[SLAB_W + 0.55, 0.56, SLAB_D + 0.55]} />
        <meshStandardMaterial color="#18202c" roughness={0.55} metalness={0.62} />
      </mesh>
      {/* Brushed brass perimeter trim frame (top sits strictly at y=-0.055, well below map plane y=+0.02!) */}
      <mesh position={[0, -0.095, 0]}>
        <boxGeometry args={[SLAB_W + 0.24, 0.08, SLAB_D + 0.24]} />
        <meshStandardMaterial color="#b08844" roughness={0.34} metalness={0.86} />
      </mesh>

      {/* Main Natural Earth 50m Textured Map Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[SLAB_W, SLAB_D, 1, 1]} />
        <meshStandardMaterial
          map={mapTexture}
          normalMap={reliefNormal}
          normalScale={new THREE.Vector2(0.22, 0.22)}
          roughness={0.68}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle glowing 3D lat/lon wireframe grid */}
      <lineSegments geometry={gridGeo} position={[0, 0.022, 0]}>
        <lineBasicMaterial color="#9eb8d0" transparent opacity={0.18} />
      </lineSegments>

      {/* Ground shadow track underneath the floating 3D arc */}
      {arcData && (
        <mesh geometry={arcData.shadowGeo} position={[0, 0.018, 0]}>
          <meshBasicMaterial color="#18202a" transparent opacity={0.38} />
        </mesh>
      )}

      {/* Glowing elevated 3D crimson route ribbon! */}
      {arcData && (
        <mesh geometry={arcData.fullTube}>
          <meshStandardMaterial
            color="#d93832"
            emissive="#ff4c3d"
            emissiveIntensity={0.62}
            roughness={0.3}
            metalness={0.25}
          />
        </mesh>
      )}

      {/* Moving glowing ship/beacon orb flying along the 3D route */}
      {headPos && (
        <group position={headPos}>
          <mesh>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshBasicMaterial color="#ffe8ad" />
          </mesh>
          <pointLight color="#ffbe68" intensity={6.5} distance={4.5} decay={1.6} />
        </group>
      )}

      {/* 3D Rising Pin Monoliths + Expanding Radar Sonar Rings */}
      {worldStops.map((s, idx) => {
        const isLast = idx === worldStops.length - 1 || s.active;
        const h = (isLast ? 0.92 : 0.62) * pinRiseU;
        const col = isLast ? "#d93832" : "#e2b25c";
        return (
          <group key={s.id} position={[s.pos.x, 0.036, s.pos.z]}>
            <mesh position={[0, h / 2, 0]}>
              <cylinderGeometry args={[0.045, 0.065, Math.max(0.05, h), 14]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} roughness={0.3} metalness={0.75} />
            </mesh>
            <mesh position={[0, h, 0]}>
              <sphereGeometry args={[isLast ? 0.14 : 0.1, 16, 12]} />
              <meshBasicMaterial color={isLast ? "#ff8278" : "#ffe09a"} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <ringGeometry args={[0.2, 0.28, 36]} />
              <meshBasicMaterial color={col} transparent opacity={0.85} />
            </mesh>
            {isLast && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} scale={[pulseScale, pulseScale, 1]}>
                <ringGeometry args={[0.22, 0.27, 36]} />
                <meshBasicMaterial color={col} transparent opacity={pulseOp} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Wrapper pairing the Three.js 3D relief map canvas with crisp 2D projected HUD labels!
 */
export const Map3DMotionV5: React.FC<Map3DMotionV5Props> = ({
  region,
  stops,
  mapTexture,
  localFrame,
  durationFrames,
  title,
  footnote = "Natural Earth 50m · 3D terrain reconstruction",
}) => {
  const { width, height } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const routeU = easeInOutCubic(clamp01((localFrame - 4) / Math.max(18, safeDur * 0.68)));

  // Mirror camera math to project floating 3D city tags cleanly onto viewport!
  const labels = useMemo(() => {
    const cam = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    const wStops = stops.map((s) => {
      const [x, z] = lonLatToWorld(region, s.lon, s.lat);
      return { ...s, pos: new THREE.Vector3(x, 0.02, z) };
    });
    if (wStops.length >= 2) {
      const a = wStops[0].pos;
      const b = wStops[wStops.length - 1].pos;
      const mid = new THREE.Vector3().lerpVectors(a, b, 0.5);
      const camPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x * 0.72 - 1.2, 5.4, a.z * 0.5 + 6.4),
        new THREE.Vector3(mid.x * 0.65, 6.4, mid.z * 0.45 + 7.6),
        new THREE.Vector3(b.x * 0.68 + 0.8, 4.9, b.z * 0.5 + 5.8),
      ]);
      const lookPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a.x * 0.65, 0.1, a.z * 0.65),
        new THREE.Vector3(mid.x * 0.55, 0.3, mid.z * 0.55),
        new THREE.Vector3(b.x * 0.65, 0.1, b.z * 0.65),
      ]);
      const u = easeInOutCubic(t);
      cam.position.copy(camPath.getPoint(u));
      cam.lookAt(lookPath.getPoint(u));
    } else {
      cam.position.set(lerp(-1.2, 1.2, t), lerp(6.2, 5.6, t), 8.2);
      cam.lookAt(0, 0, -0.2);
    }
    cam.updateMatrixWorld();
    return wStops.map((s, idx) => {
      const isLast = idx === wStops.length - 1 || s.active;
      const tip = new THREE.Vector3(s.pos.x, isLast ? 1.08 : 0.78, s.pos.z);
      return { ...s, scr: projectToScreen(tip, cam, width, height) };
    });
  }, [region, stops, t, width, height]);

  const totalKm = useMemo(() => {
    if (stops.length < 2) return 0;
    let d = 0;
    for (let i = 0; i < stops.length - 1; i++) d += haversineKm(stops[i], stops[i + 1]);
    return Math.round(d);
  }, [stops]);
  const liveKm = Math.round(totalKm * routeU);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f1620", overflow: "hidden" }}>
      <ThreeCanvas
        key={`map3d_${region}`}
        width={width}
        height={height}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: 36, near: 0.1, far: 120 }}
      >
        <Map3DScene
          region={region}
          stops={stops}
          mapTexture={mapTexture}
          localFrame={localFrame}
          durationFrames={durationFrames}
        />
      </ThreeCanvas>

      {/* Crisp 3D-tracked floating city callout labels */}
      {labels.map((lb) => {
        if (!lb.scr.visible) return null;
        const cx = Math.max(140, Math.min(width - 140, lb.scr.x));
        const cy = Math.max(115, Math.min(height - 95, lb.scr.y));
        const col = lb.active ? "#ff685c" : "#f0cf8e";
        return (
          <div
            key={lb.id}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              transform: "translate(-50%, -148%)",
              padding: "6px 14px",
              backgroundColor: "rgba(15, 22, 32, 0.88)",
              borderLeft: `3px solid ${col}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
              pointerEvents: "none",
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: "0.08em", color: "#f4f1ea" }}>
              {lb.label}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: col, letterSpacing: "0.08em" }}>
              {Math.abs(lb.lat).toFixed(2)}°{lb.lat >= 0 ? "N" : "S"} · {Math.abs(lb.lon).toFixed(2)}°{lb.lon >= 0 ? "E" : "W"}
            </div>
          </div>
        );
      })}

      {/* Editorial 3D map header HUD */}
      {title && (
        <div
          style={{
            position: "absolute",
            top: 38,
            left: 52,
            padding: "10px 20px",
            backgroundColor: "rgba(15, 22, 32, 0.86)",
            borderLeft: `4px solid ${STEEL_LAMP.surgicalCrimson}`,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, letterSpacing: "0.04em", color: "#f4f1ea" }}>
            {title}
          </div>
        </div>
      )}

      {/* Animated route telemetry counter (bottom-right) */}
      {totalKm > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 46,
            right: 48,
            padding: "8px 18px",
            backgroundColor: "rgba(15, 22, 32, 0.84)",
            borderTop: `2px solid ${STEEL_LAMP.brassLamp}`,
            textAlign: "right",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: STEEL_LAMP.brassSoft }}>
            DISTANCE TRACKED
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: "#f4f1ea" }}>
            {liveKm.toLocaleString()} KM
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 22,
          left: 48,
          padding: "3px 8px",
          backgroundColor: "rgba(15, 22, 32, 0.72)",
          fontFamily: FONT_MONO,
          fontSize: 14,
          color: "rgba(220,228,236,0.85)",
          letterSpacing: "0.06em",
        }}
      >
        {footnote}
      </div>
    </AbsoluteFill>
  );
};
