"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* ==========================================================================
   Local Design Tokens & Fluid Palettes (Portable, Self-Contained)
   ========================================================================== */

export type FloatingLiquidDockFluidColor =
  | "lime"
  | "cyan"
  | "amber"
  | "violet"
  | "rose";

export interface FloatingLiquidDockItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  activeIcon?: React.ReactNode;
  badge?: boolean | number;
  disabled?: boolean;
}

export interface FloatingLiquidDockAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface FluidPalette {
  deep: [number, number, number];
  mid: [number, number, number];
  light: [number, number, number];
  milk: [number, number, number];
  auraA: [number, number, number];
  auraB: [number, number, number];
  causticCss: string;
  ringCss: string;
  shadowExp: string;
  ink: string;
  tintCss: string;
  fallbackCss: string;
  whiteRimTint: string;
  whiteDropRgb: string;
  badgeBg: string;
  badgeInk: string;
}

const FLUID_PALETTES: Record<FloatingLiquidDockFluidColor, FluidPalette> = {
  lime: {
    deep: [0.465, 0.945, 0.145],
    mid: [0.675, 0.985, 0.335],
    light: [0.84, 0.996, 0.595],
    milk: [0.955, 1.0, 0.925],
    auraA: [0.54, 0.97, 0.24],
    auraB: [0.74, 1.0, 0.52],
    causticCss:
      "radial-gradient(ellipse 70% 72% at 50% 50%, rgba(130, 246, 46, 0.64) 0%, rgba(164, 252, 82, 0.32) 44%, rgba(204, 255, 146, 0) 78%)",
    ringCss: "rgba(136, 248, 56, 0.52)",
    shadowExp:
      "0 24px 52px -12px rgba(132, 246, 50, 0.38), 0 10px 24px -8px rgba(150, 252, 70, 0.24), 0 6px 16px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
    ink: "#0a0f05",
    tintCss:
      "radial-gradient(ellipse 82% 85% at 50% 50%, rgba(136, 248, 52, 0.72) 0%, rgba(178, 255, 112, 0.34) 56%, rgba(218, 255, 165, 0) 100%)",
    fallbackCss:
      "linear-gradient(105deg, #d6fe96 0%, #b0fc54 48%, #8af930 78%, #cbfc90 100%)",
    whiteRimTint: "rgba(170, 242, 102, 0.36)",
    whiteDropRgb: "52, 118, 8",
    badgeBg: "#7ef022",
    badgeInk: "#0b1204",
  },
  cyan: {
    deep: [0.12, 0.84, 0.96],
    mid: [0.42, 0.94, 0.98],
    light: [0.72, 0.98, 1.0],
    milk: [0.92, 0.995, 1.0],
    auraA: [0.18, 0.86, 0.98],
    auraB: [0.58, 0.96, 1.0],
    causticCss:
      "radial-gradient(ellipse 70% 72% at 50% 50%, rgba(42, 214, 248, 0.6) 0%, rgba(108, 238, 252, 0.3) 44%, rgba(190, 250, 255, 0) 78%)",
    ringCss: "rgba(56, 218, 250, 0.52)",
    shadowExp:
      "0 24px 52px -12px rgba(42, 210, 248, 0.36), 0 10px 24px -8px rgba(84, 230, 252, 0.24), 0 6px 16px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
    ink: "#041418",
    tintCss:
      "radial-gradient(ellipse 82% 85% at 50% 50%, rgba(42, 214, 248, 0.68) 0%, rgba(118, 240, 252, 0.32) 56%, rgba(200, 252, 255, 0) 100%)",
    fallbackCss:
      "linear-gradient(105deg, #c2faff 0%, #6ceefc 48%, #20d6f5 78%, #b0f7ff 100%)",
    whiteRimTint: "rgba(88, 226, 250, 0.36)",
    whiteDropRgb: "10, 96, 120",
    badgeBg: "#22d3ee",
    badgeInk: "#041418",
  },
  amber: {
    deep: [0.99, 0.68, 0.12],
    mid: [1.0, 0.81, 0.34],
    light: [1.0, 0.91, 0.62],
    milk: [1.0, 0.98, 0.9],
    auraA: [1.0, 0.72, 0.18],
    auraB: [1.0, 0.88, 0.52],
    causticCss:
      "radial-gradient(ellipse 70% 72% at 50% 50%, rgba(252, 178, 38, 0.6) 0%, rgba(255, 212, 92, 0.3) 44%, rgba(255, 236, 168, 0) 78%)",
    ringCss: "rgba(252, 182, 42, 0.52)",
    shadowExp:
      "0 24px 52px -12px rgba(252, 178, 38, 0.36), 0 10px 24px -8px rgba(255, 206, 82, 0.24), 0 6px 16px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
    ink: "#1a1002",
    tintCss:
      "radial-gradient(ellipse 82% 85% at 50% 50%, rgba(252, 178, 38, 0.68) 0%, rgba(255, 214, 102, 0.32) 56%, rgba(255, 238, 178, 0) 100%)",
    fallbackCss:
      "linear-gradient(105deg, #ffe8a3 0%, #ffcf56 48%, #fcb222 78%, #ffe18f 100%)",
    whiteRimTint: "rgba(252, 198, 72, 0.36)",
    whiteDropRgb: "126, 82, 6",
    badgeBg: "#fbbf24",
    badgeInk: "#1a1002",
  },
  violet: {
    deep: [0.64, 0.44, 0.99],
    mid: [0.78, 0.64, 1.0],
    light: [0.89, 0.82, 1.0],
    milk: [0.96, 0.94, 1.0],
    auraA: [0.68, 0.48, 0.99],
    auraB: [0.84, 0.72, 1.0],
    causticCss:
      "radial-gradient(ellipse 70% 72% at 50% 50%, rgba(164, 112, 252, 0.58) 0%, rgba(202, 168, 255, 0.28) 44%, rgba(232, 218, 255, 0) 78%)",
    ringCss: "rgba(168, 118, 252, 0.52)",
    shadowExp:
      "0 24px 52px -12px rgba(164, 112, 252, 0.38), 0 10px 24px -8px rgba(196, 158, 255, 0.24), 0 6px 16px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
    ink: "#110620",
    tintCss:
      "radial-gradient(ellipse 82% 85% at 50% 50%, rgba(164, 112, 252, 0.66) 0%, rgba(204, 172, 255, 0.32) 56%, rgba(235, 222, 255, 0) 100%)",
    fallbackCss:
      "linear-gradient(105deg, #e5d6ff 0%, #c6a3ff 48%, #a470fc 78%, #dac8ff 100%)",
    whiteRimTint: "rgba(186, 142, 252, 0.38)",
    whiteDropRgb: "72, 34, 128",
    badgeBg: "#a78bfa",
    badgeInk: "#110620",
  },
  rose: {
    deep: [0.98, 0.38, 0.58],
    mid: [1.0, 0.62, 0.76],
    light: [1.0, 0.81, 0.88],
    milk: [1.0, 0.94, 0.96],
    auraA: [0.99, 0.44, 0.64],
    auraB: [1.0, 0.72, 0.84],
    causticCss:
      "radial-gradient(ellipse 70% 72% at 50% 50%, rgba(250, 98, 148, 0.58) 0%, rgba(255, 162, 196, 0.28) 44%, rgba(255, 218, 232, 0) 78%)",
    ringCss: "rgba(250, 108, 156, 0.52)",
    shadowExp:
      "0 24px 52px -12px rgba(250, 98, 148, 0.36), 0 10px 24px -8px rgba(255, 154, 190, 0.24), 0 6px 16px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)",
    ink: "#1f040d",
    tintCss:
      "radial-gradient(ellipse 82% 85% at 50% 50%, rgba(250, 98, 148, 0.66) 0%, rgba(255, 168, 200, 0.32) 56%, rgba(255, 222, 234, 0) 100%)",
    fallbackCss:
      "linear-gradient(105deg, #ffd2e2 0%, #ff9cc0 48%, #fa6294 78%, #ffc6da 100%)",
    whiteRimTint: "rgba(252, 128, 172, 0.36)",
    whiteDropRgb: "126, 22, 58",
    badgeBg: "#fb7185",
    badgeInk: "#1f040d",
  },
};

const COMPONENT_THEME = {
  "--spring-bounce":
    "linear(0, 0.012, 0.048 2.4%, 0.185, 0.36 7.4%, 0.78 14.5%, 0.96 19.2%, 1.035, 1.078 26.8%, 1.084, 1.076 32.5%, 1.032 42.1%, 1.004 51.5%, 0.992 61.2%, 0.997 74.5%, 1.001 86%, 1)",
  "--spring-rot":
    "linear(0, 0.008, 0.036 2%, 0.145, 0.31 6.5%, 0.72 13.5%, 0.94 18.4%, 1.038, 1.094 26.2%, 1.102, 1.088 32.8%, 1.036 42.6%, 1.002 52%, 0.988 61.5%, 0.996 74.5%, 1.002 86%, 1)",
  "--ease-out": "cubic-bezier(0.22, 1, 0.36, 1)",
} as React.CSSProperties;

const SIZE_TOKENS: Record<"sm" | "md" | "lg", React.CSSProperties> = {
  sm: {
    "--dock-w": "324px",
    "--dock-h": "56px",
    "--dock-border": "2px",
    "--dock-pad-x": "5px",
    "--pill-h": "42px",
    "--fab-w": "66px",
    "--fab-col": "72px",
    "--dock-gap": "2px",
    "--icon-size": "19px",
    "--fab-icon-size": "15px",
  } as React.CSSProperties,
  md: {
    "--dock-w": "376px",
    "--dock-h": "64px",
    "--dock-border": "2.5px",
    "--dock-pad-x": "6.5px",
    "--pill-h": "46px",
    "--fab-w": "76px",
    "--fab-col": "84px",
    "--dock-gap": "2px",
    "--icon-size": "21px",
    "--fab-icon-size": "17px",
  } as React.CSSProperties,
  lg: {
    "--dock-w": "440px",
    "--dock-h": "72px",
    "--dock-border": "3px",
    "--dock-pad-x": "7px",
    "--pill-h": "52px",
    "--fab-w": "90px",
    "--fab-col": "98px",
    "--dock-gap": "3px",
    "--icon-size": "24px",
    "--fab-icon-size": "19px",
  } as React.CSSProperties,
};

const dockVariants = cva(
  "relative z-10 flex w-full items-center rounded-full border-solid bg-muted dark:bg-card border-background dark:border-border [--dock-well:var(--background)] dark:[--dock-well:var(--muted)] will-change-transform [transform-style:preserve-3d] transition-shadow duration-500",
  {
    variants: {
      size: {
        sm: "",
        md: "",
        lg: "",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

/* ==========================================================================
   Default Crisp Two-Tone Navigation & Quick-Action Icons
   ========================================================================== */

const DEFAULT_ITEMS: FloatingLiquidDockItem[] = [
  { id: "home", label: "Home" },
  { id: "chat", label: "Chat" },
  { id: "activity", label: "Activity", badge: true },
  { id: "account", label: "Account" },
];

const DEFAULT_ACTIONS: FloatingLiquidDockAction[] = [
  { id: "action", label: "Quick Action" },
  { id: "message", label: "New Message" },
  { id: "instrument", label: "Instrument" },
  { id: "invite", label: "Invite" },
];

function DefaultNavIcon({
  id,
  active,
}: {
  id: string;
  active: boolean;
}) {
  const primaryFill = active
    ? "var(--foreground)"
    : "color-mix(in oklch, var(--muted-foreground) 54%, var(--muted))";
  const secondaryFill = active
    ? id === "activity"
      ? "var(--foreground)"
      : "var(--dock-well)"
    : "var(--muted-foreground)";

  const iconStyle: React.CSSProperties = {
    width: "var(--icon-size)",
    height: "var(--icon-size)",
    display: "block",
    overflow: "visible",
  };

  if (id === "home") {
    return (
      <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
        <path
          style={{ fill: primaryFill, transition: "fill 0.2s ease" }}
          d="M13.6 3.9a3.8 3.8 0 0 1 4.8 0l9.3 7.6c1.1.9 1.8 2.2 1.8 3.7v10.6c0 2.4-1.9 4.3-4.3 4.3H6.8c-2.4 0-4.3-1.9-4.3-4.3V15.2c0-1.5.7-2.8 1.8-3.7l9.3-7.6z"
        />
        <rect
          data-anim="home-door"
          style={{
            fill: secondaryFill,
            transformOrigin: "16px 24.8px",
            transition: "fill 0.2s ease",
          }}
          x="14.2"
          y="16.2"
          width="3.6"
          height="8.6"
          rx="1.8"
        />
      </svg>
    );
  }

  if (id === "chat") {
    return (
      <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
        <path
          style={{ fill: primaryFill, transition: "fill 0.2s ease" }}
          d="M16 3.2c-7.2 0-13 5.5-13 12.2 0 4.3 2.3 8 5.9 10.2 1.8 1.1 3.9 2 6.5 2.7.9.2 1.5-.5 1.3-1.3l-.3-1.1c7-.3 12.6-5.7 12.6-12.5 0-6.7-5.8-12.2-13-12.2z"
        />
        <rect
          data-anim="chat-l1"
          style={{
            fill: secondaryFill,
            transformOrigin: "10.4px 13px",
            transition: "fill 0.2s ease",
          }}
          x="10.4"
          y="12.2"
          width="11.2"
          height="2.4"
          rx="1.2"
        />
        <rect
          data-anim="chat-l2"
          style={{
            fill: secondaryFill,
            transformOrigin: "10.4px 13px",
            transition: "fill 0.2s ease",
          }}
          x="10.4"
          y="17.1"
          width="7.8"
          height="2.4"
          rx="1.2"
        />
      </svg>
    );
  }

  if (id === "activity") {
    return (
      <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
        <path
          data-anim="bell-clapper"
          style={{
            fill: secondaryFill,
            transformOrigin: "16px 23px",
            transition: "fill 0.2s ease",
          }}
          d="M12.2 24.4h7.6a3.8 3.8 0 0 1-7.6 0z"
        />
        <path
          data-anim="bell-body"
          style={{
            fill: primaryFill,
            transformOrigin: "16px 3.2px",
            transition: "fill 0.2s ease",
          }}
          d="M16 3.2c-5.4 0-9.6 4.1-9.6 9.6v4.6c0 1.4-.6 2.8-1.5 3.8-.7.8-.2 2.1.9 2.2 3.3.4 6.7.6 10.2.6s6.9-.2 10.2-.6c1.1-.1 1.6-1.4.9-2.2-.9-1-1.5-2.4-1.5-3.8v-4.6c0-5.5-4.2-9.6-9.6-9.6z"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
      <g
        data-anim="account-head"
        style={{ transformOrigin: "16px 10.2px" }}
      >
        <circle
          style={{
            fill: active ? "var(--foreground)" : "var(--muted-foreground)",
            transition: "fill 0.2s ease",
          }}
          cx="16"
          cy="10.2"
          r="6.2"
        />
      </g>
      <path
        style={{ fill: primaryFill, transition: "fill 0.2s ease" }}
        d="M3.2 26.2c0-4.4 5.2-7.3 12.8-7.3s12.8 2.9 12.8 7.3c0 1.8-1.5 3.1-3.4 3.1H6.6c-1.9 0-3.4-1.3-3.4-3.1z"
      />
    </svg>
  );
}

function DefaultActionIcon({
  id,
  uid,
  ink,
}: {
  id: string;
  uid: string;
  ink: string;
}) {
  const iconStyle: React.CSSProperties = {
    width: "var(--icon-size)",
    height: "var(--icon-size)",
    display: "block",
    overflow: "visible",
  };

  if (id === "action") {
    return (
      <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
        <path
          style={{
            fill: ink,
            stroke: ink,
            strokeWidth: 2.8,
            strokeLinecap: "round",
            strokeLinejoin: "round",
          }}
          d="M18.8 4.8L7.2 17.4h7.4l-1.4 9.8l11.6-12.6h-7.4l1.4-9.8z"
        />
      </svg>
    );
  }

  if (id === "message") {
    const maskId = `dock-msg-mask-${uid}`;
    return (
      <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="32"
            height="32"
          >
            <rect width="32" height="32" fill="#ffffff" />
            <rect x="11" y="13.5" width="10" height="3" rx="1.5" fill="#000000" />
            <rect x="14.5" y="10" width="3" height="10" rx="1.5" fill="#000000" />
          </mask>
        </defs>
        <path
          style={{ fill: ink }}
          mask={`url(#${maskId})`}
          d="M16 3.5C8.5 3.5 3 8.6 3 15.1c0 3.1 1.4 6 3.8 8.1c-.1 1.3-.5 2.7-1.1 3.9c-.4.8.4 1.7 1.2 1.4c1.8-.6 3.6-1.4 5.1-2.3c1.3.3 2.6.5 4 .5c7.5 0 13-5.1 13-11.6S23.5 3.5 16 3.5z"
        />
      </svg>
    );
  }

  if (id === "instrument") {
    const maskId = `dock-inst-mask-${uid}`;
    return (
      <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="32"
            height="32"
          >
            <rect width="32" height="32" fill="#ffffff" />
            <path
              d="M7.6 16.2h3.1l2.8-6.2l4.3 12l3.1-5.8h3.5"
              fill="none"
              stroke="#000000"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
        <rect
          style={{ fill: ink }}
          mask={`url(#${maskId})`}
          x="3.2"
          y="4.2"
          width="25.6"
          height="23.6"
          rx="7.6"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" style={iconStyle} aria-hidden="true">
      <circle style={{ fill: ink }} cx="12.6" cy="10.4" r="5.5" />
      <path
        style={{ fill: ink }}
        d="M2.6 26.1c0-4 4.2-6.7 10-6.7s10 2.7 10 6.7c0 1.6-1.3 2.8-2.8 2.8H5.4c-1.5 0-2.8-1.2-2.8-2.8z"
      />
      <rect style={{ fill: ink }} x="21.2" y="11.1" width="8.4" height="3" rx="1.5" />
      <rect style={{ fill: ink }} x="23.9" y="8.4" width="3" height="8.4" rx="1.5" />
    </svg>
  );
}

/* ==========================================================================
   WebGL1 GLSL Bioluminescent Fluid Shader Sources
   2-stage domain warp + mint caustics + 3D wave/ripple normal sheen
   (No capsule dome ridge -> zero horizontal light beam)
   ========================================================================== */

const VERT_SRC = `
  attribute vec2 aPos;
  void main() {
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  uniform vec2 uRes;
  uniform float uTime;
  uniform float uExpand;
  uniform vec2 uFabSize;
  uniform float uWellHalfH;
  uniform vec4 uWell;       // centerX_uv, halfW_uv, vel_norm, alpha
  uniform vec4 uCursor;     // x_uv, y_uv, velX, hover
  uniform vec4 uPull;       // pullX_aspect, pullY_aspect, squish, slosh
  uniform vec4 uRipples[4]; // x_uv, y_uv, age_sec, strength
  uniform float uFlash;
  uniform vec3 uColDeep;
  uniform vec3 uColMid;
  uniform vec3 uColLight;
  uniform vec3 uColMilk;
  uniform vec3 uAuraA;
  uniform vec3 uAuraB;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float evalRipples(vec2 p, float asp) {
    float h = 0.0;
    for (int i = 0; i < 4; i++) {
      vec4 rp = uRipples[i];
      float age = rp.z;
      if (rp.w > 0.001 && age >= 0.0 && age < 2.2) {
        vec2 rPos = vec2((rp.x - 0.5) * asp, rp.y - 0.5);
        float dist = length(p - rPos);
        float front = age * 4.4;
        float band = exp(-pow((dist - front) * 2.5, 2.0));
        float decay = exp(-age * 2.4) * rp.w;
        h += sin((dist - front) * 18.0) * band * decay;
      }
    }
    return h;
  }

  float waveHeight(vec2 p, float asp) {
    vec2 flowUv = p * 1.48 + vec2(uTime * 0.24 - uPull.w * 0.45, -uTime * 0.11);
    return fbm(flowUv) * 0.16 + evalRipples(p, asp) * 0.095;
  }

  float mapFluid(vec2 p, float asp) {
    float e = clamp(uExpand, -0.08, 1.18);
    float eW = clamp(e * 1.08, -0.06, 1.15);
    float eH = clamp((e - 0.06) / 0.94, 0.0, 1.15);

    float restHW = uFabSize.x * 0.5;
    float restHH = uFabSize.y * 0.5;
    float fullHW = asp * 0.5 + 0.04;
    float fullHH = 0.54;

    float halfW = mix(restHW, fullHW, eW);
    float halfH = mix(restHH, fullHH, smoothstep(0.0, 1.0, eH));

    halfW *= (1.0 + uPull.z * 0.14);
    halfH *= (1.0 / (1.0 + uPull.z * 0.11));

    float breath = (1.0 - smoothstep(0.0, 0.4, e)) * sin(uTime * 1.85) * 0.01;
    halfW += breath;
    halfH += breath * 0.4;

    vec2 coreShift = vec2(uPull.x * 0.12 + uPull.w * 0.035, uPull.y * 0.08);
    float d = sdRoundBox(p - coreShift, vec2(max(0.001, halfW - halfH), 0.0), halfH);

    float transAmt = sin(clamp(e, 0.0, 1.0) * 3.14159265);
    if (transAmt > 0.02) {
      float lobeX = halfW * 0.72;
      float lobeR = mix(restHH * 0.78, 0.46, e) * (1.0 + transAmt * 0.07);
      d = smin(d, length(p - vec2(-lobeX, 0.0)) - lobeR, 0.24);
      d = smin(d, length(p - vec2(lobeX, 0.0)) - lobeR, 0.24);
    }

    float pullLen = length(uPull.xy);
    if (pullLen > 0.012 && e < 0.35) {
      float fade = 1.0 - smoothstep(0.0, 0.35, e);
      vec2 blobPos = vec2(uPull.x * 0.88, uPull.y * 0.42);
      float blobR = max(0.14, restHH * (0.86 - min(0.32, pullLen * 0.14))) * fade;
      d = smin(d, length(p - blobPos) - blobR, 0.28);

      vec2 tipPos = vec2(uPull.x * 1.18, uPull.y * 0.52);
      float tipR = min(0.13, pullLen * 0.12) * fade;
      d = smin(d, length(p - tipPos) - tipR, 0.18);
    }

    return d;
  }

  void main() {
    vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
    float asp = uRes.x / max(uRes.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * asp, uv.y - 0.5);
    vec2 curP = vec2((uCursor.x - 0.5) * asp, uCursor.y - 0.5);

    float rippleH = evalRipples(p, asp);
    float dBase = mapFluid(p, asp);
    float d = dBase - rippleH * 0.022;

    float aa = 1.6 / max(uRes.y, 1.0);
    float mask = 1.0 - smoothstep(-aa, aa, d);

    float outerAura = exp(-max(0.0, d) * 6.8) * (1.0 - mask) * (0.46 + 0.16 * uCursor.w);
    vec3 auraCol = mix(uAuraA, uAuraB, clamp(d * 2.5, 0.0, 1.0));

    if (mask < 0.002 && outerAura < 0.002) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float eps = 0.016;
    float hXm = waveHeight(p - vec2(eps, 0.0), asp);
    float hXp = waveHeight(p + vec2(eps, 0.0), asp);
    float hYm = waveHeight(p - vec2(0.0, eps), asp);
    float hYp = waveHeight(p + vec2(0.0, eps), asp);
    vec3 N = normalize(vec3((hXm - hXp) / (2.0 * eps), (hYm - hYp) / (2.0 * eps), 0.72));

    vec2 wakeDir = vec2(uCursor.z * 0.26, 0.0);
    float curDist = length(p - curP);
    float curPool = exp(-curDist * curDist * (2.5 - 1.0 * uExpand)) * uCursor.w;

    vec2 q = p * vec2(1.08, 1.48) + vec2(uTime * 0.24 + uPull.w * 0.58, uTime * 0.09);
    float w1 = fbm(q + wakeDir);
    float w2 = fbm(q * 1.38 - vec2(uTime * 0.17, -w1 * 1.75));
    float swirl = clamp(w2 * 1.24 + curPool * 0.55 - 0.12, 0.0, 1.0);

    vec3 col = mix(uColLight, uColMid, smoothstep(0.16, 0.66, swirl));
    col = mix(col, uColDeep, smoothstep(0.42, 0.95, swirl + curPool * 0.32));
    col = mix(col, uColDeep, curPool * 0.38);

    float causticWave = pow(max(0.0, 1.0 - abs(w1 - w2) * 3.9), 3.6);
    col = mix(col, uColMilk, causticWave * 0.42);

    if (uWell.w > 0.01) {
      vec2 wellP = vec2((uWell.x - 0.5) * asp, 0.0);
      float wellHalf = uWell.y * asp;
      float dWell = sdRoundBox(p - wellP, vec2(max(0.001, wellHalf - uWellHalfH), 0.0), uWellHalfH);
      float under = smoothstep(0.14, -0.06, dWell) * uWell.w;
      float wellRim = exp(-abs(dWell) * 16.0) * uWell.w * (0.35 + min(0.75, abs(uWell.z)));
      col = mix(col, uColMilk, under * 0.44);
      col = mix(col, uColMilk, wellRim * 0.32);
    }

    float slopeMag = clamp(length(N.xy) * 0.58, 0.0, 1.0);
    vec3 lightDir = normalize(vec3(curP.x * 0.28 + 0.14, curP.y * 0.35 - 0.32, 1.0));
    vec3 H = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float specWave = pow(max(0.0, dot(N, H)), 18.0) * slopeMag * 0.44;
    col = mix(col, uColMilk, clamp(specWave, 0.0, 0.46));

    float edgeMilk = smoothstep(-0.23, -0.004, d);
    col = mix(col, uColMilk, edgeMilk * (0.56 - 0.14 * clamp(uExpand, 0.0, 1.0)));

    col = mix(col, uColMilk, clamp(max(0.0, rippleH) * 0.44, 0.0, 0.55));
    col = mix(col, uColMilk, uFlash * 0.52);

    float dither = (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.004;
    col = clamp(col + dither, 0.0, 1.0);

    float alpha = clamp(mask + outerAura, 0.0, 1.0);
    vec3 finalCol = mix(auraCol, col, mask);
    gl_FragColor = vec4(finalCol * alpha, alpha);
  }
`;

/* ==========================================================================
   Procedural Web Audio Micro-Acoustics Engine
   ========================================================================== */

function createSoundEngine(enabledRef: React.MutableRefObject<boolean>) {
  let ctx: AudioContext | null = null;

  function ensure(): AudioContext | null {
    if (!enabledRef.current || typeof window === "undefined") return null;
    try {
      if (!ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") {
        void ctx.resume();
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(
    freq: number,
    dur: number,
    peak: number,
    slide?: number,
    delay = 0
  ) {
    const c = ensure();
    if (!c) return;
    try {
      const t = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // Ignore Web Audio autoplay/hardware errors
    }
  }

  return {
    squish: () => tone(102, 0.04, 0.045, 45),
    detent: (i: number) => {
      const f = [523.25, 587.33, 659.25, 783.99][Math.abs(i) % 4];
      tone(f, 0.03, 0.022, f * 1.015);
    },
    refract: () => tone(1174.66, 0.068, 0.012, 1661.22),
    tendrilSnap: () => tone(195, 0.09, 0.034, 650),
    expand: (open: boolean) => {
      if (open) {
        tone(392, 0.13, 0.018);
        tone(587.33, 0.17, 0.016, undefined, 0.018);
      } else {
        tone(523.25, 0.12, 0.016);
        tone(349.23, 0.15, 0.014, undefined, 0.018);
      }
    },
    splash: (i: number) => {
      const base = [587.33, 659.25, 783.99, 880][Math.abs(i) % 4];
      tone(base, 0.13, 0.02, base * 1.04);
      tone(base * 1.5, 0.2, 0.017, undefined, 0.036);
    },
    close: () => {
      try {
        if (ctx) {
          void ctx.close();
          ctx = null;
        }
      } catch {
        ctx = null;
      }
    },
  };
}

function cancelAnims(el: Element | null | undefined) {
  try {
    if (el && typeof el.getAnimations === "function") {
      el.getAnimations().forEach((a) => a.cancel());
    }
  } catch {
    // Ignore unsupported WAAPI environments
  }
}

/* ==========================================================================
   FloatingLiquidDock Component
   ========================================================================== */

export interface FloatingLiquidDockProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange">,
    VariantProps<typeof dockVariants> {
  items?: FloatingLiquidDockItem[];
  actions?: FloatingLiquidDockAction[];
  activeId?: string;
  defaultActiveId?: string;
  onNavigate?: (item: FloatingLiquidDockItem, index: number) => void;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onAction?: (action: FloatingLiquidDockAction, index: number) => void;
  fluidColor?: FloatingLiquidDockFluidColor;
  position?: "static" | "fixed";
  sound?: boolean;
  showTooltips?: boolean;
  wrapperClassName?: string;
}

export const FloatingLiquidDock = React.forwardRef<
  HTMLElement,
  FloatingLiquidDockProps
>(
  (
    {
      items = DEFAULT_ITEMS,
      actions = DEFAULT_ACTIONS,
      activeId: controlledActiveId,
      defaultActiveId,
      onNavigate,
      expanded: controlledExpanded,
      defaultExpanded = false,
      onExpandedChange,
      onAction,
      size = "md",
      fluidColor = "lime",
      position = "static",
      sound = true,
      showTooltips = true,
      className,
      wrapperClassName,
      style,
      ...props
    },
    forwardedRef
  ) => {
    const safeItems = React.useMemo(() => items.slice(0, 4), [items]);
    const safeActions = React.useMemo(() => actions.slice(0, 4), [actions]);
    const resolvedSize: "sm" | "md" | "lg" = size ?? "md";
    const palette = FLUID_PALETTES[fluidColor] ?? FLUID_PALETTES.lime;

    const rawId = React.useId();
    const uid = React.useMemo(() => rawId.replace(/[^a-zA-Z0-9_-]/g, ""), [rawId]);

    const [internalActiveId, setInternalActiveId] = React.useState<string>(
      defaultActiveId ?? safeItems[0]?.id ?? "home"
    );
    const [internalExpanded, setInternalExpanded] =
      React.useState<boolean>(defaultExpanded);
    const [hasWebGL, setHasWebGL] = React.useState<boolean>(true);
    const [isScrubbing, setIsScrubbing] = React.useState<boolean>(false);
    const [isDragging, setIsDragging] = React.useState<boolean>(false);

    const activeId = controlledActiveId ?? internalActiveId;
    const isExpanded = controlledExpanded ?? internalExpanded;
    const activeSlotIndex = Math.max(
      0,
      safeItems.findIndex((i) => i.id === activeId)
    );

    const dockRef = React.useRef<HTMLElement | null>(null);
    const navRowRef = React.useRef<HTMLElement | null>(null);
    const activeWellRef = React.useRef<HTMLDivElement | null>(null);
    const fluidCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const actionHoverPillRef = React.useRef<HTMLDivElement | null>(null);
    const actionHoverBodyRef = React.useRef<HTMLDivElement | null>(null);
    const fabBtnRef = React.useRef<HTMLButtonElement | null>(null);
    const fabWhiteBodyRef = React.useRef<HTMLSpanElement | null>(null);
    const fabPlusWrapRef = React.useRef<HTMLSpanElement | null>(null);
    const floorCausticRef = React.useRef<HTMLDivElement | null>(null);
    const pulseRingRef = React.useRef<HTMLDivElement | null>(null);

    const slotRefs = React.useRef<(HTMLDivElement | null)[]>([
      null,
      null,
      null,
      null,
    ]);
    const navTabRefs = React.useRef<(HTMLButtonElement | null)[]>([
      null,
      null,
      null,
      null,
    ]);
    const actionTabRefs = React.useRef<(HTMLButtonElement | null)[]>([
      null,
      null,
      null,
      null,
    ]);
    const actionIconWrapRefs = React.useRef<(HTMLSpanElement | null)[]>([
      null,
      null,
      null,
      null,
    ]);

    const setMergedRef = React.useCallback(
      (node: HTMLElement | null) => {
        dockRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    /* Fresh refs for rAF loop & native listeners */
    const soundEnabledRef = React.useRef(sound);
    soundEnabledRef.current = sound;
    const paletteRef = React.useRef(palette);
    paletteRef.current = palette;
    const itemsRef = React.useRef(safeItems);
    itemsRef.current = safeItems;
    const actionsRef = React.useRef(safeActions);
    actionsRef.current = safeActions;
    const onNavigateRef = React.useRef(onNavigate);
    onNavigateRef.current = onNavigate;
    const onActionRef = React.useRef(onAction);
    onActionRef.current = onAction;
    const onExpandedChangeRef = React.useRef(onExpandedChange);
    onExpandedChangeRef.current = onExpandedChange;
    const activeSlotRef = React.useRef(activeSlotIndex);
    activeSlotRef.current = activeSlotIndex;
    const expandedRef = React.useRef(isExpanded);
    expandedRef.current = isExpanded;
    const controlledExpandedRef = React.useRef(controlledExpanded !== undefined);
    controlledExpandedRef.current = controlledExpanded !== undefined;
    const controlledActiveRef = React.useRef(controlledActiveId !== undefined);
    controlledActiveRef.current = controlledActiveId !== undefined;

    const soundRef = React.useRef<ReturnType<typeof createSoundEngine> | null>(
      null
    );

    /* Unified Mutable Physics State */
    const phys = React.useRef({
      leadX: 0,
      leadV: 0,
      trailX: 0,
      trailV: 0,
      wellTargetL: 6.5,
      wellTargetR: 72.5,
      wellReady: false,
      prevBridgeOverlap: 0,
      lastRefractMs: 0,
      expandPos: defaultExpanded ? 1 : 0,
      expandVel: 0,
      expandTarget: defaultExpanded ? 1 : 0,
      pullX: 0,
      pullY: 0,
      pullTargetX: 0,
      pullTargetY: 0,
      squishPos: 0,
      squishVel: 0,
      squishTarget: 0,
      cursorX: 0.5,
      cursorY: 0.5,
      smoothCurX: 0.5,
      smoothCurY: 0.5,
      curVelX: 0,
      hoverStrength: 0,
      hoverTarget: 0,
      pointerInside: false,
      lastClientX: 0,
      lastClientY: 0,
      dockTiltX: 0,
      dockTiltV: 0,
      dockStretch: 1,
      dockStretchV: 0,
      dockStretchT: 1,
      rotX: 0,
      rotY: 0,
      rotXT: 0,
      rotYT: 0,
      whiteBobX: 0,
      whiteBobV: 0,
      slosh: 0,
      sloshV: 0,
      flashPeak: 0,
      hoveredActionSlot: -1,
      pressedActionSlot: -1,
      lastHoverLeave: 0,
      isFabDown: false,
      isDragSelect: false,
      fabStartX: 0,
      fabStartY: 0,
      currentDragSlot: -1,
      suppressNextFabClick: false,
      isScrubbingIdle: false,
      idleDownSlot: -1,
      idleStartX: 0,
      scrubSlot: -1,
      suppressIdleClick: false,
      wheelCooldown: 0,
      tStart: 0,
      ripples: Array.from({ length: 4 }, () => ({
        x: 0.5,
        y: 0.5,
        t0: -99,
        s: 0,
      })),
      rippleIdx: 0,
      iconMotion: [
        { x: 0, y: 0, s: 1 },
        { x: 0, y: 0, s: 1 },
        { x: 0, y: 0, s: 1 },
        { x: 0, y: 0, s: 1 },
      ],
      timers: new Set<number>(),
    });

    const scheduleTimer = React.useCallback((fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        phys.current.timers.delete(id);
        fn();
      }, ms);
      phys.current.timers.add(id);
      return id;
    }, []);

    const getSlotGeom = React.useCallback((idx: number) => {
      const el = slotRefs.current[idx];
      const row = navRowRef.current;
      if (!el || !row) {
        return { left: 6.5, width: 66.5, right: 73, center: 39.75 };
      }
      const left = row.offsetLeft + el.offsetLeft;
      const width = el.offsetWidth;
      return { left, width, right: left + width, center: left + width * 0.5 };
    }, []);

    const prefersReducedMotion = React.useCallback(() => {
      if (typeof window === "undefined") return false;
      return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    }, []);

    const spawnRipple = React.useCallback(
      (normX: number, normY: number, strength = 1.0) => {
        if (prefersReducedMotion()) return;
        const p = phys.current;
        const r = p.ripples[p.rippleIdx % 4];
        r.x = Math.max(0, Math.min(1, normX));
        r.y = Math.max(0, Math.min(1, normY));
        r.t0 = (performance.now() - p.tStart) * 0.001;
        r.s = strength;
        p.rippleIdx += 1;
      },
      [prefersReducedMotion]
    );

    const triggerShockwaveRing = React.useCallback(() => {
      if (prefersReducedMotion()) return;
      const el = pulseRingRef.current;
      if (!el) return;
      cancelAnims(el);
      try {
        el.animate(
          [
            { opacity: 0.78, transform: "scale(0.985)" },
            { opacity: 0, transform: "scale(1.14, 1.75)" },
          ],
          { duration: 640, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
        );
      } catch {
        // Ignore
      }
    }, [prefersReducedMotion]);

    const setActiveWellTarget = React.useCallback(
      (slotIndex: number, immediate = false) => {
        const g = getSlotGeom(slotIndex);
        const p = phys.current;
        p.wellTargetL = g.left;
        p.wellTargetR = g.right;

        if (immediate || !p.wellReady || prefersReducedMotion()) {
          p.trailX = g.left;
          p.leadX = g.right;
          p.trailV = 0;
          p.leadV = 0;
          p.wellReady = true;
          const well = activeWellRef.current;
          if (well) {
            well.style.width = `${g.width}px`;
            well.style.transform = `translate3d(${g.left}px, -50%, 0)`;
          }
        }
      },
      [getSlotGeom, prefersReducedMotion]
    );

    const setActionHoverSlot = React.useCallback(
      (slotIndex: number, isDragMode: boolean) => {
        const pill = actionHoverPillRef.current;
        const body = actionHoverBodyRef.current;
        const p = phys.current;

        if (!pill || !body) return;
        if (slotIndex < 0 || !slotRefs.current[slotIndex]) {
          if (p.hoveredActionSlot >= 0) p.lastHoverLeave = performance.now();
          body.style.opacity = "0";
          body.style.transform = "scale(0.88)";
          body.style.backgroundColor = "rgba(255, 255, 255, 0.36)";
          p.hoveredActionSlot = -1;
          return;
        }

        const g = getSlotGeom(slotIndex);
        const wasVisible = p.hoveredActionSlot >= 0;
        const recent = performance.now() - p.lastHoverLeave < 220;

        if (!wasVisible && !recent) {
          pill.style.transition = "none";
          pill.style.width = `${g.width}px`;
          pill.style.transform = `translate3d(${g.left}px, -50%, 0)`;
          void pill.offsetWidth;
          pill.style.transition =
            "transform 0.28s var(--ease-out), width 0.24s var(--ease-out)";
        } else {
          pill.style.width = `${g.width}px`;
          pill.style.transform = `translate3d(${g.left}px, -50%, 0)`;
        }

        if (expandedRef.current) {
          body.style.opacity = "1";
          body.style.transform = isDragMode ? "scale(1.045)" : "scale(1)";
          body.style.backgroundColor = isDragMode
            ? "rgba(255, 255, 255, 0.56)"
            : "rgba(255, 255, 255, 0.36)";
        }
        p.hoveredActionSlot = slotIndex;
      },
      [getSlotGeom]
    );

    const resolveSlotFromPointer = React.useCallback(
      (clientX: number, clientY: number, allowWideY = false) => {
        const dock = dockRef.current;
        const fab = fabBtnRef.current;
        if (!dock || !fab) return -1;

        const dockRect = dock.getBoundingClientRect();
        const padY = allowWideY ? 60 : 4;
        if (clientY < dockRect.top - padY || clientY > dockRect.bottom + padY) {
          return -1;
        }
        if (clientX < dockRect.left - 8 || clientX > dockRect.right + 8) {
          return -1;
        }

        const fabRect = fab.getBoundingClientRect();
        if (!allowWideY && clientX >= fabRect.left - 1 && clientX <= fabRect.right + 1) {
          return -1;
        }
        const fabMid = (fabRect.left + fabRect.right) * 0.5;

        if (clientX < fabMid) {
          if (allowWideY && clientX >= fabRect.left + 2) return -1;
          const r0 = slotRefs.current[0]?.getBoundingClientRect();
          const r1 = slotRefs.current[1]?.getBoundingClientRect();
          if (!r0 || !r1) return 0;
          return clientX < (r0.right + r1.left) * 0.5 ? 0 : 1;
        }
        if (allowWideY && clientX <= fabRect.right - 2) return -1;
        const r2 = slotRefs.current[2]?.getBoundingClientRect();
        const r3 = slotRefs.current[3]?.getBoundingClientRect();
        if (!r2 || !r3) return 2;
        return clientX < (r2.right + r3.left) * 0.5 ? 2 : 3;
      },
      []
    );

    const runShockwave = React.useCallback(
      (expand: boolean) => {
        if (prefersReducedMotion() || typeof Element.prototype.animate !== "function") {
          return;
        }

        navTabRefs.current.forEach((tab, slot) => {
          if (!tab) return;
          const dir = slot < 2 ? -1 : 1;
          const outer = slot === 0 || slot === 3;
          cancelAnims(tab);
          try {
            if (expand) {
              tab.animate(
                [
                  { opacity: 1, transform: "translateX(0px) scale(1)", filter: "blur(0px)" },
                  { opacity: 0.72, transform: `translateX(${dir * 9}px) scale(0.93)`, filter: "blur(1px)", offset: 0.35 },
                  { opacity: 0, transform: `translateX(${dir * 16}px) scale(0.76)`, filter: "blur(3.5px)" },
                ],
                { duration: 200, delay: outer ? 38 : 0, easing: "cubic-bezier(0.32, 0, 0.67, 0)", fill: "backwards" }
              );
            } else {
              tab.animate(
                [
                  { opacity: 0, transform: `translateX(${dir * 12}px) scale(0.8)`, filter: "blur(2.5px)" },
                  { opacity: 1, transform: `translateX(${-dir * 2.5}px) scale(1.05)`, filter: "blur(0px)", offset: 0.68 },
                  { opacity: 1, transform: "translateX(0px) scale(1)", filter: "blur(0px)" },
                ],
                { duration: 360, delay: outer ? 88 : 135, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
              );
            }
          } catch {
            // Ignore
          }
        });

        actionTabRefs.current.forEach((tab, slot) => {
          if (!tab) return;
          const dir = slot < 2 ? -1 : 1;
          const outer = slot === 0 || slot === 3;
          cancelAnims(tab);
          try {
            if (expand) {
              tab.animate(
                [
                  { opacity: 0, transform: `translateX(${-dir * 12}px) scale(0.76)`, filter: "blur(3px)" },
                  { opacity: 1, transform: `translateX(${dir * 3.5}px) scale(1.07)`, filter: "blur(0px)", offset: 0.65 },
                  { opacity: 1, transform: "translateX(0px) scale(1)", filter: "blur(0px)" },
                ],
                { duration: 370, delay: outer ? 150 : 95, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
              );
            } else {
              tab.animate(
                [
                  { opacity: 1, transform: "translateX(0px) scale(1)", filter: "blur(0px)" },
                  { opacity: 0, transform: `translateX(${-dir * 14}px) scale(0.76)`, filter: "blur(3px)" },
                ],
                { duration: 160, delay: outer ? 0 : 28, easing: "cubic-bezier(0.32, 0, 0.67, 0)", fill: "backwards" }
              );
            }
          } catch {
            // Ignore
          }
        });
      },
      [prefersReducedMotion]
    );

    const animateIdleIcon = React.useCallback(
      (slotIndex: number) => {
        if (prefersReducedMotion()) return;
        const tab = navTabRefs.current[slotIndex];
        if (!tab) return;

        const wrap = tab.querySelector("[data-icon-wrap]");
        if (wrap) {
          cancelAnims(wrap);
          try {
            wrap.animate(
              [
                { transform: "scale(1)" },
                { transform: "scale(0.85)", offset: 0.24 },
                { transform: "scale(1.1)", offset: 0.64 },
                { transform: "scale(1)" },
              ],
              { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            );
          } catch {
            // Ignore
          }
        }

        const homeDoor = tab.querySelector('[data-anim="home-door"]');
        if (homeDoor) {
          try {
            homeDoor.animate(
              [
                { transform: "scaleY(1)" },
                { transform: "scaleY(0.72)", offset: 0.3 },
                { transform: "scaleY(1.08)", offset: 0.7 },
                { transform: "scaleY(1)" },
              ],
              { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            );
          } catch {
            // Ignore
          }
        }

        const chat1 = tab.querySelector('[data-anim="chat-l1"]');
        const chat2 = tab.querySelector('[data-anim="chat-l2"]');
        if (chat1 && chat2) {
          try {
            chat1.animate(
              [{ transform: "scaleX(0.2)", opacity: 0.35 }, { transform: "scaleX(1)", opacity: 1 }],
              { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            );
            chat2.animate(
              [{ transform: "scaleX(0.2)", opacity: 0.35 }, { transform: "scaleX(1)", opacity: 1 }],
              { duration: 260, delay: 70, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
            );
          } catch {
            // Ignore
          }
        }

        const bellBody = tab.querySelector('[data-anim="bell-body"]');
        const bellClapper = tab.querySelector('[data-anim="bell-clapper"]');
        if (bellBody && bellClapper) {
          try {
            bellBody.animate(
              [
                { transform: "rotate(0deg)" },
                { transform: "rotate(-15deg)", offset: 0.2 },
                { transform: "rotate(12deg)", offset: 0.44 },
                { transform: "rotate(-7deg)", offset: 0.68 },
                { transform: "rotate(3deg)", offset: 0.85 },
                { transform: "rotate(0deg)" },
              ],
              { duration: 600, easing: "ease-out" }
            );
            bellClapper.animate(
              [
                { transform: "translateX(0px)" },
                { transform: "translateX(2.1px)", offset: 0.24 },
                { transform: "translateX(-1.7px)", offset: 0.5 },
                { transform: "translateX(0.8px)", offset: 0.78 },
                { transform: "translateX(0px)" },
              ],
              { duration: 600, easing: "ease-out" }
            );
          } catch {
            // Ignore
          }
        }

        const accountHead = tab.querySelector('[data-anim="account-head"]');
        if (accountHead) {
          try {
            accountHead.animate(
              [
                { transform: "translateY(0px)" },
                { transform: "translateY(-2.2px)", offset: 0.35 },
                { transform: "translateY(0.8px)", offset: 0.72 },
                { transform: "translateY(0px)" },
              ],
              { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            );
          } catch {
            // Ignore
          }
        }
      },
      [prefersReducedMotion]
    );

    const applyExpandedChange = React.useCallback(
      (nextExpanded: boolean, silent = false) => {
        if (nextExpanded === expandedRef.current) return;
        const p = phys.current;

        expandedRef.current = nextExpanded;
        p.expandTarget = nextExpanded ? 1 : 0;
        if (prefersReducedMotion()) p.expandPos = p.expandTarget;
        p.squishTarget = 0;

        if (!controlledExpandedRef.current) {
          setInternalExpanded(nextExpanded);
        }
        onExpandedChangeRef.current?.(nextExpanded);

        spawnRipple(0.5, 0.5, nextExpanded ? 1.15 : 0.72);
        if (nextExpanded) triggerShockwaveRing();
        if (!silent) soundRef.current?.expand(nextExpanded);
        runShockwave(nextExpanded);

        if (!nextExpanded) {
          setActionHoverSlot(-1, false);
          p.pressedActionSlot = -1;
          p.currentDragSlot = -1;
          setIsDragging(false);
          scheduleTimer(() => {
            if (!expandedRef.current) setActiveWellTarget(activeSlotRef.current, false);
          }, 50);
        }
      },
      [
        prefersReducedMotion,
        runShockwave,
        scheduleTimer,
        setActionHoverSlot,
        setActiveWellTarget,
        spawnRipple,
        triggerShockwaveRing,
      ]
    );

    const selectIdleTab = React.useCallback(
      (slotIndex: number, withSound = true, emit = true) => {
        const item = itemsRef.current[slotIndex];
        if (!item || item.disabled) return;

        const prev = activeSlotRef.current;
        activeSlotRef.current = slotIndex;

        if (!controlledActiveRef.current) {
          setInternalActiveId(item.id);
        }

        setActiveWellTarget(slotIndex, false);
        if (withSound) soundRef.current?.detent(slotIndex);
        if (emit) onNavigateRef.current?.(item, slotIndex);

        if (slotIndex !== prev && !prefersReducedMotion()) {
          const dir = slotIndex > prev ? 1 : -1;
          const dist = Math.abs(slotIndex - prev);
          phys.current.dockTiltV += dir * (12 + dist * 10);
          phys.current.sloshV += dir * 1.9;
        }
        animateIdleIcon(slotIndex);
      },
      [animateIdleIcon, prefersReducedMotion, setActiveWellTarget]
    );

    const triggerActionCommit = React.useCallback(
      (slotIndex: number) => {
        const action = actionsRef.current[slotIndex];
        if (!action || action.disabled) return;

        const g = getSlotGeom(slotIndex);
        const dock = dockRef.current;
        const innerW = Math.max(1, dock?.clientWidth ?? 371);
        const sideDir = slotIndex < 2 ? -1 : 1;
        const p = phys.current;

        soundRef.current?.splash(slotIndex);
        spawnRipple(g.center / innerW, 0.5, 1.38);
        p.flashPeak = 0.78;
        triggerShockwaveRing();

        onActionRef.current?.(action, slotIndex);

        if (!prefersReducedMotion()) {
          p.dockTiltV += sideDir * 24;
          p.sloshV += -sideDir * 3.4;
          p.whiteBobV += -sideDir * 44;

          const iconWrap = actionIconWrapRefs.current[slotIndex];
          if (iconWrap) {
            cancelAnims(iconWrap);
            try {
              iconWrap.animate(
                [
                  { transform: "scale(1)" },
                  { transform: "scale(1.26)", offset: 0.3 },
                  { transform: "scale(0.84)", offset: 0.7 },
                  { transform: "scale(1)" },
                ],
                { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
              );
            } catch {
              // Ignore
            }
          }
        }

        scheduleTimer(() => {
          applyExpandedChange(false, true);
          spawnRipple(0.5, 0.5, 0.85);
        }, 150);
      },
      [
        applyExpandedChange,
        getSlotGeom,
        prefersReducedMotion,
        scheduleTimer,
        spawnRipple,
        triggerShockwaveRing,
      ]
    );

    /* Sync controlled activeId / expanded / size changes */
    React.useEffect(() => {
      if (controlledActiveId === undefined) return;
      const idx = safeItems.findIndex((i) => i.id === controlledActiveId);
      if (idx >= 0) {
        activeSlotRef.current = idx;
        setActiveWellTarget(idx, false);
      }
    }, [controlledActiveId, safeItems, setActiveWellTarget]);

    React.useEffect(() => {
      if (controlledExpanded === undefined) return;
      if (controlledExpanded !== expandedRef.current) {
        expandedRef.current = controlledExpanded;
        phys.current.expandTarget = controlledExpanded ? 1 : 0;
        if (prefersReducedMotion()) phys.current.expandPos = controlledExpanded ? 1 : 0;
        runShockwave(controlledExpanded);
        if (!controlledExpanded) {
          setActionHoverSlot(-1, false);
          scheduleTimer(() => {
            if (!expandedRef.current) setActiveWellTarget(activeSlotRef.current, false);
          }, 50);
        }
      }
    }, [
      controlledExpanded,
      prefersReducedMotion,
      runShockwave,
      scheduleTimer,
      setActionHoverSlot,
      setActiveWellTarget,
    ]);

    React.useEffect(() => {
      const id = requestAnimationFrame(() => {
        if (!expandedRef.current) setActiveWellTarget(activeSlotRef.current, true);
      });
      return () => cancelAnimationFrame(id);
    }, [resolvedSize, setActiveWellTarget]);

    /* ======================================================================
       Main WebGL1 + Physics rAF Effect (React StrictMode & SSR Safe)
       ====================================================================== */
    React.useEffect(() => {
      const p = phys.current;
      p.tStart = performance.now();
      const soundEngine = createSoundEngine(soundEnabledRef);
      soundRef.current = soundEngine;

      const canvas = fluidCanvasRef.current;
      let gl: WebGLRenderingContext | null = null;
      let prog: WebGLProgram | null = null;
      let vs: WebGLShader | null = null;
      let fs: WebGLShader | null = null;
      let buf: WebGLBuffer | null = null;
      let uniforms: Record<string, WebGLUniformLocation | null> | null = null;
      let webglReady = false;

      if (canvas) {
        try {
          gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
            powerPreference: "high-performance",
          });
          if (!gl) throw new Error("WebGL unavailable");

          const compile = (type: number, src: string) => {
            if (!gl) return null;
            const sh = gl.createShader(type);
            if (!sh) return null;
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
              gl.deleteShader(sh);
              return null;
            }
            return sh;
          };

          vs = compile(gl.VERTEX_SHADER, VERT_SRC);
          fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
          if (!vs || !fs) throw new Error("Shader compile failed");

          prog = gl.createProgram();
          if (!prog) throw new Error("Program creation failed");
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            throw new Error("Program link failed");
          }

          gl.useProgram(prog);
          buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );
          const loc = gl.getAttribLocation(prog, "aPos");
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

          uniforms = {
            uRes: gl.getUniformLocation(prog, "uRes"),
            uTime: gl.getUniformLocation(prog, "uTime"),
            uExpand: gl.getUniformLocation(prog, "uExpand"),
            uFabSize: gl.getUniformLocation(prog, "uFabSize"),
            uWellHalfH: gl.getUniformLocation(prog, "uWellHalfH"),
            uWell: gl.getUniformLocation(prog, "uWell"),
            uCursor: gl.getUniformLocation(prog, "uCursor"),
            uPull: gl.getUniformLocation(prog, "uPull"),
            uRipples: gl.getUniformLocation(prog, "uRipples[0]"),
            uFlash: gl.getUniformLocation(prog, "uFlash"),
            uColDeep: gl.getUniformLocation(prog, "uColDeep"),
            uColMid: gl.getUniformLocation(prog, "uColMid"),
            uColLight: gl.getUniformLocation(prog, "uColLight"),
            uColMilk: gl.getUniformLocation(prog, "uColMilk"),
            uAuraA: gl.getUniformLocation(prog, "uAuraA"),
            uAuraB: gl.getUniformLocation(prog, "uAuraB"),
          };

          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          webglReady = true;
          setHasWebGL(true);
        } catch {
          webglReady = false;
          setHasWebGL(false);
        }
      }

      const rippleArr = new Float32Array(16);
      let rafId: number | null = null;
      let lastTs = performance.now();
      let disposed = false;

      const renderShader = (
        tsSec: number,
        innerW: number,
        innerH: number,
        wellCenterX: number,
        wellHalfW: number,
        wellVel: number,
        wellOverlap: number
      ) => {
        if (!webglReady || !gl || !uniforms || !canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.max(1, Math.round(innerW * dpr));
        const targetH = Math.max(1, Math.round(innerH * dpr));

        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
          gl.viewport(0, 0, targetW, targetH);
        }

        const fab = fabBtnRef.current;
        const fabW = fab?.offsetWidth || 76;
        const fabH = fab?.offsetHeight || 46;
        const pal = paletteRef.current;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform2f(uniforms.uRes, targetW, targetH);
        gl.uniform1f(uniforms.uTime, tsSec);
        gl.uniform1f(uniforms.uExpand, p.expandPos);
        gl.uniform2f(
          uniforms.uFabSize,
          fabW / Math.max(1, innerH),
          fabH / Math.max(1, innerH)
        );
        gl.uniform1f(uniforms.uWellHalfH, (fabH * 0.5) / Math.max(1, innerH));
        gl.uniform4f(
          uniforms.uWell,
          wellCenterX / Math.max(1, innerW),
          wellHalfW / Math.max(1, innerW),
          Math.max(-1.5, Math.min(1.5, wellVel / 760)),
          wellOverlap
        );
        gl.uniform4f(
          uniforms.uCursor,
          p.smoothCurX,
          p.smoothCurY,
          p.curVelX,
          p.hoverStrength
        );
        gl.uniform4f(
          uniforms.uPull,
          p.pullX / Math.max(1, innerH),
          p.pullY / Math.max(1, innerH),
          p.squishPos,
          p.slosh
        );
        gl.uniform1f(uniforms.uFlash, p.flashPeak);

        gl.uniform3f(uniforms.uColDeep, pal.deep[0], pal.deep[1], pal.deep[2]);
        gl.uniform3f(uniforms.uColMid, pal.mid[0], pal.mid[1], pal.mid[2]);
        gl.uniform3f(uniforms.uColLight, pal.light[0], pal.light[1], pal.light[2]);
        gl.uniform3f(uniforms.uColMilk, pal.milk[0], pal.milk[1], pal.milk[2]);
        gl.uniform3f(uniforms.uAuraA, pal.auraA[0], pal.auraA[1], pal.auraA[2]);
        gl.uniform3f(uniforms.uAuraB, pal.auraB[0], pal.auraB[1], pal.auraB[2]);

        for (let i = 0; i < 4; i++) {
          const r = p.ripples[i];
          const off = i * 4;
          rippleArr[off] = r.x;
          rippleArr[off + 1] = r.y;
          rippleArr[off + 2] = tsSec - r.t0;
          rippleArr[off + 3] = r.s;
        }
        gl.uniform4fv(uniforms.uRipples, rippleArr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      const frame = (nowMs: number) => {
        if (disposed || document.hidden) {
          rafId = null;
          return;
        }
        const dt = Math.min(0.032, Math.max(0.004, (nowMs - lastTs) / 1000));
        lastTs = nowMs;
        const tsSec = (nowMs - p.tStart) * 0.001;

        const dock = dockRef.current;
        const well = activeWellRef.current;
        const fab = fabBtnRef.current;
        const innerW = dock?.clientWidth || 371;
        const innerH = dock?.clientHeight || 59;
        const scaleFactor = innerW / 541;
        const reduced = prefersReducedMotion();

        const kExp = p.expandTarget > p.expandPos ? 235 : 265;
        const dExp = p.expandTarget > p.expandPos ? 18 : 22.5;
        p.expandVel += ((p.expandTarget - p.expandPos) * kExp - p.expandVel * dExp) * dt;
        p.expandPos += p.expandVel * dt;

        p.squishVel += ((p.squishTarget - p.squishPos) * 420 - p.squishVel * 26) * dt;
        p.squishPos += p.squishVel * dt;
        if (!p.isFabDown) {
          p.pullTargetX = 0;
          p.pullTargetY = 0;
        }
        p.pullX += (p.pullTargetX - p.pullX) * (p.isFabDown ? 0.34 : 0.2);
        p.pullY += (p.pullTargetY - p.pullY) * (p.isFabDown ? 0.34 : 0.2);

        const movingRight = p.wellTargetL > p.trailX;
        const kL = movingRight ? 190 : 370;
        const dL = movingRight ? 21 : 26;
        const kR = movingRight ? 370 : 190;
        const dR = movingRight ? 26 : 21;
        p.trailV += ((p.wellTargetL - p.trailX) * kL - p.trailV * dL) * dt;
        p.leadV += ((p.wellTargetR - p.leadX) * kR - p.leadV * dR) * dt;
        p.trailX += p.trailV * dt;
        p.leadX += p.leadV * dt;

        const wellL = Math.min(p.trailX, p.leadX - 20);
        const wellR = Math.max(p.leadX, wellL + 20);
        const wellW = wellR - wellL;
        const wellCenter = (wellL + wellR) * 0.5;
        const baseW = getSlotGeom(activeSlotRef.current).width || 66.5;
        const stretchRatio = Math.max(0, (wellW - baseW) / baseW);
        const wellScaleY = reduced ? 1 : 1 / Math.sqrt(1 + stretchRatio * 0.42);

        if (well) {
          well.style.width = `${wellW.toFixed(2)}px`;
          well.style.transform = `translate3d(${wellL.toFixed(2)}px, -50%, 0) scaleY(${wellScaleY.toFixed(3)})`;
        }

        const fabW = fab?.offsetWidth || 76;
        const fabL = (innerW - fabW) * 0.5;
        const fabR = fabL + fabW;
        const ovPx = Math.max(0, Math.min(wellR, fabR) - Math.max(wellL, fabL));
        const bridgeOv = !expandedRef.current ? Math.min(1, ovPx / (fabW * 0.5)) : 0;
        dock?.style.setProperty("--bridge-overlap", bridgeOv.toFixed(3));

        if (
          bridgeOv > 0.14 &&
          p.prevBridgeOverlap <= 0.14 &&
          nowMs - p.lastRefractMs > 240
        ) {
          p.lastRefractMs = nowMs;
          soundRef.current?.refract();
          spawnRipple(0.5, 0.5, 0.5);
          p.sloshV += p.leadV + p.trailV > 0 ? 1.6 : -1.6;
        }
        p.prevBridgeOverlap = bridgeOv;

        p.curVelX = (p.cursorX - p.smoothCurX) * 14;
        p.smoothCurX += (p.cursorX - p.smoothCurX) * 0.14;
        p.smoothCurY += (p.cursorY - p.smoothCurY) * 0.14;
        p.hoverStrength += (p.hoverTarget - p.hoverStrength) * 0.1;

        p.sloshV += (-p.slosh * 95 - p.sloshV * 9.5) * dt;
        p.slosh += p.sloshV * dt;
        p.flashPeak *= Math.pow(0.03, dt);

        p.dockTiltV += (-p.dockTiltX * 195 - p.dockTiltV * 16.5) * dt;
        p.dockTiltX += p.dockTiltV * dt;
        p.dockStretchV +=
          ((p.dockStretchT - p.dockStretch) * 245 - p.dockStretchV * 20) * dt;
        p.dockStretch += p.dockStretchV * dt;

        p.rotX += (p.rotXT - p.rotX) * 0.12;
        p.rotY += (p.rotYT - p.rotY) * 0.12;

        if (dock) {
          const stretchY = 1 / Math.sqrt(Math.max(0.95, p.dockStretch));
          dock.style.setProperty("--glow-x", `${(p.smoothCurX * 100).toFixed(1)}%`);
          dock.style.setProperty("--glow-y", `${(p.smoothCurY * 100).toFixed(1)}%`);
          dock.style.transform = reduced
            ? ""
            : `translate3d(${p.dockTiltX.toFixed(2)}px, 0, 0) rotateX(${p.rotX.toFixed(2)}deg) rotateY(${p.rotY.toFixed(2)}deg) scale(${p.dockStretch.toFixed(4)}, ${stretchY.toFixed(4)})`;
        }

        p.whiteBobV += (-p.whiteBobX * 215 - p.whiteBobV * 14.5) * dt;
        p.whiteBobX += p.whiteBobV * dt;
        if (fabWhiteBodyRef.current) {
          if (Math.abs(p.whiteBobX) > 0.05) {
            fabWhiteBodyRef.current.style.transform = `translate3d(${p.whiteBobX.toFixed(2)}px, 0, 0)`;
          } else if (!expandedRef.current) {
            fabWhiteBodyRef.current.style.transform = "";
          }
        }

        if (fabPlusWrapRef.current) {
          if (p.pointerInside && !p.isDragSelect && !reduced && fab) {
            const r = fab.getBoundingClientRect();
            const dx = Math.max(-16, Math.min(16, p.lastClientX - (r.left + r.width * 0.5)));
            const dy = Math.max(-12, Math.min(12, p.lastClientY - (r.top + r.height * 0.5)));
            fabPlusWrapRef.current.style.transform = `translate3d(${(dx * 0.14).toFixed(2)}px, ${(dy * 0.14).toFixed(2)}px, 0)`;
          } else {
            fabPlusWrapRef.current.style.transform = "";
          }
        }

        if (floorCausticRef.current) {
          const expClamped = Math.max(0, Math.min(1.15, p.expandPos));
          const floorW =
            36 + expClamped * 54 + Math.min(16, Math.abs(p.pullX) * 0.35);
          const floorShift =
            (p.smoothCurX - 0.5) *
              (expandedRef.current ? 32 : 16) *
              (0.7 + 0.3 * scaleFactor) +
            p.dockTiltX * 1.2 +
            p.slosh * 6;
          const floorOp =
            0.34 + expClamped * 0.24 + p.flashPeak * 0.24 + bridgeOv * 0.1;
          floorCausticRef.current.style.width = `${floorW.toFixed(1)}%`;
          floorCausticRef.current.style.opacity = `${Math.min(0.84, floorOp).toFixed(2)}`;
          floorCausticRef.current.style.transform = `translate3d(calc(-50% + ${floorShift.toFixed(1)}px), 0, 0) scaleY(${(1 + expClamped * 0.2 + p.flashPeak * 0.24).toFixed(2)})`;
        }

        const pullRadius = baseW * 1.15;
        actionIconWrapRefs.current.forEach((wrap, idx) => {
          if (!wrap) return;
          let tx = 0;
          let ty = 0;
          let ts = 1;
          if (expandedRef.current && p.pointerInside && !reduced) {
            const r = slotRefs.current[idx]?.getBoundingClientRect();
            if (r) {
              const dx = p.lastClientX - (r.left + r.width * 0.5);
              const dy = p.lastClientY - (r.top + r.height * 0.5);
              const dist = Math.hypot(dx, dy);
              if (dist < pullRadius) {
                const pull = 1 - dist / pullRadius;
                tx = dx * 0.1 * pull;
                ty = dy * 0.08 * pull;
                ts = 1 + 0.045 * pull;
              }
            }
          }
          if (expandedRef.current) {
            if (p.pressedActionSlot === idx) ts = 0.91;
            else if (p.hoveredActionSlot === idx) {
              ts = Math.max(ts, p.isDragSelect ? 1.14 : 1.08);
              if (p.isDragSelect) ty -= 1.5;
            }
          }
          const s = p.iconMotion[idx];
          s.x += (tx - s.x) * 0.24;
          s.y += (ty - s.y) * 0.24;
          s.s += (ts - s.s) * 0.24;
          wrap.style.transform =
            Math.abs(s.x) > 0.04 ||
            Math.abs(s.y) > 0.04 ||
            Math.abs(s.s - 1) > 0.001
              ? `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scale(${s.s.toFixed(3)})`
              : "";
        });

        renderShader(
          tsSec,
          innerW,
          innerH,
          wellCenter,
          wellW * 0.5,
          (p.leadV + p.trailV) * 0.5,
          !expandedRef.current ? bridgeOv : 0
        );
        rafId = requestAnimationFrame(frame);
      };

      const ensureLoop = () => {
        if (!disposed && !rafId && !document.hidden) {
          lastTs = performance.now();
          rafId = requestAnimationFrame(frame);
        }
      };

      const handleVisibility = () => {
        if (!document.hidden) ensureLoop();
      };
      const handleOutsideClick = (e: MouseEvent) => {
        if (
          expandedRef.current &&
          dockRef.current &&
          !dockRef.current.contains(e.target as Node)
        ) {
          applyExpandedChange(false);
        }
      };
      const handleKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        if (e.key === "Escape" && expandedRef.current) {
          applyExpandedChange(false);
          fabBtnRef.current?.focus();
        }
      };
      const syncLayout = () => {
        if (!expandedRef.current) {
          setActiveWellTarget(activeSlotRef.current, true);
        } else if (p.hoveredActionSlot !== -1) {
          setActionHoverSlot(p.hoveredActionSlot, p.isDragSelect);
        }
      };

      const ro =
        typeof ResizeObserver === "function"
          ? new ResizeObserver(syncLayout)
          : null;
      if (dockRef.current && ro) ro.observe(dockRef.current);

      document.addEventListener("visibilitychange", handleVisibility);
      document.addEventListener("click", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
      window.addEventListener("resize", syncLayout);

      requestAnimationFrame(() => {
        setActiveWellTarget(activeSlotRef.current, true);
        ensureLoop();
      });

      const timersRef = p.timers;

      return () => {
        disposed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        timersRef.forEach((id) => window.clearTimeout(id));
        timersRef.clear();
        ro?.disconnect();
        document.removeEventListener("visibilitychange", handleVisibility);
        document.removeEventListener("click", handleOutsideClick);
        document.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("resize", syncLayout);
        if (gl) {
          if (buf) gl.deleteBuffer(buf);
          if (vs) gl.deleteShader(vs);
          if (fs) gl.deleteShader(fs);
          if (prog) gl.deleteProgram(prog);
        }
        soundEngine.close();
      };
    }, [
      applyExpandedChange,
      getSlotGeom,
      prefersReducedMotion,
      setActionHoverSlot,
      setActiveWellTarget,
      spawnRipple,
    ]);

    /* ======================================================================
       Pointer, Wheel & Keyboard Handlers
       ====================================================================== */
    const handleDockPointerMove = (e: React.PointerEvent<HTMLElement>) => {
      const dock = dockRef.current;
      if (!dock) return;
      const rect = dock.getBoundingClientRect();
      const p = phys.current;
      p.pointerInside = true;
      p.hoverTarget = 1;
      p.lastClientX = e.clientX;
      p.lastClientY = e.clientY;
      p.cursorX = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
      p.cursorY = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));

      if (e.pointerType !== "touch" && !prefersReducedMotion()) {
        p.rotYT = (p.cursorX - 0.5) * 4.8;
        p.rotXT = -(p.cursorY - 0.5) * 3.8;
      }

      if (expandedRef.current && !p.isDragSelect && e.pointerType !== "touch") {
        const slot = resolveSlotFromPointer(e.clientX, e.clientY, false);
        if (slot !== p.hoveredActionSlot) setActionHoverSlot(slot, false);
      }
    };

    const handleDockPointerLeave = () => {
      const p = phys.current;
      p.pointerInside = false;
      p.hoverTarget = 0;
      if (!p.isFabDown) {
        p.cursorX = 0.5;
        p.cursorY = 0.5;
        p.rotXT = 0;
        p.rotYT = 0;
        p.dockStretchT = 1;
        setActionHoverSlot(-1, false);
      }
      p.pressedActionSlot = -1;
    };

    const handleDockWheel = (e: React.WheelEvent<HTMLElement>) => {
      if (expandedRef.current) return;
      const p = phys.current;
      const now = performance.now();
      if (now < p.wheelCooldown) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) > 12) {
        const next = Math.max(
          0,
          Math.min(safeItems.length - 1, activeSlotRef.current + (delta > 0 ? 1 : -1))
        );
        if (next !== activeSlotRef.current) {
          selectIdleTab(next, true, true);
          p.wheelCooldown = now + 180;
        }
      }
    };

    const handleDockKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "ArrowRight" && !expandedRef.current) {
        e.preventDefault();
        selectIdleTab(Math.min(safeItems.length - 1, activeSlotRef.current + 1), true, true);
      } else if (e.key === "ArrowLeft" && !expandedRef.current) {
        e.preventDefault();
        selectIdleTab(Math.max(0, activeSlotRef.current - 1), true, true);
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (expandedRef.current) {
          if (safeActions[idx]) triggerActionCommit(idx);
        } else if (safeItems[idx]) {
          selectIdleTab(idx, true, true);
        }
      }
    };

    const holdTimerRef = React.useRef<number | null>(null);

    const handleFabPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const p = phys.current;
      p.isFabDown = true;
      p.isDragSelect = false;
      p.fabStartX = e.clientX;
      p.fabStartY = e.clientY;
      p.currentDragSlot = -1;

      if (!expandedRef.current) {
        p.squishTarget = 1;
        soundRef.current?.squish();
        spawnRipple(0.5, 0.5, 0.45);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }

        if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = window.setTimeout(() => {
          if (p.isFabDown && !expandedRef.current) {
            p.isDragSelect = true;
            setIsDragging(true);
            p.pullTargetX = 0;
            p.pullTargetY = 0;
            p.squishTarget = 0;
            soundRef.current?.tendrilSnap();
            applyExpandedChange(true);
          }
        }, 200);
      }
    };

    const handleFabPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      const p = phys.current;
      if (!p.isFabDown) return;
      const dock = dockRef.current;
      if (!dock) return;

      const dx = e.clientX - p.fabStartX;
      const dy = e.clientY - p.fabStartY;
      const rect = dock.getBoundingClientRect();
      const maxPull = rect.width * 0.25;
      const snapThresh = Math.max(24, rect.width * 0.075);

      p.cursorX = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
      p.cursorY = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
      p.lastClientX = e.clientX;
      p.lastClientY = e.clientY;

      if (!p.isDragSelect && !expandedRef.current) {
        p.pullTargetX = Math.max(-maxPull, Math.min(maxPull, dx * 1.15));
        p.pullTargetY = Math.max(-12, Math.min(12, dy * 0.35));
        p.dockStretchT = 1 + Math.min(0.032, Math.abs(dx) * 0.0009);
        p.sloshV += dx * 0.009;

        if (Math.abs(dx) > snapThresh) {
          if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
          p.isDragSelect = true;
          setIsDragging(true);
          p.pullTargetX = 0;
          p.pullTargetY = 0;
          p.squishTarget = 0;
          soundRef.current?.tendrilSnap();
          applyExpandedChange(true);
        }
      }

      if (p.isDragSelect && expandedRef.current) {
        p.dockTiltX = Math.max(-10, Math.min(10, dx * 0.055));
        p.dockStretchT = 1 + Math.min(0.03, Math.abs(dx) * 0.00016);

        const hitIdx = resolveSlotFromPointer(e.clientX, e.clientY, true);
        if (hitIdx !== p.currentDragSlot) {
          p.currentDragSlot = hitIdx;
          if (hitIdx >= 0) {
            setActionHoverSlot(hitIdx, true);
            soundRef.current?.detent(hitIdx);
            spawnRipple(
              getSlotGeom(hitIdx).center / Math.max(1, dock.clientWidth),
              0.5,
              0.36
            );
          } else {
            setActionHoverSlot(-1, false);
          }
        }
      }
    };

    const finishFabPointer = (
      e: React.PointerEvent<HTMLButtonElement>,
      cancelled: boolean
    ) => {
      const p = phys.current;
      if (!p.isFabDown) return;
      p.isFabDown = false;
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      p.squishTarget = 0;
      p.pullTargetX = 0;
      p.pullTargetY = 0;
      p.dockStretchT = 1;
      setIsDragging(false);

      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      if (p.isDragSelect) {
        p.suppressNextFabClick = true;
        const hitIdx = !cancelled
          ? resolveSlotFromPointer(e.clientX, e.clientY, true)
          : -1;
        const chosenIdx = p.currentDragSlot >= 0 ? p.currentDragSlot : hitIdx;
        setActionHoverSlot(-1, false);
        p.currentDragSlot = -1;
        p.isDragSelect = false;

        if (chosenIdx >= 0) {
          triggerActionCommit(chosenIdx);
        } else if (cancelled || Math.abs(e.clientX - p.fabStartX) > 32) {
          applyExpandedChange(false);
        }
      }
    };

    const handleFabClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const p = phys.current;
      if (p.suppressNextFabClick) {
        p.suppressNextFabClick = false;
        return;
      }
      applyExpandedChange(!expandedRef.current);
    };

    const renderSlot = (slotIdx: number) => {
      const item = safeItems[slotIdx];
      const action = safeActions[slotIdx];
      const isItemActive = item && slotIdx === activeSlotIndex;

      return (
        <div
          key={item?.id ?? `slot-${slotIdx}`}
          ref={(el) => {
            slotRefs.current[slotIdx] = el;
          }}
          className="relative flex w-full items-center justify-center"
          style={{ height: "var(--pill-h)" }}
        >
          {item && (
            <button
              ref={(el) => {
                navTabRefs.current[slotIdx] = el;
              }}
              type="button"
              disabled={item.disabled}
              tabIndex={isExpanded ? -1 : 0}
              aria-hidden={isExpanded}
              aria-label={item.label}
              aria-current={isItemActive ? "page" : undefined}
              onPointerDown={(e) => {
                if (expandedRef.current || item.disabled) return;
                const p = phys.current;
                p.idleDownSlot = slotIdx;
                p.idleStartX = e.clientX;
                p.scrubSlot = slotIdx;
                p.isScrubbingIdle = false;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore
                }
              }}
              onPointerMove={(e) => {
                const p = phys.current;
                if (p.idleDownSlot !== slotIdx) return;
                if (!p.isScrubbingIdle && Math.abs(e.clientX - p.idleStartX) > 6) {
                  p.isScrubbingIdle = true;
                  p.suppressIdleClick = true;
                  setIsScrubbing(true);
                }
                if (p.isScrubbingIdle) {
                  const hit = resolveSlotFromPointer(e.clientX, e.clientY, true);
                  if (hit >= 0 && hit !== p.scrubSlot) {
                    p.scrubSlot = hit;
                    selectIdleTab(hit, true, true);
                  }
                }
              }}
              onPointerUp={(e) => {
                const p = phys.current;
                if (p.idleDownSlot !== slotIdx) return;
                try {
                  if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                } catch {
                  // Ignore
                }
                p.idleDownSlot = -1;
                p.isScrubbingIdle = false;
                setIsScrubbing(false);
              }}
              onPointerCancel={(e) => {
                const p = phys.current;
                if (p.idleDownSlot !== slotIdx) return;
                try {
                  if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                } catch {
                  // Ignore
                }
                p.idleDownSlot = -1;
                p.isScrubbingIdle = false;
                setIsScrubbing(false);
              }}
              onClick={() => {
                if (expandedRef.current) return;
                const p = phys.current;
                if (p.suppressIdleClick) {
                  p.suppressIdleClick = false;
                  return;
                }
                selectIdleTab(slotIdx, true, true);
              }}
              className={cn(
                "group absolute inset-0 flex cursor-pointer select-none items-center justify-center rounded-full border-none bg-transparent outline-none transition-transform duration-200 hover:scale-[1.06] active:scale-[0.92] focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-foreground/35 disabled:cursor-not-allowed disabled:opacity-40",
                isExpanded ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
              )}
              style={{ transitionTimingFunction: "var(--ease-out)" }}
            >
              <span
                data-icon-wrap
                className="relative flex items-center justify-center will-change-transform"
              >
                {item.icon ? (
                  <span
                    className={cn(
                      "flex items-center justify-center transition-colors duration-200 [&_svg]:size-[var(--icon-size)]",
                      isItemActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {isItemActive && item.activeIcon ? item.activeIcon : item.icon}
                  </span>
                ) : (
                  <DefaultNavIcon id={item.id} active={Boolean(isItemActive)} />
                )}

                {item.badge ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute flex items-center justify-center rounded-full font-bold leading-none transition-transform duration-300",
                      typeof item.badge === "number" && item.badge > 0
                        ? "-right-[7px] -top-[5px] h-[14px] min-w-[14px] px-[3.5px] text-[9px]"
                        : "-right-[3px] -top-[2px] size-[7px]"
                    )}
                    style={{
                      backgroundColor: palette.badgeBg,
                      color: palette.badgeInk,
                      boxShadow: isItemActive
                        ? "0 0 0 1.8px var(--dock-well)"
                        : `0 0 0 1.8px var(--muted), 0 0 6px ${palette.ringCss}`,
                      transitionTimingFunction: "var(--spring-bounce)",
                    }}
                  >
                    {typeof item.badge === "number" && item.badge > 0
                      ? item.badge > 99
                        ? "99+"
                        : item.badge
                      : null}
                  </span>
                ) : null}
              </span>

              {showTooltips && !isExpanded && !isScrubbing && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[calc(100%+14px)] left-1/2 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-popover px-2.5 py-1 text-[11px] font-medium tracking-[0.01em] text-popover-foreground opacity-0 shadow-md ring-1 ring-border/60 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:block"
                >
                  {item.label}
                </span>
              )}
            </button>
          )}

          {action && (
            <button
              ref={(el) => {
                actionTabRefs.current[slotIdx] = el;
              }}
              type="button"
              disabled={action.disabled}
              tabIndex={isExpanded ? 0 : -1}
              aria-hidden={!isExpanded}
              aria-label={action.label}
              onPointerDown={() => {
                if (expandedRef.current) phys.current.pressedActionSlot = slotIdx;
              }}
              onPointerUp={() => {
                phys.current.pressedActionSlot = -1;
              }}
              onPointerCancel={() => {
                phys.current.pressedActionSlot = -1;
              }}
              onFocus={() => {
                if (expandedRef.current) setActionHoverSlot(slotIdx, false);
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!expandedRef.current) return;
                triggerActionCommit(slotIdx);
              }}
              className={cn(
                "group absolute inset-0 flex cursor-pointer select-none items-center justify-center rounded-full border-none bg-transparent outline-none focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-foreground/35 disabled:cursor-not-allowed disabled:opacity-40",
                isExpanded ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
              )}
            >
              <span
                ref={(el) => {
                  actionIconWrapRefs.current[slotIdx] = el;
                }}
                className="relative flex items-center justify-center will-change-transform"
              >
                {action.icon ? (
                  <span
                    className="flex items-center justify-center [&_svg]:size-[var(--icon-size)]"
                    style={{ color: palette.ink }}
                  >
                    {action.icon}
                  </span>
                ) : (
                  <DefaultActionIcon id={action.id} uid={uid} ink={palette.ink} />
                )}
              </span>

              {showTooltips && isExpanded && !isDragging && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[calc(100%+14px)] left-1/2 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-popover px-2.5 py-1 text-[11px] font-medium tracking-[0.01em] text-popover-foreground opacity-0 shadow-md ring-1 ring-border/60 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:block"
                >
                  {action.label}
                </span>
              )}
            </button>
          )}
        </div>
      );
    };

    const dockStyle: React.CSSProperties = {
      ...COMPONENT_THEME,
      ...SIZE_TOKENS[resolvedSize],
      height: "var(--dock-h)",
      borderWidth: "var(--dock-border)",
      paddingLeft: "var(--dock-pad-x)",
      paddingRight: "var(--dock-pad-x)",
      boxShadow: isExpanded
        ? palette.shadowExp
        : "0 20px 44px -12px rgba(10, 14, 18, 0.14), 0 6px 16px -6px rgba(10, 14, 18, 0.06), inset 0 1.5px 4px rgba(18, 22, 28, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.18)",
      ...style,
    };

    const dockWrapper = (
      <div
        className={cn(
          "relative flex items-center justify-center [perspective:860px]",
          position === "fixed" && "pointer-events-auto",
          wrapperClassName
        )}
        style={{
          ...SIZE_TOKENS[resolvedSize],
          width: "min(var(--dock-w), calc(100vw - 24px))",
        }}
      >
        {/* Real-Time Tabletop Caustic Reflection */}
        <div
          ref={floorCausticRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[52%] z-[1] h-[calc(var(--dock-h)*0.92)] w-[38%] -translate-x-1/2 rounded-full opacity-40 blur-[20px] will-change-transform dark:opacity-65"
          style={{ background: palette.causticCss }}
        />

        {/* Expanding Commit Shockwave Ring */}
        <div
          ref={pulseRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] scale-[0.96] rounded-full opacity-0"
          style={{
            border: `1.5px solid ${palette.ringCss}`,
            boxShadow: `0 0 22px ${palette.ringCss}`,
          }}
        />

        {/* Outer Porcelain / Obsidian Pill Shell */}
        <section
          ref={setMergedRef}
          data-state={isExpanded ? "expanded" : "collapsed"}
          data-size={resolvedSize}
          aria-label={props["aria-label"] ?? "Навигация"}
          className={cn(dockVariants({ size: resolvedSize }), className)}
          style={dockStyle}
          onPointerMove={handleDockPointerMove}
          onPointerLeave={handleDockPointerLeave}
          onWheel={handleDockWheel}
          onKeyDown={handleDockKeyDown}
          {...props}
        >
          {/* Inner Clipping Chamber */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-full"
          >
            {/* Dual-Edge Spring Fluid Active Well */}
            <div
              ref={activeWellRef}
              className={cn(
                "absolute left-0 top-1/2 z-[2] w-[66px] rounded-full bg-[var(--dock-well)] will-change-transform transition-opacity duration-200",
                isExpanded ? "opacity-0" : "opacity-100"
              )}
              style={{
                height: "var(--pill-h)",
                transform: "translate3d(6.5px, -50%, 0)",
                boxShadow:
                  "0 7px 16px -5px rgba(0, 0, 0, 0.14), 0 2px 5px -1px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.35)",
              }}
            >
              {/* Subsurface Fluid Transmission Glow when crossing center lens */}
              <div
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: palette.tintCss,
                  opacity: "calc(var(--bridge-overlap, 0) * 0.8)" as unknown as number,
                }}
              />
            </div>

            {/* Live WebGL GLSL Fluid Shader Canvas */}
            <canvas
              ref={fluidCanvasRef}
              className={cn(
                "pointer-events-none absolute inset-0 z-[3] block size-full",
                !hasWebGL && "hidden"
              )}
            />

            {/* CSS Gradient Fallback (if WebGL unavailable) */}
            {!hasWebGL && (
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 z-[3] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500"
                style={{
                  width: isExpanded ? "calc(100% + 4px)" : "var(--fab-w)",
                  height: isExpanded ? "calc(100% + 4px)" : "var(--pill-h)",
                  background: palette.fallbackCss,
                  boxShadow:
                    `0 6px 20px ${palette.ringCss}, inset 0 0 11px 4px rgba(255, 255, 255, 0.82)`,
                  transitionTimingFunction: "var(--spring-bounce)",
                }}
              />
            )}

            {/* Tactile Micro-Grain Overlay */}
            <div
              className="pointer-events-none absolute inset-0 z-[4] opacity-[0.025] mix-blend-overlay"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='dn'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23dn)' opacity='1'/%3E%3C/svg%3E\")",
                backgroundSize: "120px 120px",
              }}
            />

            {/* Sliding Frosted Hover Pill (Expanded Quick-Action State) */}
            <div
              ref={actionHoverPillRef}
              className="pointer-events-none absolute left-0 top-1/2 z-[5] w-[66px] rounded-full will-change-transform"
              style={{
                height: "var(--pill-h)",
                transform: "translate3d(6.5px, -50%, 0)",
                transition:
                  "transform 0.28s var(--ease-out), width 0.24s var(--ease-out)",
              }}
            >
              <div
                ref={actionHoverBodyRef}
                className="size-full rounded-full backdrop-blur-[4px] will-change-transform"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.36)",
                  boxShadow:
                    "0 5px 14px -5px rgba(0, 0, 0, 0.14), inset 0 1px 1px rgba(255, 255, 255, 0.88)",
                  opacity: 0,
                  transform: "scale(0.88)",
                  transition:
                    "opacity 0.16s ease, transform 0.24s var(--ease-out), background-color 0.16s ease",
                }}
              />
            </div>

            {/* Inner Recessed Shell Bevel */}
            <div
              className="pointer-events-none absolute inset-0 z-[6] rounded-full"
              style={{
                boxShadow:
                  "inset 0 1.5px 5px rgba(0, 0, 0, 0.04), inset 0 -1px 2px rgba(255, 255, 255, 0.28)",
              }}
            />
          </div>

          {/* 5-Column Symmetric Navigation Grid */}
          <nav
            ref={navRowRef}
            aria-label="Разделы"
            className="relative z-[9] grid size-full touch-none items-center justify-items-center"
            style={{
              gridTemplateColumns: "1fr 1fr var(--fab-col) 1fr 1fr",
              gap: "var(--dock-gap)",
            }}
          >
            {renderSlot(0)}
            {renderSlot(1)}

            {/* Center Interactive Trigger (+ <-> Solid Sculpted White Glass × Pill) */}
            <button
              ref={fabBtnRef}
              type="button"
              aria-label={isExpanded ? "Закрыть быстрые действия" : "Быстрые действия"}
              aria-expanded={isExpanded}
              aria-haspopup="menu"
              onPointerDown={handleFabPointerDown}
              onPointerMove={handleFabPointerMove}
              onPointerUp={(e) => finishFabPointer(e, false)}
              onPointerCancel={(e) => finishFabPointer(e, true)}
              onClick={handleFabClick}
              className="group relative z-[6] flex cursor-pointer touch-none select-none items-center justify-center rounded-full border-none bg-transparent p-0 outline-none focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-foreground/35"
              style={{ width: "var(--fab-w)", height: "var(--pill-h)" }}
            >
              {/* Sculpted Floating White Pill */}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 z-[1] block rounded-full will-change-transform",
                  isExpanded ? "scale-100 opacity-100" : "scale-[0.38] opacity-0"
                )}
                style={{
                  transition: isExpanded
                    ? "opacity 0.2s ease 0.03s, transform 0.62s var(--spring-bounce) 0.03s"
                    : "opacity 0.16s ease, transform 0.22s var(--ease-out)",
                }}
              >
                <span
                  ref={fabWhiteBodyRef}
                  className={cn(
                    "relative block size-full rounded-full will-change-transform transition-transform duration-200",
                    isExpanded &&
                      "group-hover:scale-[1.045] group-active:scale-x-[1.06] group-active:scale-y-[0.91]"
                  )}
                  style={{ transitionTimingFunction: "var(--ease-out)" }}
                >
                  <span
                    className="absolute -inset-[2px] block rounded-full blur-[7px]"
                    style={{
                      background:
                        "radial-gradient(ellipse 92% 88% at 50% 52%, rgba(255,255,255,0.92) 0%, rgba(242,255,224,0.48) 56%, rgba(255,255,255,0) 100%)",
                    }}
                  />
                  <span
                    className="relative block size-full overflow-hidden rounded-full"
                    style={{
                      background:
                        "radial-gradient(ellipse 76% 84% at 50% 38%, #ffffff 0%, rgba(255,255,255,0.97) 56%, rgba(240,253,226,0.9) 100%), linear-gradient(180deg, #ffffff 0%, #f8fdf2 62%, #eaf8da 100%)",
                      boxShadow: `0 10px 22px -6px rgba(${palette.whiteDropRgb}, 0.26), 0 2px 8px -2px rgba(${palette.whiteDropRgb}, 0.14), 0 0 14px rgba(255,255,255,0.85), inset 0 1.5px 2px #ffffff, inset 0 -3px 6px ${palette.whiteRimTint}, inset 0 0 0 1.25px rgba(255,255,255,0.98)`,
                    }}
                  />
                </span>
              </span>

              <span
                ref={fabPlusWrapRef}
                className="relative z-[2] flex items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={cn(
                    "fill-none stroke-[2.3] will-change-transform transition-transform duration-700",
                    isExpanded ? "rotate-[405deg]" : "rotate-0"
                  )}
                  style={{
                    width: "var(--fab-icon-size)",
                    height: "var(--fab-icon-size)",
                    stroke: "#050703",
                    strokeLinecap: "round",
                    transitionTimingFunction: "var(--spring-rot)",
                  }}
                >
                  <line x1="12" y1="4.5" x2="12" y2="19.5" />
                  <line x1="4.5" y1="12" x2="19.5" y2="12" />
                </svg>
              </span>
            </button>

            {renderSlot(2)}
            {renderSlot(3)}
          </nav>
        </section>
      </div>
    );

    if (position === "fixed") {
      return (
        <div
          className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-3"
          style={{ bottom: "max(22px, env(safe-area-inset-bottom, 0px))" }}
        >
          {dockWrapper}
        </div>
      );
    }

    return dockWrapper;
  }
);

FloatingLiquidDock.displayName = "FloatingLiquidDock";

export default FloatingLiquidDock;
