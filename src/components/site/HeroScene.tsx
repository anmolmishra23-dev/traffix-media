"use client";

import dynamic from "next/dynamic";

// The 3D scene (three.js) is loaded after the page is interactive, so it never slows the first paint.
export const HeroScene = dynamic(() => import("./HeroScene3D").then((m) => m.HeroScene3D), { ssr: false });
