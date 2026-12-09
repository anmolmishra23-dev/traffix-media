"use client";

// Floating 3D "creative kit" behind the home hero: megaphone, heart, film reel, clapperboard,
// play button, chat bubble and a few of the brand's own posts, drifting in the brand colours.
// It leans toward the cursor, can be dragged to spin, and fades as you scroll.
// Loaded only on the client and paused whenever the hero is off screen.

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mediaUrl } from "@/lib/utils";

const MAROON = 0x7a1f2b;
const MAROON_DEEP = 0x3a0c12;
const CREAM = 0xf3e7d6;
const GOLD = 0xf2b632;
const INK = 0x1e1718;

// Each object is anchored to a point on screen (x, y from -1 to 1), so the layout holds at any width.
type Floater = { obj: THREE.Object3D; at: [number, number]; z: number; base: THREE.Vector3; spin: THREE.Vector3; phase: number; amp: number };

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}

const extrude = (shape: THREE.Shape, depth: number, bevel = 0.06) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 24 }).center();

function makeHeart(mat: THREE.Material) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-0.2, -0.65, -1.05, -0.2, -1.05, 0.35);
  s.bezierCurveTo(-1.05, 0.85, -0.55, 1.05, -0.25, 0.95);
  s.bezierCurveTo(-0.1, 0.9, 0, 0.75, 0, 0.62);
  s.bezierCurveTo(0, 0.75, 0.1, 0.9, 0.25, 0.95);
  s.bezierCurveTo(0.55, 1.05, 1.05, 0.85, 1.05, 0.35);
  s.bezierCurveTo(1.05, -0.2, 0.2, -0.65, 0, -0.9);
  return new THREE.Mesh(extrude(s, 0.35, 0.18), mat);
}

function makeMegaphone(body: THREE.Material, rim: THREE.Material) {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.28, 1.5, 40, 1, true), body);
  cone.rotation.z = Math.PI / 2;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.35, 32), rim);
  back.rotation.z = Math.PI / 2;
  back.position.x = 0.9;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.09, 16, 48), rim);
  lip.rotation.y = Math.PI / 2;
  lip.position.x = -0.75;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.22), rim);
  handle.position.set(0.35, -0.55, 0);
  g.add(cone, back, lip, handle);
  return g;
}

function makeReel(disc: THREE.Material, hub: THREE.Material) {
  const s = new THREE.Shape();
  s.absarc(0, 0, 1, 0, Math.PI * 2, false);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.24, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(extrude(s, 0.18, 0.05), disc));
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 24), hub);
  c.rotation.x = Math.PI / 2;
  g.add(c);
  return g;
}

function makeClapper(dark: THREE.Material, light: THREE.Material) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.14), dark);
  g.add(board);
  for (let i = 0; i < 3; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(i === 2 ? 0.7 : 1.1, 0.07, 0.03), light);
    line.position.set(i === 2 ? -0.2 : 0, 0.15 - i * 0.24, 0.085);
    g.add(line);
  }
  const top = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 0.14), dark);
  top.add(bar);
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.15), light);
    stripe.position.x = -0.55 + i * 0.37;
    stripe.rotation.z = -0.5;
    top.add(stripe);
  }
  top.position.set(-0.05, 0.72, 0);
  top.rotation.z = 0.22;
  g.add(top);
  return g;
}

function makeBubble(body: THREE.Material, dots: THREE.Material) {
  const s = roundedRect(1.7, 1.05, 0.36);
  const tail = new THREE.Shape();
  tail.moveTo(-0.45, -0.45);
  tail.lineTo(-0.7, -0.85);
  tail.lineTo(-0.1, -0.5);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(extrude(s, 0.22, 0.08), body));
  const t = new THREE.Mesh(new THREE.ExtrudeGeometry(tail, { depth: 0.22, bevelEnabled: false }), body);
  t.position.z = -0.11;
  g.add(t);
  for (let i = -1; i <= 1; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), dots);
    d.position.set(i * 0.38, 0.02, 0.2);
    g.add(d);
  }
  return g;
}

function makePlay(body: THREE.Material, icon: THREE.Material) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(extrude(roundedRect(1.4, 1.0, 0.32), 0.2, 0.07), body));
  const tri = new THREE.Shape();
  tri.moveTo(-0.17, -0.24);
  tri.lineTo(0.25, 0);
  tri.lineTo(-0.17, 0.24);
  tri.closePath();
  const t = new THREE.Mesh(extrude(tri, 0.08, 0.04), icon);
  t.position.z = 0.17;
  g.add(t);
  return g;
}

export function HeroScene3D({ posts = [] }: { posts?: string[] }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: the hero still has its colour and light
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 16);

    scene.add(new THREE.HemisphereLight(0xfff1e0, MAROON_DEEP, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-4, 6, 8);
    scene.add(key);
    const warm = new THREE.PointLight(0xff9a6b, 30, 30);
    warm.position.set(5, -3, 5);
    scene.add(warm);

    const mats = {
      cream: new THREE.MeshPhysicalMaterial({ color: CREAM, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      maroon: new THREE.MeshPhysicalMaterial({ color: MAROON, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }),
      gold: new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 0.55, roughness: 0.25, clearcoat: 1 }),
      ink: new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.45, clearcoat: 0.4 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xe9e2da, metalness: 0.9, roughness: 0.18 }),
    };

    const world = new THREE.Group();
    scene.add(world);
    const floaters: Floater[] = [];
    const add = (obj: THREE.Object3D, at: [number, number], z: number, scale = 1, rot: [number, number, number] = [0, 0, 0], amp = 0.22) => {
      obj.scale.setScalar(scale);
      obj.rotation.set(...rot);
      world.add(obj);
      floaters.push({
        obj,
        at,
        z,
        base: new THREE.Vector3(),
        spin: new THREE.Vector3((Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.15),
        phase: Math.random() * Math.PI * 2,
        amp,
      });
    };

    // Desktop: around the hero's camera box (right half), peeking over its edges.
    // Phones: along the edges, behind the text (the wrapper fades them).
    const L = small
      ? {
          mega: [0.62, 0.86], heart: [0.82, 0.32], reel: [-0.92, -0.18], clap: [0.9, -0.48], bubble: [-0.78, 0.7], play: [0.7, -0.86], post: [-0.86, -0.72],
        }
      : {
          mega: [0.16, 0.74], heart: [0.9, 0.86], reel: [0.96, -0.28], clap: [0.12, -0.3], bubble: [0.74, -0.9], play: [0.5, 0.93], post: [0.1, 0.22],
        };
    const k = small ? 0.62 : 0.82;
    add(makeMegaphone(mats.cream, mats.maroon), L.mega as [number, number], 1, 0.95 * k, [0.2, -0.5, 0.35]);
    add(makeHeart(mats.gold), L.heart as [number, number], 0, 0.8 * k, [0.2, -0.3, -0.15]);
    add(makeReel(mats.chrome, mats.gold), L.reel as [number, number], 0.5, 1.0 * k, [0.3, -0.6, 0]);
    add(makeClapper(mats.ink, mats.cream), L.clap as [number, number], 1, 0.85 * k, [0.15, 0.35, -0.2]);
    add(makeBubble(mats.cream, mats.maroon), L.bubble as [number, number], 0.5, 0.85 * k, [0, -0.25, 0.08]);
    add(makePlay(mats.maroon, mats.cream), L.play as [number, number], -0.5, 0.7 * k, [0.1, -0.5, 0.1]);

    // one of the brand's own posts, as a floating card
    const loader = new THREE.TextureLoader();
    posts.slice(0, 1).forEach((src) => {
      const tex = loader.load(mediaUrl(src));
      tex.colorSpace = THREE.SRGBColorSpace;
      const card = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.56), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }));
      add(card, L.post as [number, number], -1.5, small ? 0.75 : 1, [0, 0.35, -0.08], 0.3);
    });

    // confetti: small glossy spheres and gems scattered on the same side
    for (let i = 0; i < (small ? 6 : 12); i++) {
      const gem = i % 3 === 0;
      const m = new THREE.Mesh(gem ? new THREE.IcosahedronGeometry(0.14, 0) : new THREE.SphereGeometry(0.13 + Math.random() * 0.1, 24, 24), gem ? mats.chrome : i % 2 ? mats.gold : mats.maroon);
      const at: [number, number] = small ? [Math.random() * 2 - 1, Math.random() * 2 - 1] : [0.05 + Math.random() * 0.95, Math.random() * 2 - 1];
      add(m, at, Math.random() * 2 - 1, 1, [0, 0, 0], 0.45);
    }

    // --- interaction: lean toward the cursor, drag to spin with inertia
    const target = { x: 0, y: 0 };
    let dragging = false;
    let lastX = 0;
    let spinVel = 0;
    let spin = 0;
    const section = el.closest("section") ?? el;
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (dragging) {
        spinVel = (e.clientX - lastX) * 0.004;
        lastX = e.clientX;
      }
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,input,textarea")) return;
      dragging = true;
      lastX = e.clientX;
    };
    const onUp = () => (dragging = false);
    section.addEventListener("pointermove", onMove as EventListener);
    section.addEventListener("pointerdown", onDown as EventListener);
    window.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // map each anchor to world units at its depth
      for (const f of floaters) {
        const hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - f.z);
        f.base.set(f.at[0] * hh * camera.aspect, f.at[1] * hh, f.z);
        f.obj.position.copy(f.base);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime();
      // dragging spins every object in place; the cursor tilts the whole set a little (parallax)
      spin = spinVel;
      spinVel *= dragging ? 0.85 : 0.94;
      world.rotation.y += (target.x * 0.12 - world.rotation.y) * 0.05;
      world.rotation.x += (target.y * 0.08 - world.rotation.x) * 0.05;
      for (const f of floaters) {
        f.obj.rotation.y += spin;
        if (!reduced) {
          f.obj.position.y = f.base.y + Math.sin(t * 0.8 + f.phase) * f.amp;
          f.obj.position.x = f.base.x + Math.cos(t * 0.5 + f.phase) * f.amp * 0.4;
          f.obj.rotation.x += f.spin.x * 0.01;
          f.obj.rotation.y += f.spin.y * 0.01;
          f.obj.rotation.z += f.spin.z * 0.01;
        }
      }
      // drift up and fade as the hero scrolls away
      const r = el.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1);
      world.position.y = p * 3;
      renderer.domElement.style.opacity = String(1 - p * 0.9);
      renderer.render(scene, camera);
    };
    if (reduced) renderer.render(scene, camera);
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove as EventListener);
      section.removeEventListener("pointerdown", onDown as EventListener);
      window.removeEventListener("pointerup", onUp);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material & { map?: THREE.Texture };
          m.map?.dispose();
        }
      });
      Object.values(mats).forEach((m) => m.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [posts]);

  return <div ref={host} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
