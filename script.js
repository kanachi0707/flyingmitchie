import * as THREE from "./vendor/three.module.js";
import { loadBests, STORAGE_KEY } from "./best-scores.js";
import { usesMobileLayout } from "./device-mode.js?v=2.1.8";
import { setupGamepad } from "./gamepad.js?v=2.1.21";
import { setupResultShare } from "./result-share.js?v=2.1.14";
import { setupHonors } from "./ocean-honors.js?v=2.1.17";
import { createMitchie } from "./mitchie.js?v=2.0.10";
import { createOcean, goalLabel } from "./ocean.js?v=2.1.19";
import { createOceanResolution } from "./ocean-resolution.js?v=2.1.4";
import { createOceanSfx } from "./ocean-sfx.js?v=2.1.4";
import { honorsForRun, isMilestone, rankForRun, RING_COUNT } from "./ocean-run.js?v=2.1.16";
import { createClassicBgm, prepareBgm } from "./classic-bgm.js?v=2.1.3";
import { createSpaceDebris } from "./space-debris.js";
import { createClassicScenery } from "./classic-scenery.js";

(function () {
  try {
    window.__penguinReady = true;
    window.__bundleReadyStage = "boot";

  const SETTINGS_KEY = "flying-micchi-settings-v2";
  const SETTINGS_VERSION = 2;
  const ASSET_VERSION = "2.0";
  const PLAYER_Z = 8.4;
  const TRACK_HALF_WIDTH = 6;
  const TRACK_TOP = 4.2;
  const TRACK_BOTTOM = -3.4;
  const GATE_SPACING = 22;
  const GATE_COUNT = 9;
  const GATE_MARGIN = 0.55;
  const GATE_HOLE_COMPENSATION = 8.4 / 9.4;
  const ASSET_LOAD_TIMEOUT_MS = 5000;
  const PENGUIN_BASE_SCALE = 0.5;
  const PENGUIN_SCALE = PENGUIN_BASE_SCALE * 0.8;
  const PLAYER_HITBOX_BASE = {
    left: 0.58,
    right: 0.58,
    top: 2.12,
    bottom: 0.1
  };
  const PLAYER_HITBOX_SCALE = PENGUIN_SCALE / PENGUIN_BASE_SCALE;
  const PLAYER_HITBOX = {
    left: PLAYER_HITBOX_BASE.left * PLAYER_HITBOX_SCALE,
    right: PLAYER_HITBOX_BASE.right * PLAYER_HITBOX_SCALE,
    top: PLAYER_HITBOX_BASE.top * PLAYER_HITBOX_SCALE,
    bottom: PLAYER_HITBOX_BASE.bottom * PLAYER_HITBOX_SCALE
  };

  function assetUrl(path) {
    return `${path}?v=${ASSET_VERSION}`;
  }

  const THEMES = {
    sky: {
      key: "sky",
      label: "鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｩ鬮ｯ蜈ｷ・ｽ・ｹ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ",
      bodyStage: "sky",
      sceneColor: 0x0b4ea8,
      fogNear: 22,
      fogFar: 132,
      ambientIntensity: 1.22,
      hemiSky: 0x5cb8ff,
      hemiGround: 0x082b62,
      pointColor: 0x7fd9ff,
      gateStyle: "acrylic",
      gateColor: 0xf7ffff,
      gateEmissive: 0x8ce8ff,
      gatePanelTop: "#f7fdff",
      gatePanelBottom: "#92bed7",
      gateFrame: "#d8f5ff",
      gateTrim: "#8fe8ff",
      ringInnerColor: "#ffd9ee",
      ringOuterColor: "#ff2f93",
      ringGlowColor: 0xff6db1,
      gateSurfaceOpacity: 0.2,
      gateTrimOpacity: 0.96,
      gateEmissiveIntensity: 0.2,
      gateRoughness: 0.04,
      gateMetalness: 0.02,
      accentColor: 0x5bd3ff,
      lineColor: 0xa6e6ff,
      railColor: 0xe7fbff,
      burstColor: 0x9ceaff,
      runwayColor: 0x7fd7ff,
      trailColor: 0xf7fdff,
      bonusColor: 0xfff2a8,
      metaColor: "#0f5bc2"
    },
    sea: {
      key: "sea",
      label: "鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｮ鬯ｮ・ｮ隲幢ｽｶ繝ｻ・ｽ繝ｻ・｣驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｬ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ",
      bodyStage: "sea",
      sceneColor: 0x083861,
      fogNear: 20,
      fogFar: 122,
      ambientIntensity: 1.12,
      hemiSky: 0x49d8ff,
      hemiGround: 0x041727,
      pointColor: 0x38f0ff,
      gateStyle: "acrylic",
      gateColor: 0x7af8ff,
      gateEmissive: 0x10c4de,
      gatePanelTop: "#6ff4ff",
      gatePanelBottom: "#103e5a",
      gateFrame: "#bdfdff",
      gateTrim: "#6ef7ff",
      ringInnerColor: "#dff8ff",
      ringOuterColor: "#2fb8f6",
      ringGlowColor: 0x6de6ff,
      gateSurfaceOpacity: 0.18,
      gateTrimOpacity: 0.94,
      gateEmissiveIntensity: 0.26,
      gateRoughness: 0.05,
      gateMetalness: 0.03,
      accentColor: 0x74f6ff,
      lineColor: 0x54d9ff,
      railColor: 0xaefcff,
      burstColor: 0x59eeff,
      runwayColor: 0x0fa6d2,
      trailColor: 0xb6ffff,
      bonusColor: 0xfff4bf,
      metaColor: "#0f7dc9"
    },
    space: {
      key: "space",
      label: "\u5b87\u5b99",
      bodyStage: "space",
      sceneColor: 0x040814,
      fogNear: 18,
      fogFar: 120,
      ambientIntensity: 1.04,
      hemiSky: 0xa67dff,
      hemiGround: 0x050811,
      pointColor: 0xc17dff,
      gateStyle: "lux-metal",
      gateColor: 0x8fdfff,
      gateEmissive: 0xa347ff,
      gatePanelTop: "#29335e",
      gatePanelBottom: "#090d1d",
      gateFrame: "#d8bb72",
      gateTrim: "#ffe29a",
      ringInnerColor: "#eee4ff",
      ringOuterColor: "#9466ff",
      ringGlowColor: 0xc18bff,
      gateSurfaceOpacity: 1,
      gateTrimOpacity: 0.94,
      gateEmissiveIntensity: 0.42,
      gateRoughness: 0.22,
      gateMetalness: 0.58,
      accentColor: 0xffffff,
      lineColor: 0x7ae1ff,
      railColor: 0xc89cff,
      burstColor: 0xca83ff,
      runwayColor: 0x21053d,
      trailColor: 0xecc8ff,
      bonusColor: 0xfff4bf,
      metaColor: "#121830"
    },
    city: {
      key: "city",
      label: "\u8857",
      bodyStage: "city",
      sceneColor: 0x5d2b3b,
      fogNear: 20,
      fogFar: 126,
      ambientIntensity: 1.08,
      hemiSky: 0xffb179,
      hemiGround: 0x24161d,
      pointColor: 0x8aff9a,
      gateStyle: "lux-metal",
      gateColor: 0xb8ff73,
      gateEmissive: 0x52d86d,
      gatePanelTop: "#395846",
      gatePanelBottom: "#16251c",
      gateFrame: "#d6c17e",
      gateTrim: "#86f29b",
      ringInnerColor: "#ebffd9",
      ringOuterColor: "#fff200",
      ringGlowColor: 0xfff36a,
      gateSurfaceOpacity: 1,
      gateTrimOpacity: 0.94,
      gateEmissiveIntensity: 0.42,
      gateRoughness: 0.22,
      gateMetalness: 0.58,
      accentColor: 0xe4ff9c,
      lineColor: 0x49f09f,
      railColor: 0x9fffd1,
      burstColor: 0xb6ff80,
      runwayColor: 0x10311b,
      trailColor: 0xd5ffab,
      bonusColor: 0xfff4bf,
      metaColor: "#163824"
    }
  };
  const SOUNDTRACKS = {
    sky: { key: "sky", src: assetUrl("./assets/rebirth-8bit-remix.mp3") },
    sea: { key: "sea", src: assetUrl("./assets/ramune-8bit.mp3") },
    space: { key: "space", src: assetUrl("./assets/shooting-star-8bit.mp3") },
    city: { key: "city", src: assetUrl("./assets/take-the-stage-8bit.mp3") },
    ocean: { key: "ocean", src: assetUrl("./assets/nanairo-celebration-8bit.mp3") }
  };
  const DEFAULT_CITY_TRACK_KEY = "city";
  const MUSIC_TRACK_META = {
    sky: { order: "01", title: "空 BGM", subtitle: "Rebirth (8bit Remix)" },
    sea: { order: "02", title: "海 BGM", subtitle: "ラムネ (8bit Remix)" },
    space: { order: "03", title: "宇宙 BGM", subtitle: "Shooting Star (8bit Remix)" },
    city: { order: "04", title: "街 BGM", subtitle: "Take the stage (8bit Remix)" },
    clear: { order: "05", title: "クリア BGM", subtitle: "Game Cleared" },
    failed: { order: "06", title: "ゲームオーバー BGM", subtitle: "Game Failed" },
    ocean: { order: "07", title: "OCEAN RUSH", subtitle: "七色セレブレーション (8bit)" }
  };

  const MODES = {
    ocean: { key: "ocean", theme: "sea", speedStart: 32 },
    sky: {
      key: "sky",
      label: "鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｩ鬮ｯ蜈ｷ・ｽ・ｹ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ",
      difficulty: "\u521d\u7d1a",
      theme: "sky",
      targetRings: 100,
      speedStart: 15,
      speedStep: 0,
      maxSpeed: 25,
      gapStartScale: 2.2,
      gapStep: 0.1,
      gapStepEvery: 10,
      gapMinScale: 1.8,
      summary: "鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｾ鬯ｯ・ｮ繝ｻ・ｮ髣包ｽｵ隴擾ｽｴ郢晢ｽｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｦ鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ鬮ｫ・ｲ陝ｶ謇假ｽｽ・ｺ繝ｻ・･髫ｲ・ｰ繝ｻ・ｧ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ鬮ｫ・ｶ陷ｴ繝ｻ・ｽ・ｽ繝ｻ・ｸ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｳ鬯ｯ・ｩ陝ｷ・｢繝ｻ・ｽ繝ｻ・｢鬮ｫ・ｴ髮懶ｽ｣繝ｻ・ｽ繝ｻ・｢驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ/ 100 WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢",
      detail: "100 WALL 鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢"
    },
    sea: {
      key: "sea",
      label: "鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｮ鬯ｮ・ｮ隲幢ｽｶ繝ｻ・ｽ繝ｻ・｣驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｬ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ",
      difficulty: "\u4e2d\u7d1a",
      theme: "sea",
      targetRings: 150,
      speedStart: 15,
      speedStep: 0.1,
      maxSpeed: 30,
      gapStartScale: 2,
      gapStep: 0.075,
      gapStepEvery: 10,
      gapMinScale: 1.7,
      summary: "鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｮ・ｯ雋・ｽｷ隴ｯ竏壹・繝ｻ・ｽ郢晢ｽｻ繝ｻ・｡鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ鬯ｮ・ｯ繝ｻ・ｷ郢晢ｽｻ繝ｻ・･鬮ｫ・ｰ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｾ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｲ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・･鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｮ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｴ鬩包ｽｶ隰ｫ・ｾ繝ｻ・ｽ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｶ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｫ0.1鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ鬯ｮ・｣髮具ｽｻ繝ｻ・ｽ繝ｻ・ｨ鬮ｯ讓奇ｽｻ繧托ｽｽ・ｽ繝ｻ・ｲ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｣鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｾ鬯ｯ・ｩ陝ｷ・｢繝ｻ・ｽ繝ｻ・｢鬮ｫ・ｴ髮懶ｽ｣繝ｻ・ｽ繝ｻ・｢驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ/ 150 WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢",
      detail: "150 WALL 鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢"
    },
    space: {
      key: "space",
      label: "\u5b87\u5b99",
      difficulty: "\u4e0a\u7d1a",
      theme: "space",
      targetRings: 200,
      speedStart: 15,
      speedStep: 0.1,
      maxSpeed: 40,
      gapStartScale: 2,
      gapStep: 0.1,
      gapStepEvery: 10,
      gapMinScale: 1.6,
      summary: "鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｮ・ｯ雋・ｽｷ隴ｯ竏壹・繝ｻ・ｽ郢晢ｽｻ繝ｻ・｡鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ鬯ｮ・ｯ繝ｻ・ｷ郢晢ｽｻ繝ｻ・･鬮ｫ・ｰ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｾ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｲ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・･鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｮ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｴ鬩包ｽｶ隰ｫ・ｾ繝ｻ・ｽ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｶ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｫ0.1鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ鬯ｮ・｣髮具ｽｻ繝ｻ・ｽ繝ｻ・ｨ鬮ｯ讓奇ｽｻ繧托ｽｽ・ｽ繝ｻ・ｲ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｣鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｾ鬯ｯ・ｩ陝ｷ・｢繝ｻ・ｽ繝ｻ・｢鬮ｫ・ｴ髮懶ｽ｣繝ｻ・ｽ繝ｻ・｢驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ/ 200 WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢",
      detail: "200 WALL 鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢"
    },
    city: {
      key: "city",
      label: "\u8857",
      difficulty: "Score Attack",
      theme: "city",
      targetRings: Number.POSITIVE_INFINITY,
      speedStart: 15,
      speedStep: 0.1,
      maxSpeed: 50,
      gapStartScale: 1.8,
      gapStep: 0.05,
      gapStepEvery: 20,
      gapMinScale: 1.55,
      summary: "鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｮ・ｯ雋・ｽｷ隴ｯ竏壹・繝ｻ・ｽ郢晢ｽｻ繝ｻ・｡鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ鬯ｮ・ｯ繝ｻ・ｷ郢晢ｽｻ繝ｻ・･鬮ｫ・ｰ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｾ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｲ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・･鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｮ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｴ鬩包ｽｶ隰ｫ・ｾ繝ｻ・ｽ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｶ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｫ0.1鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ鬯ｮ・｣髮具ｽｻ繝ｻ・ｽ繝ｻ・ｨ鬮ｯ讓奇ｽｻ繧托ｽｽ・ｽ繝ｻ・ｲ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｣鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｾ鬯ｯ・ｩ陝ｷ・｢繝ｻ・ｽ繝ｻ・｢鬮ｫ・ｴ髮懶ｽ｣繝ｻ・ｽ繝ｻ・｢驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ/ 鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｳ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ髯ｷ・ｿ鬮｢ﾂ繝ｻ・ｾ陷会ｽｱ郢晢ｽｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｳ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ鬮ｯ・ｷ繝ｻ・ｿ髯ｷ・ｴ郢晢ｽｻ繝ｻ・ｽ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｨ鬮ｫ・ｰ陞滂ｽｲ繝ｻ・ｽ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｹ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｹ",
      detail: "20 WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｮ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｴ鬩包ｽｶ隰ｫ・ｾ繝ｻ・ｽ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｶ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｫ鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｴ鬯ｮ・｣陋ｹ繝ｻ・ｽ・ｽ繝ｻ・ｳ鬯ｩ諤憺●繝ｻ・ｽ繝ｻ・ｫ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ/ 鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｳ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ髯ｷ・ｿ鬮｢ﾂ繝ｻ・ｾ陷会ｽｱ郢晢ｽｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｳ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ鬮ｯ・ｷ繝ｻ・ｿ髯ｷ・ｴ郢晢ｽｻ繝ｻ・ｽ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｨ鬮ｫ・ｰ陞滂ｽｲ繝ｻ・ｽ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｹ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｹ",
      bonusEvery: 20,
      bonusValue: 10
    }
  };

  const MODE_DISPLAY_NAMES = {
    sky: "\u7a7a",
    sea: "\u6d77",
    space: "\u5b87\u5b99",
    city: "\u8857"
  };

  THEMES.sky.label = "\u7a7a";
  THEMES.sea.label = "\u6d77";

  MODES.sky.label = "\u7a7a";
  MODES.sky.summary = "\u901f\u5ea6\u56fa\u5b9a / 100 WALL";
  MODES.sky.detail = "100 WALL";

  MODES.sea.label = "\u6d77";
  MODES.sea.summary = "\u6210\u529f\u3054\u3068\u306b\u52a0\u901f / 150 WALL";
  MODES.sea.detail = "150 WALL";

  MODES.space.summary = "\u6210\u529f\u3054\u3068\u306b\u52a0\u901f / 200 WALL";
  MODES.space.detail = "200 WALL";

  MODES.city.summary = "\u30b9\u30b3\u30a2\u30a2\u30bf\u30c3\u30af / ENDLESS";
  MODES.city.detail = "ENDLESS";

  const viewportFrame = document.querySelector("#viewportFrame");
  const openingLoading = document.querySelector("#openingLoading");
  const sceneRoot = document.querySelector("#sceneRoot");
  const introScreen = document.querySelector("#introScreen");
  const musicScreen = document.querySelector("#musicScreen");
  const selectScreen = document.querySelector("#selectScreen");
  const resultScreen = document.querySelector("#resultScreen");
  const scoreHud = document.querySelector("#scoreHud");
  const wallValue = document.querySelector("#wallValue");
  const missValue = document.querySelector("#missValue");
  const scoreValue = document.querySelector("#scoreValue");
  const timeHud = document.querySelector("#timeHud");
  const timeValue = document.querySelector("#timeValue");
  const lifeHud = document.querySelector("#lifeHud");
  const lifeTokens = [...document.querySelectorAll("[data-life-index]")];
  const soundButton = document.querySelector("#soundButton");
  const resultTopHomeButton = document.querySelector("#resultTopHomeButton");
  const gameModeButton = document.querySelector("#gameModeButton");
  const oceanButton = document.querySelector("#oceanButton");
  const oceanLoading = document.querySelector("#oceanLoading");
  const loadingBar = oceanLoading.querySelector("progress");
  const loadingPercent = document.querySelector("#loadingPercent");
  const loadingStep = document.querySelector("#loadingStep");
  oceanLoading.addEventListener("cancel", event => event.preventDefault());
  const oceanHud = document.querySelector("#oceanHud");
  const rushTime = document.querySelector("#rushTime");
  const pauseButton = document.querySelector("#pauseButton");
  const pauseDialog = document.querySelector("#pauseDialog");
  const pauseMenu = document.querySelector("#pauseMenu");
  const pauseConfirm = document.querySelector("#pauseConfirm");
  const pauseTitle = document.querySelector("#pauseTitle");
  const resumeButton = document.querySelector("#resumeButton");
  const restartButton = document.querySelector("#restartButton");
  const quitButton = document.querySelector("#quitButton");
  const cancelPauseAction = document.querySelector("#cancelPauseAction");
  const confirmPauseAction = document.querySelector("#confirmPauseAction");
  document.querySelector("#oceanGoal").textContent = goalLabel;
  const resultMissLabel = document.querySelector("#resultMissLabel");
  const musicModeButton = document.querySelector("#musicModeButton");
  const howToPlayButton = document.querySelector("#howToPlayButton");
  const howToPlayModal = document.querySelector("#howToPlayModal");
  const howToPlayCloseButton = document.querySelector("#howToPlayCloseButton");
  const howToPlayBackdrop = document.querySelector(".title-howto-backdrop");
  const musicStopButton = document.querySelector("#musicStopButton");
  const musicPrevButton = document.querySelector("#musicPrevButton");
  const musicNextButton = document.querySelector("#musicNextButton");
  const musicPlayButton = document.querySelector("#musicPlayButton");
  const musicShuffleButton = document.querySelector("#musicShuffleButton");
  const musicRepeatButton = document.querySelector("#musicRepeatButton");
  const musicBackButton = document.querySelector("#musicBackButton");
  const titleButton = document.querySelector("#titleButton");
  const retryButton = document.querySelector("#retryButton");
  const selectButton = document.querySelector("#selectButton");
  const homeButton = document.querySelector("#homeButton");
  const cityTrackButtons = [...document.querySelectorAll("[data-city-track]")];
  const musicTrackGrid = document.querySelector(".music-track-grid");
  window.__bundleReadyStage = "dom";
  const musicTrackButtons = Object.entries(MUSIC_TRACK_META).map(([key, meta]) => {
    const button = document.createElement("button");
    button.className = "music-track-button";
    button.type = "button";
    button.dataset.previewTrack = key;
    button.innerHTML = `
      <span class="music-track-order">${meta.order}</span>
      <span class="music-track-meta">
        <strong>${meta.title}</strong>
        <em>${meta.subtitle}</em>
      </span>
    `;
    musicTrackGrid.append(button);
    return button;
  });
  const resultBadge = document.querySelector("#resultBadge");
  const showHonors = setupHonors(document.querySelector("#rushHonors"));
  const resultTitle = document.querySelector("#resultTitle");
  const resultLead = document.querySelector("#resultLead");
  const resultScore = document.querySelector("#resultScore");
  const resultBest = document.querySelector("#resultBest");
  const resultBestLabel = document.querySelector("#resultBestLabel");
  const resultBestCombo = document.querySelector("#resultBestCombo");
  const resultBestTime = document.querySelector("#resultBestTime");
  const resultTime = document.querySelector("#resultTime");
  const resultMiss = document.querySelector("#resultMiss");
  const messageBar = document.querySelector("#messageBar");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const modeButtons = [...document.querySelectorAll("[data-mode]")];
  const bestNodes = {
    sky: document.querySelector("#best-sky"),
    sea: document.querySelector("#best-sea"),
    space: document.querySelector("#best-space"),
    city: document.querySelector("#best-city")
  };

  const pointer = { x: 0, y: 0 };
  const keyboard = new Set();
  const gates = [];
  const stageGroups = {};
  const burstPool = [];
  const lineMaterials = [];
  const railMaterials = [];
  window.__bundleReadyStage = "audio-setup";

  function createAudioElement(src = "") {
    let audio;
    try {
      audio = typeof Audio === "function" ? new Audio() : document.createElement("audio");
    } catch {
      audio = document.createElement("audio");
    }
    if (src) {
      audio.src = src;
    }
    return audio;
  }

  const bgm = createAudioElement();
  const loopBgm = createClassicBgm();
  const oceanSfx = createOceanSfx();
  const clearBgm = createAudioElement(assetUrl("./assets/game-clear-8bit.mp3"));
  const failedBgm = createAudioElement(assetUrl("./assets/game-failed-8bit.mp3"));
  const sfxTracks = {
    clear: createAudioElement(assetUrl("./assets/sfx-ring.mp3")),
    hit: createAudioElement(assetUrl("./assets/sfx-hit.mp3")),
    bonus: createAudioElement(assetUrl("./assets/sfx-bonus.mp3"))
  };
  let activeBgmTrackKey = "";
  let resultBgmUnlocked = false;
  let sfxUnlocked = false;

  let renderer;
  let ocean;
  let oceanResolution;
  const renderSize = new THREE.Vector2();
  let scene;
  let camera;
  let ambientLight;
  let hemiLight;
  let sceneGroup;
  let runway;
  let player;
  let mitchie;
  let trailMesh;
  let trailMaterial;
  let windGroup;
  let tunnelLines;
  let starField;
  let gateMaterial;
  let gateTrimMaterial;
  let gateRingMaterial;
  let gateAccentMaterial;
  let bonusSlotMaterial;
  let bonusStarMaterial;
  let burstMaterial;
  let initialized = false;
  let ensureScenePromise = null;
  let startModePromise = null;
  let gameModeLoadPromise = null;
  let cloudTexturesPromise;
  let mountainTexturesPromise;
  let seaDecorationTexturesPromise;
  let spaceDecorationTexturesPromise;
  let cityDecorationTexturesPromise;
  let saturnRingTexture;
  let gateRingAlphaTexture;
  const gateSurfaceTextures = new Map();
  const gateTrimTextures = new Map();
  const gateRingColorTextures = new Map();
  let audioContext;

  const settings = loadSettings();
  window.__bundleReadyStage = "state";
  const state = {
    bests: loadBests(),
    deviceMode: detectDeviceMode(),
    screen: "intro",
    running: false,
    paused: false,
    modeKey: "sky",
    previewModeKey: "sky",
    score: 0,
    missCount: 0,
    ringsCleared: 0,
    runElapsed: 0,
    hitsRemaining: 2,
    nextRingNumber: 1,
    speed: 15,
    speedProgress: 0,
    targetX: 0,
    targetY: 0.1,
    touchActive: false,
    touchStartClientX: 0,
    touchStartClientY: 0,
    touchStartTargetX: 0,
    touchStartTargetY: 0,
    playerVelocityX: 0,
    playerVelocityY: 0,
    hitFlashTime: 0,
    shake: 0,
    time: 0,
    lastFrame: performance.now(),
    soundEnabled: settings.soundEnabled,
    cityTrackKey: settings.cityTrackKey,
    musicTrackKey: "sky",
    musicPreviewPlaying: false,
    musicShuffle: false,
    musicAutoPlay: false,
    musicRepeat: false,
    musicRepeatOne: false,
    musicHistory: [],
    musicHistoryIndex: -1,
    musicShuffleBag: [],
    resultOutcome: "failed",
    resultTitle: "",
    resultLead: ""
  };

  bgm.preload = "auto";
  bgm.loop = true;
  bgm.volume = 0.46;
  clearBgm.loop = true;
  clearBgm.preload = "auto";
  clearBgm.volume = 0.5;
  failedBgm.loop = true;
  failedBgm.preload = "auto";
  failedBgm.volume = 0.5;
  Object.values(sfxTracks).forEach((track) => {
    track.preload = "auto";
    track.loop = false;
    track.playsInline = true;
  });
  sfxTracks.clear.volume = 0.56;
  sfxTracks.hit.volume = 0.62;
  sfxTracks.bonus.volume = 0.66;
  window.__bundleReadyStage = "audio";

  if (scoreValue) {
    scoreValue.textContent = "0";
  }
  syncUi();
  window.__bundleReadyStage = "ui";

  function formatElapsedTime(seconds, precise = false) {
    const ms = Math.max(0, Math.round(seconds * 1000));
    const wholeSeconds = precise ? Math.floor(ms / 1000) : Math.max(0, Math.floor(seconds));
    const totalMinutes = Math.floor(wholeSeconds / 60);
    const minutes = String(precise ? totalMinutes : totalMinutes % 60).padStart(2, "0");
    const secs = String(wholeSeconds % 60).padStart(2, "0");
    if (precise) return `${minutes}:${secs}.${String(ms % 1000).padStart(3, "0")}`;
    const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    return `${hours}:${minutes}:${secs}`;
  }

  function detectDeviceMode() {
    let coarse = false;
    try {
      coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    } catch {
      coarse = false;
    }
    if (usesMobileLayout(navigator, coarse)) {
      return {
        key: "touch",
        badge: "AUTO: MOBILE TOUCH",
        intro: "\u753b\u9762\u3092\u30bf\u30c3\u30c1",
        controls: "\u64cd\u4f5c: \u753b\u9762\u3092\u306a\u305e\u3063\u3066\u79fb\u52d5\u3002\u7a7a\u3044\u3066\u3044\u308b\u30b3\u30fc\u30b9\u3092\u901a\u3063\u3066\u9032\u307f\u307e\u3059\u3002",
      };
    }

    return {
      key: "desktop",
      badge: "AUTO: DESKTOP",
      intro: "\u30dc\u30bf\u30f3\u3092\u30af\u30ea\u30c3\u30af",
      controls: "\u64cd\u4f5c: \u30de\u30a6\u30b9\u79fb\u52d5 / \u77e2\u5370\u30ad\u30fc / WASD \u3067\u79fb\u52d5\u3002\u7a7a\u3044\u3066\u3044\u308b\u30b3\u30fc\u30b9\u3092\u901a\u3063\u3066\u9032\u307f\u307e\u3059\u3002"
    };
  }

  function isTouchLandscape() {
    return state.deviceMode.key === "touch" && window.innerWidth > window.innerHeight;
  }

  function updateTouchOrientationState() {
    document.body.dataset.touchOrientation = isTouchLandscape() ? "landscape" : "portrait";
    document.body.dataset.mobileLayout = String(state.deviceMode.key === "touch");
  }

  function getViewportMetrics() {
    if (viewportFrame) {
      const rect = viewportFrame.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height
        };
      }
    }

    return {
      left: 0,
      top: 0,
      width: Math.max(window.innerWidth, 1),
      height: Math.max(window.innerHeight, 1)
    };
  }

  function getViewportPoint(clientX, clientY) {
    const viewport = getViewportMetrics();
    return {
      left: viewport.left,
      top: viewport.top,
      width: viewport.width,
      height: viewport.height,
      x: THREE.MathUtils.clamp(clientX - viewport.left, 0, viewport.width),
      y: THREE.MathUtils.clamp(clientY - viewport.top, 0, viewport.height)
    };
  }

  function isClientInsideViewport(clientX, clientY) {
    const viewport = getViewportMetrics();
    return (
      clientX >= viewport.left
      && clientX <= viewport.left + viewport.width
      && clientY >= viewport.top
      && clientY <= viewport.top + viewport.height
    );
  }

  async function requestPortraitLock() {
    if (state.deviceMode.key !== "touch") {
      return;
    }

    const orientationApi = globalThis.screen?.orientation;
    if (orientationApi && typeof orientationApi.lock === "function") {
      try {
        await orientationApi.lock("portrait");
      } catch {
        // Safari / IAB often rejects this. We keep the portrait viewport layout as a fallback.
      }
      return;
    }

    const legacyLock = globalThis.screen?.lockOrientation
      || globalThis.screen?.mozLockOrientation
      || globalThis.screen?.msLockOrientation;
    if (typeof legacyLock === "function") {
      try {
        legacyLock.call(globalThis.screen, "portrait");
      } catch {
        // Ignore unsupported legacy APIs.
      }
    }
  }

  function getMobileViewportProfile() {
    const viewport = getViewportMetrics();
    const shortEdge = Math.max(1, Math.min(viewport.width, viewport.height));
    const longEdge = Math.max(1, Math.max(viewport.width, viewport.height));
    const aspect = longEdge / shortEdge;
    const narrowBlend = THREE.MathUtils.clamp((430 - shortEdge) / 110, 0, 1);
    const tallBlend = THREE.MathUtils.clamp((aspect - 1.75) / 0.55, 0, 1);
    return {
      shortEdge,
      longEdge,
      aspect,
      narrowBlend,
      tallBlend,
      fitBlend: Math.max(narrowBlend, tallBlend * 0.85)
    };
  }

  function getCameraRigConfig() {
    if (state.deviceMode.key === "touch") {
      const mobileViewport = getMobileViewportProfile();
      const fitBlend = mobileViewport.fitBlend;
      return {
        fov: THREE.MathUtils.lerp(63, 70, fitBlend),
        baseY: 2.5,
        baseZ: THREE.MathUtils.lerp(21.5, 25.8, fitBlend),
        runXFactor: 1.0,
        runXFollowSpeed: 8,
        runYFactor: 0.2,
        idleXFactor: 0.16,
        idleYFactor: 0.16,
        lookXFactor: 1.0,
        lookYFactor: 0.08,
        lookZ: -36
      };
    }

    return {
      fov: 54,
      baseY: 2.5,
      baseZ: 18,
      runXFactor: 0.34,
      runXFollowSpeed: 4,
      runYFactor: 0.24,
      idleXFactor: 0.18,
      idleYFactor: 0.18,
      lookXFactor: 0.14,
      lookYFactor: 0.1,
      lookZ: -18
    };
  }

  function saveBests() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bests));
    } catch {
      return;
    }
  }

  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      return {
        soundEnabled: raw.soundEnabled !== false,
        cityTrackKey: raw.settingsVersion === SETTINGS_VERSION && SOUNDTRACKS[raw.cityTrackKey]
          ? raw.cityTrackKey
          : DEFAULT_CITY_TRACK_KEY
      };
    } catch {
      return {
        soundEnabled: true,
        cityTrackKey: DEFAULT_CITY_TRACK_KEY
      };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        settingsVersion: SETTINGS_VERSION,
        soundEnabled: state.soundEnabled,
        cityTrackKey: state.cityTrackKey
      }));
    } catch {
      return;
    }
  }

  function currentMode() {
    return MODES[state.modeKey];
  }

  function previewMode() {
    return MODES[state.previewModeKey];
  }

  function resolveTrackKeyForMode(modeKey = state.modeKey) {
    return modeKey === "city" ? state.cityTrackKey : modeKey;
  }

  function ensureBgmTrackByKey(trackKey) {
    const soundtrack = SOUNDTRACKS[trackKey] || SOUNDTRACKS[DEFAULT_CITY_TRACK_KEY];

    if (activeBgmTrackKey !== soundtrack.key || bgm.src !== new URL(soundtrack.src, window.location.href).href) {
      activeBgmTrackKey = soundtrack.key;
      bgm.src = soundtrack.src;
    }

    return soundtrack.key;
  }

  function ensureMainBgmTrack(modeKey = state.modeKey) {
    return ensureBgmTrackByKey(resolveTrackKeyForMode(modeKey));
  }

  function activeThemeKey() {
    return state.running ? currentMode().theme : previewMode().theme;
  }

  function previewModeKeyForMusicTrack(trackKey = state.musicTrackKey) {
    if (trackKey === "sea") {
      return "sea";
    }
    if (trackKey === "space") {
      return "space";
    }
    if (trackKey === "city") {
      return "city";
    }
    if (trackKey === "failed") {
      return "city";
    }
    if (trackKey === "clear") {
      return "space";
    }
    return "sky";
  }

  function getPlayableMusicTrackKeys() {
    return Object.entries(MUSIC_TRACK_META)
      .filter(([, meta]) => !meta.locked)
      .map(([key]) => key);
  }

  function getOrderedPlayableMusicTrackKeys() {
    return getPlayableMusicTrackKeys().sort((leftKey, rightKey) => {
      const leftOrder = Number(MUSIC_TRACK_META[leftKey]?.order || 999);
      const rightOrder = Number(MUSIC_TRACK_META[rightKey]?.order || 999);
      return leftOrder - rightOrder;
    });
  }

  function resetShuffleBag(currentTrackKey = state.musicTrackKey) {
    state.musicShuffleBag = getPlayableMusicTrackKeys().filter((key) => key !== currentTrackKey);
  }

  function drawShuffleTrack(currentTrackKey = state.musicTrackKey) {
    if (state.musicRepeatOne) {
      return currentTrackKey;
    }

    if (!state.musicShuffleBag.length) {
      if (!state.musicRepeat) {
        return null;
      }
      resetShuffleBag(currentTrackKey);
    }

    if (!state.musicShuffleBag.length) {
      return null;
    }

    const nextIndex = Math.floor(Math.random() * state.musicShuffleBag.length);
    const [nextTrackKey] = state.musicShuffleBag.splice(nextIndex, 1);
    return nextTrackKey ?? null;
  }

  function getSequentialMusicTrackKeyLegacy(step = 1, anchorTrackKey = state.musicTrackKey) {
    const orderedTrackKeys = getOrderedPlayableMusicTrackKeys();
    if (!orderedTrackKeys.length) {
      return anchorTrackKey;
    }

    const currentIndex = Math.max(0, orderedTrackKeys.indexOf(anchorTrackKey));
    const nextIndex = (currentIndex + step + orderedTrackKeys.length) % orderedTrackKeys.length;
    return orderedTrackKeys[nextIndex];
  }

  function pushMusicHistory(trackKey) {
    if (state.musicHistory[state.musicHistoryIndex] === trackKey) {
      return;
    }

    state.musicHistory = state.musicHistory.slice(0, state.musicHistoryIndex + 1);
    state.musicHistory.push(trackKey);
    state.musicHistoryIndex = state.musicHistory.length - 1;
  }

  function canPlayPreviousMusicTrack() {
    if (state.musicShuffle) {
      return state.musicHistoryIndex > 0;
    }

    return getSequentialMusicTrackKey(-1, state.musicTrackKey) !== null;
  }

  function canPlayNextMusicTrack() {
    if (state.musicAutoPlay) {
      if (state.musicRepeatOne) {
        return true;
      }

      if (state.musicShuffle) {
        return state.musicShuffleBag.length > 0 || state.musicRepeat;
      }

      const orderedTrackKeys = getOrderedPlayableMusicTrackKeys();
      const currentIndex = orderedTrackKeys.indexOf(state.musicTrackKey);
      return state.musicRepeat || currentIndex < orderedTrackKeys.length - 1;
    }

    if (state.musicShuffle) {
      return state.musicHistoryIndex < state.musicHistory.length - 1
        || state.musicShuffleBag.length > 0
        || state.musicRepeat;
    }

    return getSequentialMusicTrackKey(1, state.musicTrackKey) !== null;
  }

  function getSequentialMusicTrackKey(step = 1, anchorTrackKey = state.musicTrackKey) {
    const orderedTrackKeys = getOrderedPlayableMusicTrackKeys();
    if (!orderedTrackKeys.length) {
      return anchorTrackKey;
    }

    const currentIndex = Math.max(0, orderedTrackKeys.indexOf(anchorTrackKey));
    const nextIndex = currentIndex + step;

    if (state.musicRepeat) {
      return orderedTrackKeys[(nextIndex + orderedTrackKeys.length) % orderedTrackKeys.length];
    }

    if (nextIndex < 0 || nextIndex >= orderedTrackKeys.length) {
      return null;
    }

    return orderedTrackKeys[nextIndex];
  }

  function getNextAutoTrackKey() {
    return state.musicShuffle
      ? drawShuffleTrack(state.musicTrackKey)
      : getSequentialMusicTrackKey(1, state.musicTrackKey);
  }

  function setMessage(text = "") {
    messageBar.textContent = text;
  }

  function setSoundButtonState() {
    soundButton.textContent = state.soundEnabled ? "SOUND ON" : "SOUND OFF";
    soundButton.classList.toggle("is-muted", !state.soundEnabled);
  }

  function stopBgmTracks(reset = false) {
    oceanSfx.stop();
    loopBgm.stop();
    [bgm, clearBgm, failedBgm].forEach((track) => {
      track.pause();
      if (reset) {
        track.currentTime = 0;
      }
    });
  }

  function unlockResultBgmTracks() {
    if (resultBgmUnlocked || !state.soundEnabled) {
      return;
    }
    resultBgmUnlocked = true;

    [clearBgm, failedBgm].forEach((track) => {
      const wasMuted = track.muted;
      const previousTime = Number.isFinite(track.currentTime) ? track.currentTime : 0;
      track.muted = true;
      track.playsInline = true;

      const playPromise = track.play();
      if (!playPromise || typeof playPromise.then !== "function") {
        track.pause();
        track.muted = wasMuted;
        try {
          track.currentTime = previousTime;
        } catch {
          // Some mobile browsers reject currentTime until metadata is loaded.
        }
        return;
      }

      playPromise.then(() => {
        track.pause();
        track.muted = wasMuted;
        try {
          track.currentTime = previousTime;
        } catch {
          // Keep the unlock best-effort; playback will still be retried on result.
        }
      }).catch(() => {
        track.muted = wasMuted;
      });
    });
  }

  function unlockSfxTracks() {
    if (sfxUnlocked || !state.soundEnabled) {
      return;
    }
    sfxUnlocked = true;

    Object.values(sfxTracks).forEach((track) => {
      const wasMuted = track.muted;
      const previousTime = Number.isFinite(track.currentTime) ? track.currentTime : 0;
      track.muted = true;

      const playPromise = track.play();
      if (!playPromise || typeof playPromise.then !== "function") {
        track.pause();
        track.muted = wasMuted;
        try {
          track.currentTime = previousTime;
        } catch {
          // Some mobile browsers reject currentTime until metadata is loaded.
        }
        return;
      }

      playPromise.then(() => {
        track.pause();
        track.muted = wasMuted;
        try {
          track.currentTime = previousTime;
        } catch {
          // Ignore currentTime reset failures during warm-up.
        }
      }).catch(() => {
        track.muted = wasMuted;
        try {
          track.currentTime = previousTime;
        } catch {
          // Ignore currentTime reset failures during warm-up.
        }
      });
    });
  }

  function syncMusicPreviewLoopState() {
    const shouldLoop = !state.musicAutoPlay || state.musicRepeatOne;
    bgm.loop = shouldLoop;
    clearBgm.loop = shouldLoop;
    failedBgm.loop = shouldLoop;
  }

  function syncOceanRepeat() {
    if (state.musicTrackKey !== "ocean" || !state.musicPreviewPlaying || !state.soundEnabled) return;
    if (state.musicRepeatOne) {
      unlockGameAudio();
      // The regular player keeps playing until the crossfaded buffer is ready.
      void loopBgm.play(audioContext, SOUNDTRACKS.ocean, bgm.volume, () => {}, bgm);
    } else {
      const position = loopBgm.position();
      loopBgm.stop();
      if (position === null) return;
      bgm.currentTime = position;
      void bgm.play().catch(() => {
        if (state.screen === "music" && state.musicTrackKey === "ocean") stopMusicPreview();
      });
    }
  }

  function updateLifeHud(lostIndex = null) {
    if (lifeHud) {
      lifeHud.hidden = state.screen !== "running";
    }

    lifeTokens.forEach((token, index) => {
      if (token._lifeTimeout) {
        window.clearTimeout(token._lifeTimeout);
        token._lifeTimeout = null;
      }

      if (lostIndex === index) {
        token.classList.remove("is-spent");
        token.classList.add("is-lost");
        token._lifeTimeout = window.setTimeout(() => {
          token.classList.remove("is-lost");
          token.classList.add("is-spent");
          token._lifeTimeout = null;
        }, 420);
        return;
      }

      token.classList.remove("is-lost");
      token.classList.toggle("is-spent", index >= state.hitsRemaining);
    });
  }

  function absorbHit() {
    const lostIndex = state.hitsRemaining - 1;
    state.hitsRemaining = Math.max(0, state.hitsRemaining - 1);
    state.hitFlashTime = 1;
    state.shake = 0.45;
    updateLifeHud(lostIndex);
  }

  function refreshBestLabels() {
    Object.entries(bestNodes).forEach(([key, node]) => {
      if (node) {
        node.textContent = `BEST SCORE ${state.bests[key]}`;
      }
    });
  }

  function applyBodyTheme(themeKey) {
    document.body.dataset.stage = THEMES[themeKey].bodyStage;
    if (themeMeta) {
      themeMeta.setAttribute("content", THEMES[themeKey].metaColor);
    }
  }

  function syncUi() {
    const rush = state.modeKey === "ocean" && (state.running || state.screen === "result");
    oceanHud.hidden = !(rush && state.running);
    pauseButton.hidden = !state.running || (rush && ocean.finished);
    if (rush) rushTime.textContent = formatElapsedTime(state.runElapsed, true);
    document.body.dataset.rush = String(rush);
    selectButton.hidden = rush;
    resultMissLabel.textContent = rush ? "Max Combo" : "Miss";
    document.body.dataset.screen = state.screen;
    document.body.dataset.deviceMode = state.deviceMode.key;
    updateTouchOrientationState();
    applyBodyTheme(activeThemeKey());

    introScreen.hidden = state.screen !== "intro";
    musicScreen.hidden = state.screen !== "music";
    selectScreen.hidden = state.screen !== "select";
    resultScreen.hidden = state.screen !== "result";
    resultScreen.dataset.outcome = state.resultOutcome;
    scoreHud.hidden = state.screen !== "running";
    if (resultTopHomeButton) {
      resultTopHomeButton.hidden = state.screen !== "result";
    }
    if (timeHud) {
      timeHud.hidden = state.screen !== "running";
    }
    if (wallValue) {
      wallValue.textContent = String(state.ringsCleared);
    }
    if (missValue) {
      missValue.textContent = String(state.missCount);
    }
    if (scoreValue) {
      scoreValue.textContent = String(state.score);
    }
    if (timeValue) {
      timeValue.textContent = formatElapsedTime(state.runElapsed);
    }
    if (lifeHud) {
      lifeHud.hidden = state.screen !== "running";
    }

    const deviceBadge = document.querySelector("#deviceBadge");
    const tapCopy = document.querySelector(".tap-copy");
    const controlHint = document.querySelector("#controlHint");
    const musicTitle = document.querySelector(".music-title");
    if (deviceBadge) {
      deviceBadge.textContent = state.deviceMode.badge;
    }
    if (tapCopy) {
      tapCopy.textContent = state.deviceMode.intro;
    }
    if (controlHint) {
      controlHint.textContent = state.deviceMode.controls;
    }
    if (musicTitle) {
      musicTitle.textContent = "Sound Select";
    }
    if (musicPlayButton) {
      musicPlayButton.classList.toggle("is-selected", state.musicAutoPlay);
      musicPlayButton.disabled = !state.soundEnabled;
      musicPlayButton.textContent = "PLAY";
    }
    if (musicShuffleButton) {
      musicShuffleButton.classList.toggle("is-selected", state.musicShuffle);
      musicShuffleButton.disabled = !state.soundEnabled;
    }
    if (musicRepeatButton) {
      musicRepeatButton.classList.toggle("is-selected", state.musicRepeat || state.musicRepeatOne);
      musicRepeatButton.disabled = !state.soundEnabled;
      musicRepeatButton.textContent = state.musicRepeatOne ? "鬯ｯ・ｯ繝ｻ・ｩ髯具ｽｹ郢晢ｽｻ繝ｻ・ｽ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｶ鬯ｮ・ｯ隶抵ｽｭ繝ｻ繝ｻ・ｹ譎｢・ｽ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ1" : "鬯ｯ・ｯ繝ｻ・ｩ髯具ｽｹ郢晢ｽｻ繝ｻ・ｽ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｶ鬯ｮ・ｯ隶抵ｽｭ繝ｻ繝ｻ・ｹ譎｢・ｽ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ";
    }
    if (musicRepeatButton) {
      musicRepeatButton.textContent = state.musicRepeatOne ? "\u21bb1" : "\u21bb";
    }
    if (musicPrevButton) {
      musicPrevButton.disabled = !state.soundEnabled || !canPlayPreviousMusicTrack();
    }
    if (musicNextButton) {
      musicNextButton.disabled = !state.soundEnabled || !canPlayNextMusicTrack();
    }

    modeButtons.forEach((button) => {
      button.classList.toggle("is-preview", button.dataset.mode === state.previewModeKey);
      const mode = MODES[button.dataset.mode];
      const metaSummary = button.querySelector(".stage-meta em");
      const detailSummary = button.querySelector(".stage-summary");
      if (mode && metaSummary) {
        metaSummary.textContent = Number.isFinite(mode.targetRings)
          ? `${mode.targetRings} WALL`
          : "ENDLESS";
      }
      if (mode && detailSummary) {
        detailSummary.textContent = "";
      }
    });

    cityTrackButtons.forEach((button) => {
      button.classList.toggle("is-selected", button.dataset.cityTrack === state.cityTrackKey);
    });

    musicTrackButtons.forEach((button) => {
      const trackMeta = MUSIC_TRACK_META[button.dataset.previewTrack];
      const orderNode = button.querySelector(".music-track-order");
      const titleNode = button.querySelector(".music-track-meta strong");
      const subtitleNode = button.querySelector(".music-track-meta em");
      let statusNode = button.querySelector(".music-track-status");
      if (trackMeta) {
        if (orderNode) {
          orderNode.textContent = trackMeta.order;
        }
        if (titleNode) {
          titleNode.textContent = trackMeta.title;
        }
        if (subtitleNode) {
          subtitleNode.textContent = trackMeta.subtitle;
        }
        button.classList.toggle("is-locked", !!trackMeta.locked);
        if (trackMeta.status) {
          if (!statusNode) {
            statusNode = document.createElement("span");
            statusNode.className = "music-track-status";
            button.append(statusNode);
          }
          statusNode.textContent = trackMeta.status;
        } else if (statusNode) {
          statusNode.remove();
        }
      }

      const isSelected = button.dataset.previewTrack === state.musicTrackKey;
      button.classList.toggle("is-selected", isSelected);
      button.classList.toggle("is-playing", isSelected && state.musicPreviewPlaying && state.soundEnabled);
    });

    if (musicStopButton) {
      musicStopButton.disabled = !state.musicPreviewPlaying;
    }

    resultTitle.textContent = state.resultTitle;
    resultLead.textContent = state.resultLead;
    if (resultBadge) {
      resultBadge.textContent = rush ? goalLabel + " FINISH" : state.resultOutcome === "clear" ? "STAGE CLEAR" : "GAME OVER";
    }
    resultScore.textContent = rush ? state.score.toLocaleString("en-US") : String(state.score);
    resultBestLabel.textContent = rush ? "Best Score" : "Best";
    resultBest.textContent = (state.bests[state.modeKey] || 0).toLocaleString("en-US");
    if (rush) {
      resultBestCombo.textContent = String(state.bests.oceanCombo);
      resultBestTime.textContent = formatElapsedTime(state.bests.oceanTime, true);
    }
    if (resultTime) {
      resultTime.textContent = formatElapsedTime(state.runElapsed, rush);
    }
    if (resultMiss) {
      resultMiss.textContent = String(rush ? ocean.run.maxCombo : state.missCount);
    }
    refreshBestLabels();
    setSoundButtonState();
    updateLifeHud();
  }

  function getModeSummary(mode) {
    if (!Number.isFinite(mode.targetRings)) {
      return mode.summary;
    }

    if (mode.speedStep <= 0) {
      return `鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｾ鬯ｯ・ｮ繝ｻ・ｮ髣包ｽｵ隴擾ｽｴ郢晢ｽｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｦ鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ鬮ｫ・ｲ陝ｶ謇假ｽｽ・ｺ繝ｻ・･髫ｲ・ｰ繝ｻ・ｧ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ鬮ｫ・ｶ陷ｴ繝ｻ・ｽ・ｽ繝ｻ・ｸ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｳ鬯ｯ・ｩ陝ｷ・｢繝ｻ・ｽ繝ｻ・｢鬮ｫ・ｴ髮懶ｽ｣繝ｻ・ｽ繝ｻ・｢驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ/ ${mode.targetRings} WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢`;
    }

    return `鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｮ・ｯ雋・ｽｷ隴ｯ竏壹・繝ｻ・ｽ郢晢ｽｻ繝ｻ・｡鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ鬯ｮ・ｯ繝ｻ・ｷ郢晢ｽｻ繝ｻ・･鬮ｫ・ｰ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｾ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｲ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・･鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｯ・ｮ繝ｻ・ｫ郢晢ｽｻ繝ｻ・ｴ鬩包ｽｶ隰ｫ・ｾ繝ｻ・ｽ繝ｻ・ｫ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｵ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｶ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｫ${mode.speedStep.toFixed(1)}鬯ｯ・ｯ繝ｻ・ｮ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｷ鬯ｮ・｣髮具ｽｻ繝ｻ・ｽ繝ｻ・ｨ鬮ｯ讓奇ｽｻ繧托ｽｽ・ｽ繝ｻ・ｲ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｣鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｰ鬯ｯ・ｯ繝ｻ・ｯ郢晢ｽｻ繝ｻ・ｯ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｨ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｾ鬯ｯ・ｩ陝ｷ・｢繝ｻ・ｽ繝ｻ・｢鬮ｫ・ｴ髮懶ｽ｣繝ｻ・ｽ繝ｻ・｢驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｻ/ ${mode.targetRings} WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢`;
  }

  function getModeDetail(mode) {
    if (mode.detail) {
      return mode.detail;
    }

    if (!Number.isFinite(mode.targetRings)) {
      return mode.summary;
    }

    return `${mode.targetRings} WALL鬯ｯ・ｯ繝ｻ・ｩ髫ｰ・ｳ繝ｻ・ｾ郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｵ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｺ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｯ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬯ｮ・ｫ繝ｻ・ｴ鬮ｮ諛ｶ・ｽ・｣郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｽ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｪ鬯ｯ・ｯ繝ｻ・ｩ髯晢ｽｷ繝ｻ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・｢鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・ｧ鬯ｩ蟷｢・ｽ・｢髫ｴ雜｣・ｽ・｢郢晢ｽｻ繝ｻ・ｽ郢晢ｽｻ繝ｻ・ｻ鬩幢ｽ｢隴趣ｽ｢繝ｻ・ｽ繝ｻ・ｻ驛｢譎｢・ｽ・ｻ郢晢ｽｻ繝ｻ・｢`;
  }

  function getGapScale(ringsCleared, mode) {
    if (mode.gapStep <= 0) {
      return mode.gapStartScale;
    }

    const steps = Math.floor(ringsCleared / mode.gapStepEvery);
    return Math.max(mode.gapMinScale, mode.gapStartScale - steps * mode.gapStep);
  }

  function getModeHeadingDetail(mode, label = mode.difficulty) {
    const heading = String(label || mode.difficulty || "").toUpperCase();

    if (!Number.isFinite(mode.targetRings)) {
      return `${heading} / ENDLESS`;
    }

    return `${heading} / ${mode.targetRings} WALL`;
  }

  function getModeSummaryLegacy(mode) {
    if (!Number.isFinite(mode.targetRings)) {
      return mode.summary;
    }

    if (mode.speedStep <= 0) {
      return `\u901f\u5ea6\u56fa\u5b9a / ${mode.targetRings} WALL`;
    }

    return `\u6210\u529f\u3054\u3068\u306b\u52a0\u901f / ${mode.targetRings} WALL`;
  }

  function getModeDetailLegacy(mode) {
    if (mode.detail) {
      return mode.detail;
    }

    if (!Number.isFinite(mode.targetRings)) {
      return mode.summary;
    }

    return `${mode.targetRings} WALL`;
  }

  function calculateSpeed(mode, ringsCleared) {
    const rawSpeed = mode.speedStart + ringsCleared * mode.speedStep;
    if (!Number.isFinite(mode.maxSpeed)) {
      return rawSpeed;
    }
    return Math.min(mode.maxSpeed, rawSpeed);
  }

  function applySuccessfulPickupSpeed(mode) {
    state.speedProgress += 1;
    state.speed = calculateSpeed(mode, state.speedProgress);
  }

  function applyHitSpeedPenalty(mode) {
    state.speed = Math.max(mode.speedStart, state.speed - 10);
  }

  function pointInRect(x, y, rect, insetX, insetY) {
    if (!rect) {
      return false;
    }

    return (
      x >= rect.left + insetX
      && x <= rect.right - insetX
      && y >= rect.bottom + insetY
      && y <= rect.top - insetY
    );
  }

  function playerFitsRect(x, y, rect, hitbox = PLAYER_HITBOX) {
    if (!rect) {
      return false;
    }

    return (
      x - hitbox.left >= rect.left
      && x + hitbox.right <= rect.right
      && y - hitbox.bottom >= rect.bottom
      && y + hitbox.top <= rect.top
    );
  }

  function createRunway() {
    const geometry = new THREE.PlaneGeometry(10.5, 220, 1, 1);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: THEMES.sky.runwayColor,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.42,
      roughness: 0.6
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.set(0, TRACK_BOTTOM - 0.55, -72);
    return mesh;
  }

  function createTunnel() {
    const group = new THREE.Group();

    for (let row = 0; row < 22; row += 1) {
      const z = -row * 10;
      const points = [
        new THREE.Vector3(-TRACK_HALF_WIDTH, TRACK_BOTTOM, z),
        new THREE.Vector3(TRACK_HALF_WIDTH, TRACK_BOTTOM, z),
        new THREE.Vector3(TRACK_HALF_WIDTH, TRACK_TOP, z),
        new THREE.Vector3(-TRACK_HALF_WIDTH, TRACK_TOP, z),
        new THREE.Vector3(-TRACK_HALF_WIDTH, TRACK_BOTTOM, z)
      ];
      const material = new THREE.LineBasicMaterial({
        color: THEMES.sky.lineColor,
        transparent: true,
        opacity: 0.42
      });
      lineMaterials.push(material);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, material);
      line.userData.baseZ = z;
      group.add(line);
    }

    [
      [-TRACK_HALF_WIDTH, TRACK_BOTTOM],
      [TRACK_HALF_WIDTH, TRACK_BOTTOM],
      [-TRACK_HALF_WIDTH, TRACK_TOP],
      [TRACK_HALF_WIDTH, TRACK_TOP]
    ].forEach(([x, y]) => {
      const material = new THREE.LineBasicMaterial({
        color: THEMES.sky.railColor,
        transparent: true,
        opacity: 0.22
      });
      railMaterials.push(material);
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, y, 28),
        new THREE.Vector3(x, y, -190)
      ]);
      group.add(new THREE.Line(geometry, material));
    });

    return group;
  }

  function createStarField() {
    const starCount = 460;
    const positions = new Float32Array(starCount * 3);

    for (let index = 0; index < starCount; index += 1) {
      positions[index * 3] = THREE.MathUtils.randFloatSpread(90);
      positions[index * 3 + 1] = THREE.MathUtils.randFloatSpread(44);
      positions[index * 3 + 2] = THREE.MathUtils.randFloat(-200, 35);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.24,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.7
    });
    return new THREE.Points(geometry, material);
  }

  function createTrail() {
    const geometry = new THREE.PlaneGeometry(1.8, 5.8, 1, 1);
    trailMaterial = new THREE.MeshBasicMaterial({
      color: THEMES.sky.trailColor,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, trailMaterial);
    mesh.rotation.x = Math.PI * 0.5;
    mesh.position.set(0, TRACK_BOTTOM - 0.18, PLAYER_Z - 2.9);
    return mesh;
  }

  function createWindParticles() {
    const group = new THREE.Group();
    const particles = [];

    for (let index = 0; index < 20; index += 1) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshBasicMaterial({
          color: THEMES.sky.trailColor,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide
        })
      );
      mesh.userData = {
        phase: Math.random() * Math.PI * 2,
        orbit: THREE.MathUtils.randFloat(0.08, 0.42),
        swaySpeed: THREE.MathUtils.randFloat(1.2, 2.8),
        driftZ: THREE.MathUtils.randFloat(1.2, 3.8),
        spreadX: THREE.MathUtils.randFloat(0.12, 0.78),
        spreadY: THREE.MathUtils.randFloat(-0.5, 0.72),
        pulse: Math.random() * Math.PI * 2,
        offset: Math.random()
      };
      particles.push(mesh);
      group.add(mesh);
    }

    group.userData.particles = particles;
    group.position.set(0, 0.1, PLAYER_Z - 0.6);
    return group;
  }

  function createCanvasTexture(draw, width = 128, height = 128) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context) {
      draw(context, width, height);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }

  function createFallbackCloudTexture() {
    return createCanvasTexture((context, width, height) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = "rgba(255,255,255,0.92)";
      context.beginPath();
      context.arc(width * 0.34, height * 0.56, width * 0.16, 0, Math.PI * 2);
      context.arc(width * 0.5, height * 0.46, width * 0.2, 0, Math.PI * 2);
      context.arc(width * 0.68, height * 0.56, width * 0.16, 0, Math.PI * 2);
      context.fill();
    });
  }

  function createFallbackMountainTexture() {
    return createCanvasTexture((context, width, height) => {
      context.clearRect(0, 0, width, height);
      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "rgba(255,255,255,0.12)");
      gradient.addColorStop(1, "rgba(34,86,44,0.95)");
      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(0, height);
      context.lineTo(width * 0.22, height * 0.52);
      context.lineTo(width * 0.42, height * 0.76);
      context.lineTo(width * 0.62, height * 0.38);
      context.lineTo(width * 0.82, height * 0.7);
      context.lineTo(width, height * 0.48);
      context.lineTo(width, height);
      context.closePath();
      context.fill();
    });
  }

  function createFallbackSeaDecorationTexture(kind = "fish") {
    return createCanvasTexture((context, width, height) => {
      context.clearRect(0, 0, width, height);
      const fill = context.createLinearGradient(0, 0, width, height);
      fill.addColorStop(0, "rgba(194,255,247,0.96)");
      fill.addColorStop(1, "rgba(47,184,246,0.92)");
      context.fillStyle = fill;

      if (kind === "coral") {
        context.beginPath();
        context.moveTo(width * 0.48, height * 0.96);
        context.lineTo(width * 0.42, height * 0.62);
        context.bezierCurveTo(width * 0.36, height * 0.42, width * 0.28, height * 0.26, width * 0.24, height * 0.08);
        context.lineTo(width * 0.3, height * 0.08);
        context.bezierCurveTo(width * 0.34, height * 0.24, width * 0.42, height * 0.42, width * 0.5, height * 0.58);
        context.lineTo(width * 0.5, height * 0.08);
        context.lineTo(width * 0.56, height * 0.08);
        context.lineTo(width * 0.58, height * 0.42);
        context.bezierCurveTo(width * 0.62, height * 0.28, width * 0.7, height * 0.18, width * 0.78, height * 0.06);
        context.lineTo(width * 0.84, height * 0.12);
        context.bezierCurveTo(width * 0.76, height * 0.24, width * 0.68, height * 0.42, width * 0.62, height * 0.64);
        context.lineTo(width * 0.58, height * 0.96);
        context.closePath();
        context.fill();
        return;
      }

      context.beginPath();
      context.moveTo(width * 0.12, height * 0.54);
      context.quadraticCurveTo(width * 0.26, height * 0.28, width * 0.56, height * 0.3);
      context.quadraticCurveTo(width * 0.84, height * 0.3, width * 0.9, height * 0.48);
      context.quadraticCurveTo(width * 0.82, height * 0.7, width * 0.56, height * 0.72);
      context.quadraticCurveTo(width * 0.24, height * 0.72, width * 0.12, height * 0.54);
      context.closePath();
      context.fill();

      context.beginPath();
      context.moveTo(width * 0.08, height * 0.5);
      context.lineTo(width * 0.01, height * 0.28);
      context.lineTo(width * 0.18, height * 0.42);
      context.lineTo(width * 0.18, height * 0.58);
      context.lineTo(width * 0.01, height * 0.72);
      context.closePath();
      context.fill();
    });
  }

  function loadCloudTextures() {
    cloudTexturesPromise ??= Promise.all([
      "./assets/cloud-01.png",
      "./assets/cloud-02.png"
    ].map((src) => new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      let settled = false;
      const finish = (texture) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve(texture);
      };
      const timeoutId = window.setTimeout(() => {
        console.warn(`Cloud texture timed out: ${src}. Falling back to generated texture.`);
        finish(createFallbackCloudTexture());
      }, ASSET_LOAD_TIMEOUT_MS);
      loader.load(
        assetUrl(src),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          finish(texture);
        },
        undefined,
        () => {
          console.warn(`Failed to load cloud texture: ${src}. Falling back to generated texture.`);
          finish(createFallbackCloudTexture());
        }
      );
    })));

    return cloudTexturesPromise;
  }

  function loadMountainTextures() {
    mountainTexturesPromise ??= Promise.all([
      "./assets/mountain-01.png",
      "./assets/mountain-02.png"
    ].map((src) => new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      let settled = false;
      const finish = (texture) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve(texture);
      };
      const timeoutId = window.setTimeout(() => {
        console.warn(`Mountain texture timed out: ${src}. Falling back to generated texture.`);
        finish(createFallbackMountainTexture());
      }, ASSET_LOAD_TIMEOUT_MS);
      loader.load(
        assetUrl(src),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          finish(texture);
        },
        undefined,
        () => {
          console.warn(`Failed to load mountain texture: ${src}. Falling back to generated texture.`);
          finish(createFallbackMountainTexture());
        }
      );
    })));

    return mountainTexturesPromise;
  }

  function loadSeaDecorationTextures() {
    const textureEntries = [
      { key: "coral", src: "./assets/04_coral.png" },
      { key: "dolphin", src: "./assets/02_dolphin.png" },
      { key: "fish", src: "./assets/03_fish.png" }
    ];

    seaDecorationTexturesPromise ??= Promise.all(textureEntries.map(({ key, src }) => new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      let settled = false;
      const finish = (texture) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve([key, texture]);
      };
      const timeoutId = window.setTimeout(() => {
        console.warn(`Sea decoration texture timed out: ${src}. Falling back to generated texture.`);
        finish(createFallbackSeaDecorationTexture(key));
      }, ASSET_LOAD_TIMEOUT_MS);
      loader.load(
        assetUrl(src),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          finish(texture);
        },
        undefined,
        () => {
          console.warn(`Failed to load sea decoration texture: ${src}. Falling back to generated texture.`);
          finish(createFallbackSeaDecorationTexture(key));
        }
      );
    }))).then((entries) => Object.fromEntries(entries));

    return seaDecorationTexturesPromise;
  }

  function loadSpaceDecorationTextures() {
    const textureEntries = [
      { key: "space03", src: "./assets/space-side-03.png" }
    ];

    spaceDecorationTexturesPromise ??= Promise.all(textureEntries.map(({ key, src }) => new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      let settled = false;
      const finish = (texture) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve([key, texture]);
      };
      const timeoutId = window.setTimeout(() => {
        console.warn(`Space decoration texture timed out: ${src}`);
        finish(null);
      }, ASSET_LOAD_TIMEOUT_MS);
      loader.load(
        assetUrl(src),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          finish(texture);
        },
        undefined,
        () => {
          console.warn(`Failed to load space decoration texture: ${src}`);
          finish(null);
        }
      );
    }))).then((entries) => Object.fromEntries(entries));

    return spaceDecorationTexturesPromise;
  }

  function loadCityDecorationTextures() {
    const textureEntries = [
      { key: "city01", src: "./assets/city-side-01.png" },
      { key: "city02", src: "./assets/city-side-02.png" },
      { key: "city03", src: "./assets/city-side-03.png" },
      { key: "city04", src: "./assets/city-side-04.png" },
      { key: "city05", src: "./assets/city-side-05.png" }
    ];

    cityDecorationTexturesPromise ??= Promise.all(textureEntries.map(({ key, src }) => new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      let settled = false;
      const finish = (texture) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve([key, texture]);
      };
      const timeoutId = window.setTimeout(() => {
        console.warn(`City decoration texture timed out: ${src}. Falling back to generated texture.`);
        finish(createFallbackSeaDecorationTexture("coral"));
      }, ASSET_LOAD_TIMEOUT_MS);
      loader.load(
        assetUrl(src),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          finish(texture);
        },
        undefined,
        () => {
          console.warn(`Failed to load city decoration texture: ${src}. Falling back to generated texture.`);
          finish(createFallbackSeaDecorationTexture("coral"));
        }
      );
    }))).then((entries) => Object.fromEntries(entries));

    return cityDecorationTexturesPromise;
  }

  function createStarGeometry() {
    const shape = new THREE.Shape();

    for (let index = 0; index < 10; index += 1) {
      const radius = index % 2 === 0 ? 0.44 : 0.2;
      const angle = (index / 10) * Math.PI * 2 - Math.PI * 0.5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      if (index === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }

    shape.closePath();
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.center();
    return geometry;
  }

  function createFishGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.8, 0);
    shape.quadraticCurveTo(-0.52, 0.42, 0.04, 0.46);
    shape.quadraticCurveTo(0.56, 0.42, 0.84, 0);
    shape.quadraticCurveTo(0.56, -0.42, 0.04, -0.46);
    shape.quadraticCurveTo(-0.52, -0.42, -0.8, 0);
    shape.lineTo(-1.18, 0.34);
    shape.lineTo(-0.98, 0);
    shape.lineTo(-1.18, -0.34);
    shape.closePath();

    const geometry = new THREE.ShapeGeometry(shape);
    geometry.center();
    return geometry;
  }

  function getSaturnRingTexture() {
    if (saturnRingTexture) {
      return saturnRingTexture;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 48;
    const context = canvas.getContext("2d");

    if (!context) {
      saturnRingTexture = new THREE.Texture();
      return saturnRingTexture;
    }

    const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, "#ffd400");
    gradient.addColorStop(0.24, "#ffe27a");
    gradient.addColorStop(0.48, "#f6c658");
    gradient.addColorStop(0.74, "#ffe89a");
    gradient.addColorStop(1, "#ffd400");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "rgba(124, 78, 12, 0.18)";
    for (let x = 16; x < canvas.width; x += 28) {
      context.fillRect(x, 0, 8, canvas.height);
    }

    saturnRingTexture = new THREE.CanvasTexture(canvas);
    saturnRingTexture.colorSpace = THREE.SRGBColorSpace;
    saturnRingTexture.wrapS = THREE.RepeatWrapping;
    saturnRingTexture.wrapT = THREE.ClampToEdgeWrapping;
    saturnRingTexture.needsUpdate = true;
    return saturnRingTexture;
  }

  function getGateRingAlphaTexture() {
    if (gateRingAlphaTexture) {
      return gateRingAlphaTexture;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 256;
    const context = canvas.getContext("2d");

    if (!context) {
      gateRingAlphaTexture = new THREE.Texture();
      return gateRingAlphaTexture;
    }

    context.fillStyle = "rgba(255,255,255,1)";
    context.fillRect(0, 0, canvas.width, canvas.height);

    gateRingAlphaTexture = new THREE.CanvasTexture(canvas);
    gateRingAlphaTexture.colorSpace = THREE.SRGBColorSpace;
    gateRingAlphaTexture.wrapS = THREE.ClampToEdgeWrapping;
    gateRingAlphaTexture.wrapT = THREE.ClampToEdgeWrapping;
    gateRingAlphaTexture.needsUpdate = true;
    return gateRingAlphaTexture;
  }

  function getGateRingColorTexture(theme) {
    if (gateRingColorTextures.has(theme.key)) {
      return gateRingColorTextures.get(theme.key);
    }

    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 256;
    const context = canvas.getContext("2d");

    if (!context) {
      const fallback = new THREE.Texture();
      gateRingColorTextures.set(theme.key, fallback);
      return fallback;
    }

    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, theme.ringOuterColor);
    gradient.addColorStop(0.2, theme.ringOuterColor);
    gradient.addColorStop(0.42, theme.ringInnerColor);
    gradient.addColorStop(0.58, theme.ringInnerColor);
    gradient.addColorStop(0.8, theme.ringOuterColor);
    gradient.addColorStop(1, theme.ringOuterColor);
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    gateRingColorTextures.set(theme.key, texture);
    return texture;
  }

  function getGateSurfaceTexture(theme, variant = "default") {
    const cacheKey = `${theme.key}:${variant}`;
    if (gateSurfaceTextures.has(cacheKey)) {
      return gateSurfaceTextures.get(cacheKey);
    }

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");

    if (!context) {
      const fallback = new THREE.Texture();
      gateSurfaceTextures.set(cacheKey, fallback);
      return fallback;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);

    if (theme.key === "city") {
      const baseGradient = context.createLinearGradient(0, 0, 0, canvas.height);
      baseGradient.addColorStop(0, "#69d867");
      baseGradient.addColorStop(1, "#58c95d");
      context.fillStyle = baseGradient;
      context.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, theme.gatePanelTop);
      gradient.addColorStop(0.48, theme.gateColor ? `#${theme.gateColor.toString(16).padStart(6, "0")}` : theme.gatePanelTop);
      gradient.addColorStop(1, theme.gatePanelBottom);
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (theme.key === "city" && variant !== "default") {
      let innerGradient;
      if (variant === "inner-top") {
        innerGradient = context.createLinearGradient(0, 0, 0, canvas.height);
        innerGradient.addColorStop(0, "rgba(4,72,26,0.62)");
        innerGradient.addColorStop(0.22, "rgba(16,104,42,0.42)");
        innerGradient.addColorStop(0.66, "rgba(8,74,28,0.08)");
        innerGradient.addColorStop(1, "rgba(0,0,0,0)");
      } else if (variant === "inner-bottom") {
        innerGradient = context.createLinearGradient(0, canvas.height, 0, 0);
        innerGradient.addColorStop(0, "rgba(4,72,26,0.62)");
        innerGradient.addColorStop(0.22, "rgba(16,104,42,0.42)");
        innerGradient.addColorStop(0.66, "rgba(8,74,28,0.08)");
        innerGradient.addColorStop(1, "rgba(0,0,0,0)");
      } else if (variant === "inner-left") {
        innerGradient = context.createLinearGradient(0, 0, canvas.width, 0);
        innerGradient.addColorStop(0, "rgba(4,72,26,0.62)");
        innerGradient.addColorStop(0.22, "rgba(16,104,42,0.42)");
        innerGradient.addColorStop(0.66, "rgba(8,74,28,0.08)");
        innerGradient.addColorStop(1, "rgba(0,0,0,0)");
      } else if (variant === "inner-right") {
        innerGradient = context.createLinearGradient(canvas.width, 0, 0, 0);
        innerGradient.addColorStop(0, "rgba(4,72,26,0.62)");
        innerGradient.addColorStop(0.22, "rgba(16,104,42,0.42)");
        innerGradient.addColorStop(0.66, "rgba(8,74,28,0.08)");
        innerGradient.addColorStop(1, "rgba(0,0,0,0)");
      } else if (variant === "inner-both-x") {
        innerGradient = context.createLinearGradient(0, 0, canvas.width, 0);
        innerGradient.addColorStop(0, "rgba(4,72,26,0.58)");
        innerGradient.addColorStop(0.18, "rgba(16,104,42,0.36)");
        innerGradient.addColorStop(0.38, "rgba(8,74,28,0.06)");
        innerGradient.addColorStop(0.62, "rgba(8,74,28,0.06)");
        innerGradient.addColorStop(0.82, "rgba(16,104,42,0.36)");
        innerGradient.addColorStop(1, "rgba(4,72,26,0.58)");
      }
      if (innerGradient) {
        context.fillStyle = innerGradient;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    if (theme.key !== "city") {
      const edgeShade = context.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.5,
        canvas.width * 0.12,
        canvas.width * 0.5,
        canvas.height * 0.5,
        canvas.width * 0.72
      );
      edgeShade.addColorStop(0, "rgba(255,255,255,0.04)");
      edgeShade.addColorStop(0.68, "rgba(255,255,255,0)");
      edgeShade.addColorStop(1, "rgba(0,0,0,0.22)");
      context.fillStyle = edgeShade;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (theme.key !== "city") {
      const highlight = context.createLinearGradient(0, 0, canvas.width, canvas.height);
      highlight.addColorStop(0, "rgba(255,255,255,0.24)");
      highlight.addColorStop(0.18, "rgba(255,255,255,0.08)");
      highlight.addColorStop(0.42, "rgba(255,255,255,0)");
      highlight.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = highlight;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (theme.key !== "city") {
      context.fillStyle = "rgba(0,0,0,0.08)";
      context.fillRect(0, 0, 18, canvas.height);
      context.fillRect(canvas.width - 18, 0, 18, canvas.height);
      context.fillRect(0, canvas.height - 18, canvas.width, 18);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    gateSurfaceTextures.set(cacheKey, texture);
    return texture;
  }

  function getGateTrimTexture(theme) {
    if (gateTrimTextures.has(theme.key)) {
      return gateTrimTextures.get(theme.key);
    }

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");

    if (!context) {
      const fallback = new THREE.Texture();
      gateTrimTextures.set(theme.key, fallback);
      return fallback;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    if (theme.gateStyle === "acrylic") {
      context.strokeStyle = "rgba(255,255,255,0.98)";
      context.lineWidth = 6;
      context.shadowColor = "rgba(255,255,255,0.95)";
      context.shadowBlur = 26;
      context.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      context.strokeStyle = theme.gateTrim;
      context.lineWidth = 2;
      context.shadowColor = theme.gateTrim;
      context.shadowBlur = 18;
      context.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      context.shadowBlur = 0;
      context.strokeStyle = "rgba(255,255,255,0.48)";
      context.lineWidth = 1.4;
      context.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
    } else {
      context.strokeStyle = theme.gateTrim;
      context.lineWidth = 5;
      context.shadowColor = theme.gateTrim;
      context.shadowBlur = 10;
      context.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

      context.shadowBlur = 0;
      context.strokeStyle = theme.key === "city" ? "rgba(186,255,204,0.72)" : "rgba(255,255,255,0.66)";
      context.lineWidth = 1;
      context.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    gateTrimTextures.set(theme.key, texture);
    return texture;
  }

  function createSaturnGroup() {
    const group = new THREE.Group();

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 20, 20),
      gateAccentMaterial
    );
    group.add(planet);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.07, 12, 48),
      new THREE.MeshStandardMaterial({
        map: getSaturnRingTexture(),
        color: 0xffffff,
        emissive: 0xffcf5a,
        emissiveIntensity: 0.42,
        roughness: 0.34,
        metalness: 0.08
      })
    );
    ring.rotation.set(Math.PI * 0.42, 0, Math.PI * 0.16);
    ring.scale.set(1.08, 0.68, 1);
    group.add(ring);

    group.userData.planet = planet;
    group.userData.ring = ring;
    return group;
  }

  function createGate(seed) {
    const group = new THREE.Group();
    const shell = [];
    const depth = 0.7;
    const shellMaterial = gateMaterial.clone();
    const shellTrimMaterial = gateTrimMaterial.clone();
    shellMaterial.transparent = true;
    shellMaterial.opacity = 1;
    shellTrimMaterial.transparent = true;
    shellTrimMaterial.opacity = 0;

    const segments = Array.from({ length: 8 }, () => {
      const frontMaterial = shellMaterial.clone();
      frontMaterial.transparent = true;
      frontMaterial.opacity = 1;
      const backMaterial = shellMaterial.clone();
      backMaterial.transparent = true;
      backMaterial.opacity = 1;
      backMaterial.map = null;
      const sideMaterial = shellMaterial.clone();
      sideMaterial.transparent = true;
      sideMaterial.opacity = 1;
      sideMaterial.map = null;
      const boxGeometry = new THREE.BoxGeometry(1, 1, depth);
      const planeGeometry = new THREE.PlaneGeometry(1, 1);
      const segment = new THREE.Mesh(
        boxGeometry,
        [sideMaterial, sideMaterial, sideMaterial, sideMaterial, frontMaterial, backMaterial]
      );
      segment.userData.surfaceVariant = "default";
      segment.userData.frontMaterial = frontMaterial;
      segment.userData.backMaterial = backMaterial;
      segment.userData.sideMaterial = sideMaterial;
      segment.userData.boxGeometry = boxGeometry;
      segment.userData.planeGeometry = planeGeometry;
      return segment;
    });

    segments.forEach((segment) => {
      const trimMaterial = shellTrimMaterial.clone();
      trimMaterial.transparent = true;
      trimMaterial.opacity = 0;
      const trim = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), trimMaterial);
      trim.position.z = depth * 0.5 + 0.012;
      trim.renderOrder = 2;
      trim.visible = false;
      segment.add(trim);
      segment.userData.trim = trim;
      shell.push(segment);
      group.add(segment);
    });

    const accent = new THREE.Group();
    accent.position.z = 0.45;

    const accentRingMaterial = gateRingMaterial.clone();
    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.16, 12, 42),
      accentRingMaterial
    );
    accent.add(accentRing);

    const accentDust = new THREE.Group();
    const accentDustParticles = [];
    for (let index = 0; index < 24; index += 1) {
      const dust = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.72
        })
      );
      dust.userData.orbitPhase = Math.random() * Math.PI * 2;
      dust.userData.orbitSpeed = THREE.MathUtils.randFloat(0.5, 1.2);
      dust.userData.orbitRadiusX = THREE.MathUtils.randFloat(0.72, 1.18);
      dust.userData.orbitRadiusY = THREE.MathUtils.randFloat(0.58, 0.94);
      dust.userData.floatOffset = THREE.MathUtils.randFloatSpread(0.22);
      dust.userData.pulseOffset = Math.random() * Math.PI * 2;
      accentDust.add(dust);
      accentDustParticles.push(dust);
    }
    accent.add(accentDust);

    const accentFish = new THREE.Mesh(createFishGeometry(), gateAccentMaterial);
    accentFish.visible = false;
    accent.add(accentFish);

    const accentSaturn = createSaturnGroup();
    accentSaturn.visible = false;
    accent.add(accentSaturn);

    group.add(accent);

    const bonusSlot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bonusSlotMaterial);
    bonusSlot.position.z = 0.36;
    bonusSlot.visible = false;
    group.add(bonusSlot);

    const bonusStar = new THREE.Mesh(createStarGeometry(), bonusStarMaterial);
    bonusStar.position.z = 0.7;
    bonusStar.visible = false;
    group.add(bonusStar);

    group.userData = {
      seed,
      shell,
      shellMaterial,
      shellTrimMaterial,
      accent,
      accentRing,
      accentRingMaterial,
      accentDust,
      accentDustParticles,
      accentFish,
      accentSaturn,
      accentTheme: "sky",
      bonusSlot,
      bonusStar,
      outerWidth: 14,
      outerHeight: 9.4,
      baseShellOpacity: 1,
      baseBackOpacity: 1,
      baseSideOpacity: 1,
      baseTrimOpacity: 0,
      gapX: 0,
      gapY: 0,
      gapWidth: 0,
      gapHeight: 0,
      safeRect: null,
      bonusRect: null,
      bonusSide: null,
      bonusActive: false,
      bonusCollected: false,
      ringNumber: seed,
      cleared: false,
      fadeOpacity: 1,
      fadeActive: false
    };

    return { group };
  }

  function placeSegment(mesh, minX, maxX, minY, maxY) {
    const width = maxX - minX;
    const height = maxY - minY;
    const trim = mesh.userData.trim;

    if (width <= 0.04 || height <= 0.04) {
      mesh.visible = false;
      if (trim) {
        trim.visible = false;
      }
      mesh.userData.hitRect = null;
      return;
    }

    mesh.visible = true;
    if (trim) {
      trim.visible = true;
    }
    mesh.position.set((minX + maxX) * 0.5, (minY + maxY) * 0.5, 0);
    mesh.scale.set(width, height, 1);
    mesh.userData.hitRect = {
      left: minX,
      right: maxX,
      bottom: minY,
      top: maxY
    };
  }

  function setSegmentSurfaceVariant(segment, theme, variant = "default") {
    segment.userData.surfaceVariant = variant;
    if (segment.userData.frontMaterial) {
      segment.userData.frontMaterial.map = getGateSurfaceTexture(theme, variant);
      segment.userData.frontMaterial.needsUpdate = true;
    }
  }

  function getWallSideStyle(theme) {
    if (theme.key === "sky") {
      return { color: "#c5eefb", emissive: "#87e7ff", opacity: 0.9, roughness: 0.16, metalness: 0.04, emissiveIntensity: 0.08 };
    }
    if (theme.key === "sea") {
      return { color: "#2b86a9", emissive: "#37d7ff", opacity: 0.9, roughness: 0.24, metalness: 0.06, emissiveIntensity: 0.08 };
    }
    if (theme.key === "space") {
      return { color: "#3f4170", emissive: "#8f73ff", opacity: 0.9, roughness: 0.24, metalness: 0.08, emissiveIntensity: 0.08 };
    }
    return { color: "#4f8f59", emissive: "#2a7a43", opacity: 0.9, roughness: 0.42, metalness: 0.04, emissiveIntensity: 0.08 };
  }

  function layoutGateShell(data, theme, left, right, top, bottom) {
    const outerLeft = -data.outerWidth * 0.5;
    const outerRight = data.outerWidth * 0.5;
    const outerTop = data.outerHeight * 0.5;
    const outerBottom = -data.outerHeight * 0.5;

    data.shell.forEach((segment) => {
      segment.visible = false;
    });

    setSegmentSurfaceVariant(data.shell[2], theme, "inner-bottom");
    placeSegment(data.shell[2], left, right, top, outerTop);
    setSegmentSurfaceVariant(data.shell[3], theme, "inner-top");
    placeSegment(data.shell[3], left, right, outerBottom, bottom);

    if (!data.bonusActive || !data.bonusRect) {
      setSegmentSurfaceVariant(data.shell[0], theme, "inner-right");
      placeSegment(data.shell[0], outerLeft, left, bottom, top);
      setSegmentSurfaceVariant(data.shell[1], theme, "inner-left");
      placeSegment(data.shell[1], right, outerRight, bottom, top);
      return;
    }

    const pocket = data.bonusRect;

    if (data.bonusSide === "left") {
      setSegmentSurfaceVariant(data.shell[0], theme, "inner-right");
      placeSegment(data.shell[0], outerLeft, left, pocket.top, top);
      setSegmentSurfaceVariant(data.shell[1], theme, "inner-left");
      placeSegment(data.shell[1], right, outerRight, bottom, top);
      setSegmentSurfaceVariant(data.shell[4], theme, "inner-right");
      placeSegment(data.shell[4], outerLeft, left, bottom, pocket.bottom);
      setSegmentSurfaceVariant(data.shell[5], theme, "inner-right");
      placeSegment(data.shell[5], outerLeft, pocket.left, pocket.bottom, pocket.top);
      setSegmentSurfaceVariant(data.shell[6], theme, "inner-both-x");
      placeSegment(data.shell[6], pocket.right, left, pocket.bottom, pocket.top);
      return;
    }

    setSegmentSurfaceVariant(data.shell[0], theme, "inner-right");
    placeSegment(data.shell[0], outerLeft, left, bottom, top);
    setSegmentSurfaceVariant(data.shell[1], theme, "inner-left");
    placeSegment(data.shell[1], right, outerRight, pocket.top, top);
    setSegmentSurfaceVariant(data.shell[4], theme, "inner-left");
    placeSegment(data.shell[4], right, outerRight, bottom, pocket.bottom);
    setSegmentSurfaceVariant(data.shell[5], theme, "inner-both-x");
    placeSegment(data.shell[5], right, pocket.left, pocket.bottom, pocket.top);
    setSegmentSurfaceVariant(data.shell[6], theme, "inner-left");
    placeSegment(data.shell[6], pocket.right, outerRight, pocket.bottom, pocket.top);
  }

  function pointHitsVisibleWall(data, x, y, hitbox = PLAYER_HITBOX) {
    return data.shell.some((segment) => (
      segment.visible
      && segment.userData.hitRect
      && x + hitbox.right >= segment.userData.hitRect.left
      && x - hitbox.left <= segment.userData.hitRect.right
      && y + hitbox.top >= segment.userData.hitRect.bottom
      && y - hitbox.bottom <= segment.userData.hitRect.top
    ));
  }

  function getBonusPocketMetrics() {
    const bonusPocketScale = 1.55 * GATE_HOLE_COMPENSATION;
    return {
      pocketWidth: 2.4 * bonusPocketScale,
      pocketHeight: 2.2 * bonusPocketScale,
      outerMargin: 0.52,
      gapMargin: 0.42
    };
  }

  function activateBonusPocket(data, mode) {
    data.bonusActive = false;
    data.bonusCollected = false;
    data.bonusRect = null;
    data.bonusSide = null;
    data.bonusSlot.visible = false;
    data.bonusStar.visible = false;

    if (!mode.bonusEvery || data.ringNumber % mode.bonusEvery !== 0) {
      return;
    }

    const outerLeft = -data.outerWidth * 0.5;
    const outerRight = data.outerWidth * 0.5;
    const { pocketWidth, pocketHeight, outerMargin } = getBonusPocketMetrics();
    const preferredSide = data.ringNumber % 2 === 0 ? "left" : "right";
    const side = preferredSide;

    const centerY = THREE.MathUtils.clamp(
      data.gapY + Math.sin(data.ringNumber * 0.9) * 0.7,
      -data.outerHeight * 0.5 + pocketHeight * 0.5 + 0.38,
      data.outerHeight * 0.5 - pocketHeight * 0.5 - 0.38
    );

    let pocketLeft;
    let pocketRight;
    if (side === "left") {
      pocketLeft = outerLeft + outerMargin;
      pocketRight = pocketLeft + pocketWidth;
    } else {
      pocketRight = outerRight - outerMargin;
      pocketLeft = pocketRight - pocketWidth;
    }

    data.bonusRect = {
      left: pocketLeft,
      right: pocketRight,
      bottom: centerY - pocketHeight * 0.5,
      top: centerY + pocketHeight * 0.5
    };
    data.bonusSide = side;
    data.bonusActive = true;

    data.bonusSlot.visible = true;
    data.bonusSlot.scale.set(pocketRight - pocketLeft, pocketHeight, 1);
    data.bonusSlot.position.set((pocketLeft + pocketRight) * 0.5, centerY, 0.36);

    data.bonusStar.visible = true;
    data.bonusStar.position.set((pocketLeft + pocketRight) * 0.5, centerY, 0.7);
    data.bonusStar.rotation.z = data.ringNumber * 0.2;
  }

  function randomizeGate(gate, ringNumber, mode) {
    const data = gate.group.userData;
    const t = performance.now() * 0.001 + ringNumber * 0.38 + Math.random();
    const gapScale = getGapScale(Math.max(0, ringNumber - 1), mode);
    const bonusGate = !!mode.bonusEvery && ringNumber % mode.bonusEvery === 0;

    data.ringNumber = ringNumber;
    data.gapWidth = THREE.MathUtils.randFloat(2.4 * gapScale, 4.1 * gapScale) * GATE_HOLE_COMPENSATION;
    data.gapHeight = THREE.MathUtils.randFloat(2.2 * gapScale, 3.6 * gapScale) * GATE_HOLE_COMPENSATION;

    const maxGapX = Math.max(0, data.outerWidth * 0.5 - data.gapWidth * 0.5 - GATE_MARGIN);
    const maxGapY = Math.max(0, data.outerHeight * 0.5 - data.gapHeight * 0.5 - GATE_MARGIN);

    data.gapX = Math.sin(t * 1.6) * maxGapX;
    data.gapY = Math.cos(t * 1.2) * maxGapY * 0.88 + Math.min(0.28, maxGapY);
    data.gapY = THREE.MathUtils.clamp(data.gapY, -maxGapY, maxGapY);

    if (bonusGate) {
      const { pocketWidth, outerMargin, gapMargin } = getBonusPocketMetrics();
      const preferredSide = ringNumber % 2 === 0 ? "left" : "right";
      const oppositeBias = data.outerWidth * 0.18;
      const xPhase = Math.sin(t * 1.6) * 0.5 + 0.5;

      if (preferredSide === "left") {
        const minGapX = -data.outerWidth * 0.5 + outerMargin + pocketWidth + gapMargin + data.gapWidth * 0.5;
        const lowerBound = Math.min(maxGapX, Math.max(minGapX, oppositeBias));
        data.gapX = THREE.MathUtils.lerp(lowerBound, maxGapX, xPhase);
      } else {
        const maxGapXForRightPocket = data.outerWidth * 0.5 - outerMargin - pocketWidth - gapMargin - data.gapWidth * 0.5;
        const upperBound = Math.max(-maxGapX, Math.min(maxGapXForRightPocket, -oppositeBias));
        data.gapX = THREE.MathUtils.lerp(-maxGapX, upperBound, xPhase);
      }
    }

    data.cleared = false;
    data.fadeOpacity = 1;
    data.fadeActive = false;
    gate.group.visible = true;
    gate.group.scale.set(1, 1, 1);
    data.shell.forEach((segment) => {
      if (segment.userData.frontMaterial) {
        segment.userData.frontMaterial.opacity = data.baseShellOpacity;
      }
      if (segment.userData.backMaterial) {
        segment.userData.backMaterial.opacity = data.baseBackOpacity;
      }
      if (segment.userData.sideMaterial) {
        segment.userData.sideMaterial.opacity = data.baseSideOpacity;
      }
      if (segment.userData.trim?.material) {
        segment.userData.trim.material.opacity = data.baseTrimOpacity;
      }
    });

    const left = data.gapX - data.gapWidth * 0.5;
    const right = data.gapX + data.gapWidth * 0.5;
    const top = data.gapY + data.gapHeight * 0.5;
    const bottom = data.gapY - data.gapHeight * 0.5;

    data.accentTheme = mode.theme;
    data.accent.scale.set(1, 1, 1);
    data.accent.position.set(data.gapX, data.gapY, 0.45);
    data.accentRing.scale.setScalar(Math.min(data.gapHeight, data.gapWidth) * 0.205);
    data.accentRing.visible = mode.theme !== "sea" && mode.theme !== "space";
    data.accentDust.visible = data.accentRing.visible;
    const fishScale = Math.min(data.gapWidth * 0.34, data.gapHeight * 0.34);
    data.accentFish.scale.set(fishScale, fishScale, 1);
    data.accentFish.visible = mode.theme === "sea";
    const saturnScale = Math.min(data.gapWidth, data.gapHeight) * 0.34;
    data.accentSaturn.scale.setScalar(saturnScale);
    data.accentSaturn.visible = mode.theme === "space";
    data.accent.visible = true;
    data.safeRect = { left, right, top, bottom };

    activateBonusPocket(data, mode);
    layoutGateShell(data, THEMES[mode.theme], left, right, top, bottom);
  }

  function createSkyDecorations(cloudTextures = [], mountainTextures = []) {
    const group = new THREE.Group();
    group.userData.key = "sky";
    group.add(createClassicScenery("sky", PLAYER_Z));
    const mountainGlowTexture = createMountainGlowTexture();

    mountainTextures.forEach((texture, textureIndex) => {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texture,
          color: 0xdcefff,
          transparent: true,
          opacity: 0.96,
          depthWrite: false,
          depthTest: true,
          fog: false
        })
      );
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: mountainGlowTexture,
          color: 0x8bc5ff,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          depthTest: true,
          fog: false
        })
      );
      const aspect = texture.image ? texture.image.height / texture.image.width : THREE.MathUtils.randFloat(0.32, 0.52);
      const width = THREE.MathUtils.randFloat(22.5, 36);
      sprite.scale.set(width, width * aspect, 1);
      sprite.center.set(0.5, 0);
      sprite.renderOrder = -8;
      glow.center.set(0.5, 0);
      glow.scale.set(2.22, 1.35, 1);
      glow.position.z = -0.2;
      glow.renderOrder = -9;
      sprite.add(glow);
      sprite.userData.kind = "mountain";
      sprite.userData.speedFactor = THREE.MathUtils.randFloat(0.34, 0.62);
      sprite.userData.motionStartX = textureIndex % 2 === 0
        ? THREE.MathUtils.randFloat(-10.4, -5.6)
        : THREE.MathUtils.randFloat(5.6, 10.4);
      sprite.userData.motionDirection = textureIndex % 2 === 0 ? -1 : 1;
      sprite.userData.motionTravel = THREE.MathUtils.randFloat(8, 12);
      sprite.userData.motionSpeed = sprite.userData.motionTravel / 90;
      sprite.userData.reset = (initial = false) => {
        if (initial) {
          sprite.userData.baseZ = THREE.MathUtils.randFloat(-88, -58);
        }
        sprite.position.set(
          sprite.userData.motionStartX,
          getSkyMountainFloorY(sprite),
          sprite.userData.baseZ
        );
      };
      sprite.userData.reset(true);
      group.add(sprite);
    });

    cloudTextures.forEach((texture, textureIndex) => {
      for (let index = 0; index < 4; index += 1) {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0.26,
            depthWrite: false
          })
        );
        const width = THREE.MathUtils.randFloat(10, 18);
        sprite.scale.set(width, width * THREE.MathUtils.randFloat(0.42, 0.58), 1);
        sprite.material.rotation = THREE.MathUtils.randFloatSpread(0.08);
        sprite.userData.kind = "cloud";
        sprite.renderOrder = -7;
        sprite.userData.speedFactor = index < 2 ? 0.26 : 0.55;
        const side = index % 2 === 0 ? -1 : 1;
        sprite.userData.reset = (initial = false) => {
          sprite.position.set(
            side * THREE.MathUtils.randFloat(14, 25),
            THREE.MathUtils.randFloat(3, 14),
            initial ? -8 - (index * 2 + textureIndex) * 14 : -112
          );
        };
        sprite.userData.reset(true);
        sprite.userData.textureIndex = textureIndex;
        group.add(sprite);
      }
    });

    return group;
  }

  function createMountainGlowTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const context = canvas.getContext("2d");

    if (!context) {
      return new THREE.Texture();
    }

    const gradient = context.createRadialGradient(128, 118, 18, 128, 114, 120);
    gradient.addColorStop(0, "rgba(177, 225, 255, 0.95)");
    gradient.addColorStop(0.35, "rgba(118, 184, 255, 0.42)");
    gradient.addColorStop(0.68, "rgba(76, 132, 232, 0.12)");
    gradient.addColorStop(1, "rgba(76, 132, 232, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  const mountainView = new THREE.Vector3();
  function getSkyMountainFloorY(sprite) {
    if (!camera) {
      return TRACK_BOTTOM - 3.8;
    }

    // Sprite anchors face the camera. Solve for the bottom edge in view space,
    // including the downward pitch and any lateral camera movement.
    const view = camera.matrixWorldInverse;
    mountainView.set(sprite.position.x,0,sprite.userData.baseZ).applyMatrix4(view);
    const slope = 1.015 / camera.projectionMatrix.elements[5];
    return (slope * mountainView.z - mountainView.y) / (view.elements[5] - slope * view.elements[6]);
  }

  function pinSkyMountainsToViewportFloor() {
    const skyGroup = stageGroups.sky;
    if (!skyGroup?.visible) {
      return;
    }
    camera.updateMatrixWorld();

    skyGroup.children.forEach((item) => {
      if (item.userData.kind === "mountain") {
        item.position.y = getSkyMountainFloorY(item);
      }
    });
  }

  function createSeaDecorations(textures = {}) {
    const group = new THREE.Group();
    group.userData.key = "sea";
    group.add(createClassicScenery("sea", PLAYER_Z));

    for (let index = 0; index < 14; index += 1) {
      const column = new THREE.Group();
      for (let bubble = 0; bubble < 4; bubble += 1) {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(THREE.MathUtils.randFloat(0.14, 0.34), 12, 12),
          new THREE.MeshBasicMaterial({
            color: 0xb8ffff,
            transparent: true,
            opacity: 0.18 + bubble * 0.04
          })
        );
        sphere.position.set(
          THREE.MathUtils.randFloatSpread(0.5),
          bubble * THREE.MathUtils.randFloat(0.5, 0.9),
          THREE.MathUtils.randFloatSpread(0.2)
        );
        column.add(sphere);
      }

      column.userData.speedFactor = THREE.MathUtils.randFloat(0.42, 0.7);
      column.userData.reset = (initial = false) => {
        column.position.set(
          (index % 2 ? 1 : -1) * THREE.MathUtils.randFloat(7.4, 11),
          THREE.MathUtils.randFloat(-2.2, 4.8),
          initial ? THREE.MathUtils.randFloat(-190, -30) : -190 - Math.random() * 24
        );
      };
      column.userData.reset(true);
      group.add(column);
    }

    const decorationConfigs = [
      {
        key: "coral",
        count: 4,
        yMin: TRACK_BOTTOM - 0.25,
        yMax: TRACK_BOTTOM + 1.15,
        sideMin: 8.6,
        sideMax: 11.3,
        zMin: -210,
        zMax: -36,
        widthMin: 3.2,
        widthMax: 5.1,
        speedMin: 0.2,
        speedMax: 0.3,
        sway: 0.18,
        bob: 0.08,
        centerY: 0,
        opacity: 0.96
      },
      {
        key: "fish",
        count: 6,
        yMin: -2.2,
        yMax: 2.8,
        sideMin: 8.1,
        sideMax: 10.8,
        zMin: -220,
        zMax: -40,
        widthMin: 2.9,
        widthMax: 4.4,
        speedMin: 0.34,
        speedMax: 0.52,
        sway: 0.26,
        bob: 0.16,
        centerY: 0.5,
        opacity: 0.94
      },
      {
        key: "dolphin",
        count: 4,
        yMin: -1.8,
        yMax: 3.6,
        sideMin: 8.8,
        sideMax: 11.6,
        zMin: -216,
        zMax: -42,
        widthMin: 4.7,
        widthMax: 6.9,
        speedMin: 0.28,
        speedMax: 0.44,
        sway: 0.22,
        bob: 0.18,
        centerY: 0.5,
        opacity: 0.96
      },
    ];

    decorationConfigs.forEach((config) => {
      const texture = textures[config.key];
      if (!texture) {
        return;
      }
      const mirroredTexture = texture.clone();
      mirroredTexture.wrapS = THREE.RepeatWrapping;
      mirroredTexture.repeat.x = -1;
      mirroredTexture.offset.x = 1;
      mirroredTexture.needsUpdate = true;

      const aspect = texture.image?.height && texture.image?.width
        ? texture.image.height / texture.image.width
        : config.key === "coral" ? 1.1 : 0.58;

      for (let index = 0; index < config.count; index += 1) {
        const side = index % 2 === 0 ? -1 : 1;
        const material = new THREE.SpriteMaterial({
          map: side > 0 ? mirroredTexture : texture,
          transparent: true,
          opacity: config.opacity,
          depthWrite: false,
          depthTest: true,
          fog: false
        });
        const sprite = new THREE.Sprite(material);
        sprite.center.set(0.5, config.centerY);
        sprite.renderOrder = -4;
        sprite.userData.kind = "sea-image";
        sprite.userData.side = side;
        sprite.userData.speedFactor = THREE.MathUtils.randFloat(config.speedMin, config.speedMax);
        sprite.userData.swayAmount = THREE.MathUtils.randFloat(config.sway * 0.7, config.sway);
        sprite.userData.bobAmount = THREE.MathUtils.randFloat(config.bob * 0.65, config.bob);
        sprite.userData.bobSpeed = THREE.MathUtils.randFloat(0.7, 1.35);
        sprite.userData.phase = Math.random() * Math.PI * 2;
        sprite.userData.reset = (initial = false) => {
          const width = THREE.MathUtils.randFloat(config.widthMin, config.widthMax);
          sprite.userData.baseX = side * THREE.MathUtils.randFloat(config.sideMin, config.sideMax);
          sprite.userData.baseY = THREE.MathUtils.randFloat(config.yMin, config.yMax);
          sprite.position.set(
            sprite.userData.baseX,
            sprite.userData.baseY,
            initial ? THREE.MathUtils.randFloat(config.zMin, config.zMax) : config.zMin - Math.random() * 30
          );
          sprite.scale.set(width, width * aspect, 1);
        };
        sprite.userData.reset(true);
        group.add(sprite);
      }
    });

    return group;
  }

  function createSpaceDecorations(textures = {}) {
    const group = new THREE.Group();
    group.userData.key = "space";
    const decorationKeys = ["space03"];
    group.add(createSpaceDebris(PLAYER_Z));

    decorationKeys.forEach((key, textureIndex) => {
      const texture = textures[key];
      if (!texture) {
        return;
      }

      const mirroredTexture = texture.clone();
      mirroredTexture.wrapS = THREE.RepeatWrapping;
      mirroredTexture.repeat.x = -1;
      mirroredTexture.offset.x = 1;
      mirroredTexture.needsUpdate = true;

      const aspect = texture.image?.height && texture.image?.width
        ? texture.image.height / texture.image.width
        : THREE.MathUtils.randFloat(0.55, 1.2);

      for (let index = 0; index < 2; index += 1) {
        const side = index === 0 ? -1 : 1;
        const material = new THREE.SpriteMaterial({
          map: side > 0 ? mirroredTexture : texture,
          transparent: true,
          opacity: 0.96,
          depthWrite: false,
          depthTest: true,
          fog: false
        });
        const sprite = new THREE.Sprite(material);
        sprite.center.set(0.5, 0.5);
        sprite.renderOrder = -4;
        sprite.userData.kind = "space-image";
        sprite.userData.side = side;
        sprite.userData.speedFactor = THREE.MathUtils.randFloat(0.5, 0.84);
        sprite.userData.fadeActive = false;
        sprite.userData.fadeOpacity = 1;
        sprite.userData.swayAmount = THREE.MathUtils.randFloat(0.12, 0.28);
        sprite.userData.bobAmount = THREE.MathUtils.randFloat(0.08, 0.22);
        sprite.userData.bobSpeed = THREE.MathUtils.randFloat(0.5, 1.05);
        sprite.userData.phase = Math.random() * Math.PI * 2;
        sprite.userData.reset = (initial = false) => {
          const width = THREE.MathUtils.randFloat(3.8, 7.4);
          sprite.userData.baseX = side * THREE.MathUtils.randFloat(8.4, 13.4);
          sprite.userData.baseY = THREE.MathUtils.randFloat(-4.8, 5.6);
          sprite.position.set(
            sprite.userData.baseX,
            sprite.userData.baseY,
            initial
              ? THREE.MathUtils.randFloat(-210 - textureIndex * 5, -34)
              : -214 - Math.random() * 34
          );
          sprite.scale.set(width, width * aspect, 1);
          sprite.userData.fadeActive = false;
          sprite.userData.fadeOpacity = 1;
          sprite.material.opacity = 0.96;
        };
        sprite.userData.reset(true);
        group.add(sprite);
      }
    });

    return group;
  }

  function createCityDecorations(textures = {}) {
    const group = new THREE.Group();
    group.userData.key = "city";
    group.add(createClassicScenery("city", PLAYER_Z));
    const decorationKeys = ["city01", "city02", "city03", "city04", "city05"];

    decorationKeys.forEach((key, textureIndex) => {
      const texture = textures[key];
      if (!texture) {
        return;
      }

      const mirroredTexture = texture.clone();
      mirroredTexture.wrapS = THREE.RepeatWrapping;
      mirroredTexture.repeat.x = -1;
      mirroredTexture.offset.x = 1;
      mirroredTexture.needsUpdate = true;

      const aspect = texture.image?.height && texture.image?.width
        ? texture.image.height / texture.image.width
        : THREE.MathUtils.randFloat(0.7, 1.45);

      for (let index = 0; index < 2; index += 1) {
        const side = index === 0 ? -1 : 1;
        const material = new THREE.SpriteMaterial({
          map: side > 0 ? mirroredTexture : texture,
          transparent: true,
          opacity: 0.98,
          depthWrite: false,
          depthTest: true,
          fog: false
        });
        const sprite = new THREE.Sprite(material);
        sprite.center.set(0.5, 0.08);
        sprite.renderOrder = -4;
        sprite.userData.kind = "city-image";
        sprite.userData.side = side;
        sprite.userData.speedFactor = THREE.MathUtils.randFloat(0.78, 1.04);
        sprite.userData.swayAmount = THREE.MathUtils.randFloat(0.08, 0.18);
        sprite.userData.bobAmount = THREE.MathUtils.randFloat(0.03, 0.12);
        sprite.userData.bobSpeed = THREE.MathUtils.randFloat(0.55, 1.05);
        sprite.userData.phase = Math.random() * Math.PI * 2;
        sprite.userData.reset = (initial = false) => {
          const width = THREE.MathUtils.randFloat(4.8, 8.8);
          sprite.userData.baseX = side * THREE.MathUtils.randFloat(8.4, 13.1);
          sprite.userData.baseY = TRACK_BOTTOM - 0.8 + THREE.MathUtils.randFloat(-0.18, 0.12);
          sprite.position.set(
            sprite.userData.baseX,
            sprite.userData.baseY,
            initial
              ? THREE.MathUtils.randFloat(-210 - textureIndex * 6, -42)
              : -218 - Math.random() * 34
          );
          sprite.scale.set(width, width * aspect, 1);
        };
        sprite.userData.reset(true);
        group.add(sprite);
      }
    });

    return group;
  }

  function createStageGroups(cloudTextures = [], mountainTextures = [], seaDecorationTextures = {}, spaceDecorationTextures = {}, cityDecorationTextures = {}) {
    stageGroups.sky = createSkyDecorations(cloudTextures, mountainTextures);
    stageGroups.sea = createSeaDecorations(seaDecorationTextures);
    stageGroups.space = createSpaceDecorations(spaceDecorationTextures);
    stageGroups.city = createCityDecorations(cityDecorationTextures);

    Object.values(stageGroups).forEach((group) => {
      group.visible = false;
      sceneGroup.add(group);
    });
  }

  function applyTheme(themeKey) {
    const theme = THEMES[themeKey];
    applyBodyTheme(themeKey);

    if (scene) {
      scene.fog = new THREE.Fog(theme.sceneColor, theme.fogNear, theme.fogFar);
      scene.background = theme.key === "sky" || theme.key === "city" ? null : new THREE.Color(theme.sceneColor);
    }
    if (ambientLight) {
      ambientLight.intensity = theme.ambientIntensity;
    }
    if (hemiLight) {
      hemiLight.color.setHex(theme.hemiSky);
      hemiLight.groundColor.setHex(theme.hemiGround);
    }
    if (gateMaterial) {
      gateMaterial.color.setHex(theme.gateColor);
      gateMaterial.emissive.setHex(theme.gateEmissive);
      gateMaterial.emissiveIntensity = 0.9;
      gateMaterial.roughness = 0.28;
      gateMaterial.metalness = 0.16;
      gateMaterial.map = getGateSurfaceTexture(theme);
      gateMaterial.needsUpdate = true;
    }
    gates.forEach((gate) => {
      const accentRingMaterial = gate.group.userData?.accentRingMaterial;
      const sideStyle = getWallSideStyle(theme);
      gate.group.userData?.shell?.forEach((segment) => {
        if (segment.userData.frontMaterial) {
          segment.userData.frontMaterial.color.setHex(theme.gateColor);
          segment.userData.frontMaterial.emissive.setHex(theme.gateEmissive);
          segment.userData.frontMaterial.emissiveIntensity = 0.9;
          segment.userData.frontMaterial.roughness = 0.28;
          segment.userData.frontMaterial.metalness = 0.16;
          segment.userData.frontMaterial.map = getGateSurfaceTexture(theme, segment.userData.surfaceVariant ?? "default");
          segment.userData.frontMaterial.side = THREE.FrontSide;
          segment.userData.frontMaterial.needsUpdate = true;
        }
        if (segment.userData.backMaterial) {
          segment.userData.backMaterial.color.set(theme.gatePanelBottom);
          segment.userData.backMaterial.emissive.set("#000000");
          segment.userData.backMaterial.emissiveIntensity = 0;
          segment.userData.backMaterial.roughness = 0.28;
          segment.userData.backMaterial.metalness = 0.16;
          segment.userData.backMaterial.map = null;
          segment.userData.backMaterial.opacity = 0;
          segment.userData.backMaterial.needsUpdate = true;
        }
        if (segment.userData.sideMaterial) {
          segment.userData.sideMaterial.color.set(sideStyle.color);
          segment.userData.sideMaterial.emissive.set(sideStyle.emissive);
          segment.userData.sideMaterial.emissiveIntensity = sideStyle.emissiveIntensity;
          segment.userData.sideMaterial.roughness = sideStyle.roughness;
          segment.userData.sideMaterial.metalness = sideStyle.metalness;
          segment.userData.sideMaterial.map = null;
          segment.userData.sideMaterial.opacity = sideStyle.opacity;
          segment.userData.sideMaterial.needsUpdate = true;
        }
        segment.geometry = segment.userData.boxGeometry;
        const topFaceMaterial = ["inner-top", "inner-left", "inner-right", "inner-both-x"].includes(segment.userData.surfaceVariant)
          ? segment.userData.frontMaterial
          : segment.userData.sideMaterial;
        segment.material = [
          segment.userData.sideMaterial,
          segment.userData.sideMaterial,
          topFaceMaterial,
          segment.userData.sideMaterial,
          segment.userData.frontMaterial,
          segment.userData.backMaterial
        ];
        if (segment.userData.trim?.material) {
          segment.userData.trim.material.map = null;
          segment.userData.trim.material.opacity = 0;
          segment.userData.trim.material.needsUpdate = true;
        }
      });
      if (accentRingMaterial) {
        accentRingMaterial.color.setHex(0xffffff);
        accentRingMaterial.map = getGateRingColorTexture(theme);
        accentRingMaterial.alphaMap = getGateRingAlphaTexture();
        accentRingMaterial.emissive.setHex(theme.ringGlowColor ?? theme.accentColor);
        accentRingMaterial.emissiveIntensity = 1.18;
        accentRingMaterial.needsUpdate = true;
      }
      if (gate.group.userData) {
        gate.group.userData.baseShellOpacity = 1;
        gate.group.userData.baseBackOpacity = 0;
        gate.group.userData.baseSideOpacity = sideStyle.opacity;
        gate.group.userData.baseTrimOpacity = 0;
      }
    });
    if (gateTrimMaterial) {
      gateTrimMaterial.map = null;
      gateTrimMaterial.opacity = 0;
      gateTrimMaterial.needsUpdate = true;
    }
    if (gateAccentMaterial) {
      gateAccentMaterial.color.setHex(theme.accentColor);
      gateAccentMaterial.emissive.setHex(theme.accentColor);
    }
    if (gateRingMaterial) {
      gateRingMaterial.color.setHex(0xffffff);
      gateRingMaterial.map = getGateRingColorTexture(theme);
      gateRingMaterial.alphaMap = getGateRingAlphaTexture();
      gateRingMaterial.emissive.setHex(theme.ringGlowColor ?? theme.accentColor);
      gateRingMaterial.emissiveIntensity = 1.18;
      gateRingMaterial.needsUpdate = true;
    }
    if (bonusSlotMaterial) {
      bonusSlotMaterial.color.setHex(theme.accentColor);
    }
    if (bonusStarMaterial) {
      bonusStarMaterial.color.setHex(theme.bonusColor);
    }
    if (runway) {
      runway.material.emissive.setHex(theme.runwayColor);
    }
    if (trailMaterial) {
      trailMaterial.color.setHex(theme.trailColor);
    }
    if (windGroup?.userData?.particles) {
      windGroup.userData.particles.forEach((particle) => {
        particle.material.color.setHex(theme.trailColor);
      });
    }

    lineMaterials.forEach((material) => material.color.setHex(theme.lineColor));
    railMaterials.forEach((material) => material.color.setHex(theme.railColor));

    if (starField?.material) {
      starField.visible = theme.key === "space";
      starField.material.color.setHex(theme.key === "city" ? 0x97ff8a : 0xffffff);
      starField.material.opacity = theme.key === "sky" ? 0.52 : 0.7;
    }

    Object.entries(stageGroups).forEach(([key, group]) => {
      group.visible = key === themeKey;
    });
  }

  function layoutGates(mode) {
    gates.forEach((gate, index) => {
      if (index < GATE_COUNT) {
        gate.group.position.z = -46 - index * GATE_SPACING;
        const ringNumber = index + 1;
        if (shouldRenderGate(ringNumber, mode)) {
          randomizeGate(gate, ringNumber, mode);
        } else {
          hideGate(gate);
        }
      } else {
        hideGate(gate);
      }
    });
  }

  function shouldRenderGate(ringNumber, mode) {
    return !Number.isFinite(mode.targetRings) || ringNumber <= mode.targetRings;
  }

  function hideGate(gate) {
    const data = gate.group.userData;
    gate.group.visible = false;
    gate.group.position.z = -999;
    data.cleared = true;
    data.safeRect = null;
    data.bonusRect = null;
    data.bonusActive = false;
    data.bonusCollected = false;
    data.accent.visible = false;
    data.bonusSlot.visible = false;
    data.bonusStar.visible = false;
  }

  function nextGateRingNumber(currentRingNumber, mode) {
    if (!Number.isFinite(mode.targetRings)) {
      return currentRingNumber + GATE_COUNT;
    }

    return ((currentRingNumber + GATE_COUNT - 1) % mode.targetRings) + 1;
  }

  function placeGateAtQueueTail(gate) {
    const otherVisibleGates = gates
      .filter((candidate) => candidate !== gate && candidate.group.visible)
      .map((candidate) => candidate.group.position.z);
    gate.group.position.z = (otherVisibleGates.length ? Math.min(...otherVisibleGates) : -24) - GATE_SPACING;
  }

  function resetBursts() {
    burstPool.splice(0).forEach((particle) => {
      sceneGroup.remove(particle);
      particle.geometry.dispose();
      particle.material.dispose();
    });
  }

  function resetPlayerPose() {
    if (!player) {
      return;
    }

    const cameraRig = getCameraRigConfig();
    player.position.set(0, 0.1, PLAYER_Z);
    player.rotation.set(0, 0, 0);
    player.visible = state.running;
    mitchie.reset();
    camera.fov = cameraRig.fov;
    camera.updateProjectionMatrix();
    camera.position.set(0, cameraRig.baseY, cameraRig.baseZ);
    camera.lookAt(0, 0.1, cameraRig.lookZ);
  }

  function resetPreviewScene(modeKey) {
    state.previewModeKey = modeKey;
    applyTheme(MODES[modeKey].theme);
    if (initialized) {
      layoutGates(MODES[modeKey]);
      resetPlayerPose();
    }
    syncUi();
  }

  function openIntro() {
    state.running = false;
    state.screen = "intro";
    state.musicPreviewPlaying = false;
    state.musicShuffle = false;
    state.musicAutoPlay = false;
    state.musicRepeat = false;
    state.musicRepeatOne = false;
    state.musicShuffleBag = [];
    stopBgmTracks(true);
    setMessage("");
    resetPreviewScene("sky");
  }

  function openMusicMode(trackKey = state.musicTrackKey) {
    void requestPortraitLock();
    state.running = false;
    state.screen = "music";
    state.musicTrackKey = trackKey;
    state.musicPreviewPlaying = false;
    state.musicShuffle = false;
    state.musicAutoPlay = false;
    state.musicRepeat = false;
    state.musicRepeatOne = false;
    state.musicHistory = [];
    state.musicHistoryIndex = -1;
    state.musicShuffleBag = [];
    stopBgmTracks(true);
    setMessage("");
    resetPreviewScene(previewModeKeyForMusicTrack(trackKey));
  }

  function openSelect(modeKey = state.previewModeKey) {
    void requestPortraitLock();
    state.running = false;
    state.screen = "select";
    state.musicPreviewPlaying = false;
    state.musicShuffle = false;
    state.musicAutoPlay = false;
    state.musicRepeat = false;
    state.musicRepeatOne = false;
    state.musicShuffleBag = [];
    stopBgmTracks(true);
    resetPreviewScene(modeKey);
  }

  window.__openGameMode = openGameMode;

  window.__openMusicMode = function () {
    openMusicMode();
  };

  window.__openIntro = function () {
    openIntro();
  };

  function showResultScreen(modeKey, outcome = state.resultOutcome) {
    state.screen = "result";
    setMessage("");
    resetPreviewScene(modeKey);
    if (outcome === "clear") {
      void syncStageBgm(true, "clear", modeKey);
    } else if (outcome === "failed") {
      void syncStageBgm(true, "failed", modeKey);
    }
  }

  function finishRun(clear) {
    const mode = currentMode();
    const modeName = MODE_DISPLAY_NAMES[mode.key] || mode.key;

    state.running = false;
    state.musicPreviewPlaying = false;
    stopBgmTracks(false);
    showHonors(mode.key === "ocean" ? honorsForRun(ocean.run) : []);
    if (mode.key === "ocean") {
      const run = ocean.run;
      const records = [
        [resultBest, state.score > state.bests.ocean],
        [resultBestCombo, run.maxCombo > state.bests.oceanCombo],
        [resultBestTime, !state.bests.oceanTime || Math.round(state.runElapsed*1000) < Math.round(state.bests.oceanTime*1000)]
      ];
      for (const [field, improved] of records) {
        field.parentElement.classList.toggle("new-record", improved);
      }
      document.querySelector("#rushRank").textContent = "RANK " + rankForRun(run);
      state.bests.oceanCombo = Math.max(state.bests.oceanCombo, ocean.run.maxCombo);
      state.bests.oceanTime = Math.min(state.bests.oceanTime || Infinity, state.runElapsed);
    }
    state.bests[mode.key] = Math.max(state.bests[mode.key], state.score);
    saveBests();

    if (mode.key === "ocean") {
      state.resultOutcome = "clear";
      state.resultTitle = "Ocean Rush";
      state.resultLead = `リング ${ocean.run.rings}/${RING_COUNT}（虹 ${ocean.run.rainbows}）・サカナ ${ocean.run.fish} 匹・星 ${ocean.run.stars} 個`;
      state.screen = "result";
      syncUi();
      void syncStageBgm(true, "clear", "ocean");
      return;
    }

    if (clear) {
      state.resultOutcome = "clear";
      state.resultTitle = `${modeName} Clear`;
      if (mode.key === "city") {
        state.resultLead = `Score ${state.score} / ENDLESS \u3092\u8d70\u7834\u3057\u307e\u3057\u305f\u3002`;
      } else {
        state.resultLead = `${mode.targetRings} WALL \u3067\u30af\u30ea\u30a2\u3002${mode.difficulty} \u30b3\u30fc\u30b9\u3092\u8d70\u308a\u5207\u308a\u307e\u3057\u305f\u3002`;
      }
      playSfx("stage");
    } else {
      state.resultOutcome = "failed";
      state.resultTitle = mode.key === "city" ? `${modeName} Nice Run` : `${modeName} Failed`;
      state.resultLead = mode.key === "city"
        ? "\u661f\u3092\u53d6\u308b\u3068\u30dc\u30fc\u30ca\u30b9\u30dd\u30a4\u30f3\u30c8\uff01"
        : `${mode.targetRings} WALL\u3092\u76ee\u6307\u3057\u3066\u518d\u6311\u6226\u3057\u3066\u307f\u3088\u3046\uff01`;
      playSfx("hit");
    }

    showResultScreen(mode.key, state.resultOutcome);
  }

  function spawnBurst(color, position, amount, scale = 0.08) {
    if (!sceneGroup) {
      return;
    }

    for (let index = 0; index < amount; index += 1) {
      const particle = new THREE.Mesh(
        new THREE.OctahedronGeometry(scale, 0),
        burstMaterial.clone()
      );
      particle.material.color = new THREE.Color(color);
      particle.material.opacity = 1;
      particle.position.copy(position);
      particle.userData.velocity = new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(5.6),
        THREE.MathUtils.randFloatSpread(3.8),
        THREE.MathUtils.randFloatSpread(4.8)
      );
      particle.userData.life = THREE.MathUtils.randFloat(0.3, 0.9);
      particle.userData.maxLife = particle.userData.life;
      burstPool.push(particle);
      sceneGroup.add(particle);
    }
  }

  function spawnRingBurst(gate) {
    const data = gate.group.userData;
    const theme = THEMES[currentMode().theme];
    const ringCenter = new THREE.Vector3(data.gapX, data.gapY, PLAYER_Z - 0.4);

    for (let index = 0; index < 18; index += 1) {
      const theta = (index / 18) * Math.PI * 2;
      const fragment = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 0.12),
        burstMaterial.clone()
      );
      fragment.material.color = new THREE.Color(theme.burstColor);
      fragment.material.opacity = 1;

      const ringX = Math.cos(theta) * data.gapWidth * 0.28;
      const ringY = Math.sin(theta) * data.gapHeight * 0.34;
      fragment.position.set(ringCenter.x + ringX, ringCenter.y + ringY, ringCenter.z);
      fragment.userData.velocity = new THREE.Vector3(
        ringX * 2.2 + THREE.MathUtils.randFloatSpread(1.4),
        ringY * 2.2 + THREE.MathUtils.randFloatSpread(1.2),
        THREE.MathUtils.randFloatSpread(2.4)
      );
      fragment.userData.life = THREE.MathUtils.randFloat(0.22, 0.42);
      fragment.userData.maxLife = fragment.userData.life;
      burstPool.push(fragment);
      sceneGroup.add(fragment);
    }
  }

  function ensureAudioContext() {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") {
      return audioContext.resume().then(() => audioContext);
    }
    return Promise.resolve(audioContext);
  }

  function unlockGameAudio() {
    if (!state.soundEnabled || !(window.AudioContext || window.webkitAudioContext)) return;
    try {
      void ensureAudioContext().catch(() => {});
    } catch {
      // The regular HTML audio player remains available on restricted browsers.
    }
  }

  function playAudioSfx(type, combo) {
    const track = sfxTracks[type];
    if (!track || !state.soundEnabled) {
      return false;
    }

    const rate = type === "clear" ? 2 ** (Math.min(9, Math.floor(combo/5))/12) : 1;
    if (state.modeKey === "ocean" && state.running && oceanSfx.play(audioContext,type,rate)) {
      return true;
    }
    try {
      track.pause();
      track.currentTime = 0;
      if (type === "clear") {
        track.preservesPitch = false;
        track.playbackRate = rate;
      }
      const playPromise = track.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          return;
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  function playComboChime(ctx, combo) {
    const notes = combo >= 100 ? [523,659,784,1047,1319] : [523,659,784];
    notes.forEach((frequency,i) => {
      const start = ctx.currentTime + .06 + i*.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.12,start+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.26);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start+.27);
    });
  }

  function playSfx(type, combo = 0) {
    gamepad.vibrate(type);
    if (!state.soundEnabled) {
      return;
    }

    if (isMilestone(combo) && audioContext?.state === "running") playComboChime(audioContext,combo);
    if (playAudioSfx(type,combo)) {
      return;
    }

    if (!window.AudioContext && !window.webkitAudioContext) {
      return;
    }

    ensureAudioContext().then((ctx) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const config = {
        clear: { frequency: 520, endFrequency: 760, duration: 0.12, type: "triangle" },
        hit: { frequency: 180, endFrequency: 80, duration: 0.2, type: "sawtooth" },
        stage: { frequency: 340, endFrequency: 520, duration: 0.18, type: "triangle" },
        bonus: { frequency: 640, endFrequency: 980, duration: 0.16, type: "square" }
      }[type];

      if (!config) {
        return;
      }

      oscillator.type = config.type;
      oscillator.frequency.setValueAtTime(config.frequency, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(config.endFrequency, ctx.currentTime + config.duration);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + config.duration);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + config.duration);
    }).catch(() => {
      return;
    });
  }

  async function syncBgmPlayback(reset = false, trackType = "main") {
    const activeTrack = trackType === "clear" ? clearBgm : bgm;
    if (trackType === "main") {
      ensureMainBgmTrack(state.modeKey);
    }
    if (reset) {
      activeTrack.currentTime = 0;
    }
    if (!state.soundEnabled) {
      stopBgmTracks(false);
      return;
    }

    if (trackType === "clear") {
      bgm.pause();
    } else {
      clearBgm.pause();
    }

    try {
      await activeTrack.play();
    } catch {
      if ((trackType === "clear" || trackType === "failed") && activeTrack !== bgm) {
        try {
          bgm.pause();
          clearBgm.pause();
          failedBgm.pause();
          bgm.src = activeTrack.src;
          bgm.loop = true;
          if (reset) {
            bgm.currentTime = 0;
          }
          await bgm.play();
          return;
        } catch {
          // Fall through to the user-facing retry message.
        }
      }
      setMessage("BGM \u306e\u518d\u751f\u3092\u59cb\u3081\u3089\u308c\u307e\u305b\u3093\u3067\u3057\u305f\u3002SOUND ON \u306e\u72b6\u614b\u3067\u753b\u9762\u3092\u4e00\u5ea6\u30bf\u30c3\u30d7\u307e\u305f\u306f\u30af\u30ea\u30c3\u30af\u3057\u3066\u304b\u3089\u3001\u3082\u3046\u4e00\u5ea6\u304a\u8a66\u3057\u304f\u3060\u3055\u3044\u3002");
    }
  }

  async function syncStageBgm(reset = false, trackType = "main", modeKey = state.modeKey, prepared) {
    stopBgmTracks(false);
    if (!state.soundEnabled) return;

    if (trackType === "main") {
      const track = SOUNDTRACKS[resolveTrackKeyForMode(modeKey)];
      void loopBgm.play(audioContext, track, bgm.volume, () => {
        if (state.paused) {
          ensureMainBgmTrack(modeKey);
          if (reset) bgm.currentTime = 0;
          resumeHtmlBgm = true;
          return;
        }
        void playHtmlStageBgm(reset, trackType, modeKey);
      }, null, prepared);
      return;
    }
    await playHtmlStageBgm(reset, trackType, modeKey);
  }

  async function playHtmlStageBgm(reset, trackType, modeKey) {
    const activeTrack = trackType === "clear"
      ? clearBgm
      : trackType === "failed"
        ? failedBgm
        : bgm;

    bgm.loop = true;
    clearBgm.loop = true;
    failedBgm.loop = true;

    if (trackType === "main") {
      ensureMainBgmTrack(modeKey);
    }

    if (reset) {
      activeTrack.currentTime = 0;
    }

    try {
      await activeTrack.play();
    } catch {
      setMessage("BGM \u306e\u518d\u751f\u3092\u59cb\u3081\u3089\u308c\u307e\u305b\u3093\u3067\u3057\u305f\u3002SOUND ON \u306e\u72b6\u614b\u3067\u753b\u9762\u3092\u4e00\u5ea6\u30bf\u30c3\u30d7\u307e\u305f\u306f\u30af\u30ea\u30c3\u30af\u3057\u3066\u304b\u3089\u3001\u3082\u3046\u4e00\u5ea6\u304a\u8a66\u3057\u304f\u3060\u3055\u3044\u3002");
    }
  }

  async function playMusicPreview(trackKey = state.musicTrackKey, options = {}) {
    const { skipHistory = false } = options;
    state.musicTrackKey = trackKey;
    state.musicPreviewPlaying = true;
    if (!skipHistory) {
      pushMusicHistory(trackKey);
    }
    resetPreviewScene(previewModeKeyForMusicTrack(trackKey));
    syncUi();

    if (MUSIC_TRACK_META[trackKey]?.locked) {
      state.musicPreviewPlaying = false;
      syncUi();
      setMessage("\u3053\u306e\u66f2\u306f\u307e\u3060\u6e96\u5099\u4e2d\u3067\u3059\u3002\u307b\u304b\u306eBGM\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002");
      return;
    }

    if (!state.soundEnabled) {
      setMessage("SOUND ON \u3092\u6709\u52b9\u306b\u3057\u3066\u304b\u3089\u3001\u3082\u3046\u4e00\u5ea6\u66f2\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002");
      return;
    }

    stopBgmTracks(true);
    syncMusicPreviewLoopState();
    if (trackKey === "ocean") unlockGameAudio();

    try {
      if (trackKey === "clear") {
        await clearBgm.play();
      } else if (trackKey === "failed") {
        await failedBgm.play();
      } else {
        ensureBgmTrackByKey(trackKey);
        await bgm.play();
        if (trackKey === "ocean" && state.musicRepeatOne) syncOceanRepeat();
      }
      setMessage("");
    } catch (error) {
      if (error.name === "AbortError" || state.musicTrackKey !== trackKey) return;
      state.musicPreviewPlaying = false;
      syncUi();
      setMessage("BGM \u306e\u518d\u751f\u3092\u59cb\u3081\u3089\u308c\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u5225\u306e\u66f2\u3092\u9078\u3076\u304b\u3001\u753b\u9762\u3092\u4e00\u5ea6\u30bf\u30c3\u30d7\u307e\u305f\u306f\u30af\u30ea\u30c3\u30af\u3057\u3066\u304b\u3089\u3082\u3046\u4e00\u5ea6\u304a\u8a66\u3057\u304f\u3060\u3055\u3044\u3002");
    }
  }

  async function enableMusicAutoPlay() {
    state.musicAutoPlay = true;
    if (state.musicShuffle) {
      resetShuffleBag(state.musicTrackKey);
    } else {
      state.musicShuffleBag = [];
    }

    if (!state.musicPreviewPlaying) {
      await playMusicPreview(state.musicTrackKey || getOrderedPlayableMusicTrackKeys()[0] || "sky");
      return;
    }

    syncMusicPreviewLoopState();
    syncUi();
  }

  function toggleMusicShuffle() {
    state.musicShuffle = !state.musicShuffle;
    if (state.musicShuffle) {
      resetShuffleBag(state.musicTrackKey);
    } else {
      state.musicShuffleBag = [];
    }
    syncUi();
  }

  function toggleMusicRepeat() {
    if (!state.musicRepeat && !state.musicRepeatOne) {
      state.musicRepeat = true;
      state.musicRepeatOne = false;
    } else if (state.musicRepeat) {
      state.musicRepeat = false;
      state.musicRepeatOne = true;
    } else {
      state.musicRepeat = false;
      state.musicRepeatOne = false;
    }
    syncMusicPreviewLoopState();
    syncOceanRepeat();
    syncUi();
  }

  async function playPreviousMusicPreview() {
    if (!canPlayPreviousMusicTrack()) {
      return;
    }

    if (state.musicShuffle) {
      state.musicHistoryIndex -= 1;
      await playMusicPreview(state.musicHistory[state.musicHistoryIndex], { skipHistory: true });
      return;
    }

    const previousTrackKey = getSequentialMusicTrackKey(-1, state.musicTrackKey);
    if (previousTrackKey) {
      await playMusicPreview(previousTrackKey);
    }
  }

  async function playNextMusicPreview() {
    if (state.musicAutoPlay) {
      const nextTrackKey = getNextAutoTrackKey();
      if (!nextTrackKey) {
        state.musicAutoPlay = false;
        state.musicPreviewPlaying = false;
        stopBgmTracks(false);
        syncUi();
        return;
      }
      await playMusicPreview(nextTrackKey);
      return;
    }

    if (!canPlayNextMusicTrack()) {
      return;
    }

    if (state.musicShuffle) {
      if (state.musicHistoryIndex < state.musicHistory.length - 1) {
        state.musicHistoryIndex += 1;
        await playMusicPreview(state.musicHistory[state.musicHistoryIndex], { skipHistory: true });
        return;
      }

      const shuffledTrackKey = drawShuffleTrack(state.musicTrackKey);
      if (shuffledTrackKey) {
        await playMusicPreview(shuffledTrackKey);
      }
      return;
    }

    const nextTrackKey = getSequentialMusicTrackKey(1, state.musicTrackKey);
    if (nextTrackKey) {
      await playMusicPreview(nextTrackKey);
    }
  }

  function stopMusicPreview(reset = true) {
    state.musicPreviewPlaying = false;
    state.musicAutoPlay = false;
    state.musicShuffle = false;
    state.musicRepeat = false;
    state.musicRepeatOne = false;
    state.musicShuffleBag = [];
    stopBgmTracks(reset);
    syncUi();
  }

  function updateTunnel() {
    tunnelLines.children.forEach((line) => {
      if (line.userData.baseZ === undefined) {
        return;
      }
      const loopDistance = 220;
      const moved = ((state.time * (state.running ? state.speed : 8) * 0.82) + Math.abs(line.userData.baseZ)) % loopDistance;
      line.position.z = 28 - moved;
    });
  }

  function updateStars(delta) {
    if (!starField.visible) return;
    const positions = starField.geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      let z = positions.getZ(index) + delta * ((state.running ? state.speed : 7) * 1.5 + index * 0.003);
      if (z > 36) {
        z = -200;
      }
      positions.setZ(index, z);
    }
    positions.needsUpdate = true;
  }

  function updateDecorations(delta) {
    Object.entries(stageGroups).forEach(([key, group]) => {
      if (!group.visible) {
        return;
      }

      group.children.forEach((item) => {
        if (item.userData.update) {
          item.userData.update(delta, state.running ? state.speed : 7.5);
          return;
        }
        if (key === "sky" && item.userData.kind === "mountain") {
          item.position.x += delta * item.userData.motionSpeed * item.userData.motionDirection;
          if (
            (item.userData.motionDirection < 0 && item.position.x < item.userData.motionStartX - item.userData.motionTravel)
            || (item.userData.motionDirection > 0 && item.position.x > item.userData.motionStartX + item.userData.motionTravel)
          ) {
            item.position.x = item.userData.motionStartX + item.userData.motionTravel * item.userData.motionDirection;
          }
          item.position.z = item.userData.baseZ;
          return;
        }

        item.position.z += delta * (state.running ? state.speed : 7.5) * item.userData.speedFactor;
        if (key === "space" && !item.userData.fadeActive && item.position.z >= PLAYER_Z) {
          item.userData.fadeActive = true;
        }
        if (key === "space") {
          item.userData.fadeOpacity = item.userData.fadeActive
            ? Math.max(0.18, item.userData.fadeOpacity - delta * 1.4)
            : 1;
          item.material.opacity = item.userData.fadeOpacity;
        }
        if (item.position.z > 28) {
          item.userData.reset();
        }

        if (key === "sky") {
          item.position.y += Math.sin(state.time * 0.8 + item.position.z * 0.02) * delta * 0.26;
        } else if (key === "sea") {
          if (item.userData.kind === "sea-image") {
            item.position.x = item.userData.baseX
              + Math.sin(state.time * item.userData.bobSpeed + item.userData.phase + item.position.z * 0.012)
                * item.userData.swayAmount;
            item.position.y = item.userData.baseY
              + Math.cos(state.time * (item.userData.bobSpeed * 0.86) + item.userData.phase)
                * item.userData.bobAmount;
          } else {
            item.position.x += Math.sin(state.time * 1.2 + item.position.z * 0.04) * delta * 0.18;
          }
        } else if (key === "space") {
          if (item.userData.kind === "space-image") {
            item.position.x = item.userData.baseX
              + Math.sin(state.time * item.userData.bobSpeed + item.userData.phase + item.position.z * 0.01)
                * item.userData.swayAmount;
            item.position.y = item.userData.baseY
              + Math.cos(state.time * (item.userData.bobSpeed * 0.84) + item.userData.phase)
                * item.userData.bobAmount;
          }
        } else if (key === "city") {
          if (item.userData.kind === "city-image") {
            item.position.x = item.userData.baseX
              + Math.sin(state.time * item.userData.bobSpeed + item.userData.phase + item.position.z * 0.01)
                * item.userData.swayAmount;
            item.position.y = item.userData.baseY
              + Math.cos(state.time * (item.userData.bobSpeed * 0.82) + item.userData.phase)
                * item.userData.bobAmount;
          } else {
            item.rotation.y = Math.sin(state.time * 0.4 + item.position.z * 0.02) * 0.06;
          }
        }
      });
    });
  }

  function updateTrail() {
    trailMesh.visible = true;
    trailMesh.position.x = player.position.x;
    trailMesh.scale.x = THREE.MathUtils.lerp(trailMesh.scale.x, 0.72 + Math.abs(state.playerVelocityX) * 0.012, 0.14);
    trailMesh.material.opacity = 0.18 + Math.min(0.18, state.speed * 0.004);

    if (!windGroup?.userData?.particles) {
      return;
    }

    windGroup.visible = true;
    windGroup.position.set(player.position.x, player.position.y + 0.12, PLAYER_Z - 0.6);
    const speedFactor = THREE.MathUtils.clamp((state.speed - 12) / 26, 0.16, 1.3);
    const lateralFlow = THREE.MathUtils.clamp(state.playerVelocityX * 0.0032, -0.55, 0.55);
    const verticalFlow = THREE.MathUtils.clamp(state.playerVelocityY * 0.0021, -0.26, 0.26);
    const driftSpeed = 0.3 + speedFactor * 0.42;

    windGroup.userData.particles.forEach((particle, index) => {
      const flow = (state.time * driftSpeed + particle.userData.offset) % 1;
      const fade = 1 - flow;
      const flutter = state.time * particle.userData.swaySpeed + particle.userData.phase;
      particle.position.x = Math.sin(flutter) * particle.userData.orbit + Math.sin(flow * Math.PI * 2) * particle.userData.spreadX * 0.14 - lateralFlow * (0.12 + index * 0.006);
      particle.position.y = particle.userData.spreadY + Math.cos(flutter) * 0.06 - verticalFlow * 0.28;
      particle.position.z = -0.8 + flow * (3.8 + particle.userData.driftZ + speedFactor * 3.2);
      particle.scale.setScalar(0.42 + fade * 0.58 + speedFactor * 0.2);
      particle.material.opacity = (0.03 + speedFactor * 0.1) * fade;
    });
  }

  function updateBursts(delta) {
    for (let index = burstPool.length - 1; index >= 0; index -= 1) {
      const particle = burstPool[index];
      particle.userData.life -= delta;
      particle.position.addScaledVector(particle.userData.velocity, delta);
      particle.material.opacity = particle.userData.life / particle.userData.maxLife;
      particle.scale.setScalar(1 + (1 - particle.material.opacity) * 1.8);

      if (particle.userData.life <= 0) {
        sceneGroup.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        burstPool.splice(index, 1);
      }
    }
  }

  function updateMovement(delta) {
    const horizontal = gamepad.movement.x || (keyboard.has("arrowright") || keyboard.has("d") ? 1 : 0)
      - (keyboard.has("arrowleft") || keyboard.has("a") ? 1 : 0);
    const vertical = gamepad.movement.y || (keyboard.has("arrowup") || keyboard.has("w") ? 1 : 0)
      - (keyboard.has("arrowdown") || keyboard.has("s") ? 1 : 0);

    if (!horizontal && !vertical) {
      return;
    }

    state.targetX = THREE.MathUtils.clamp(
      state.targetX + horizontal * delta * 8.5,
      -TRACK_HALF_WIDTH + 0.42,
      TRACK_HALF_WIDTH - 0.42
    );
    setTargetHeight(state.targetY + vertical * delta * 7.2);
  }

  function setTargetHeight(value) {
    state.targetY = state.modeKey === "ocean"
      ? THREE.MathUtils.clamp(value, -3.4, 3.4)
      : THREE.MathUtils.clamp(value, TRACK_BOTTOM + 0.38, TRACK_TOP - 0.3);
  }

  function updatePlayer(delta) {
    const cameraRig = getCameraRigConfig();
    updateMovement(delta);

    const previousX = player.position.x;
    const previousY = player.position.y;
    player.position.x = THREE.MathUtils.lerp(player.position.x, state.targetX, 1 - Math.exp(-delta * 10));
    player.position.y = THREE.MathUtils.lerp(player.position.y, state.targetY, 1 - Math.exp(-delta * 10));
    player.position.z = PLAYER_Z;

    state.playerVelocityX = (player.position.x - previousX) / Math.max(delta, 0.001);
    state.playerVelocityY = (player.position.y - previousY) / Math.max(delta, 0.001);

    mitchie.fly(delta, state.playerVelocityX, state.playerVelocityY, state.speed);
    state.hitFlashTime = Math.max(0, state.hitFlashTime - delta);
    player.visible = Math.floor(state.hitFlashTime * 16) % 2 === 0;

    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      player.position.x * cameraRig.runXFactor,
      1 - Math.exp(-delta * cameraRig.runXFollowSpeed)
    );
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, cameraRig.baseY + player.position.y * cameraRig.runYFactor, 1 - Math.exp(-delta * 4));
    camera.position.z = cameraRig.baseZ + state.shake;
    camera.lookAt(player.position.x * cameraRig.lookXFactor, player.position.y * cameraRig.lookYFactor, cameraRig.lookZ);
    updateTrail();
  }

  function updateGateVisuals(gate, delta) {
    const data = gate.group.userData;
    if (!gate.group.visible) {
      return;
    }

    if (data.fadeActive) {
      data.fadeOpacity = Math.max(0.18, data.fadeOpacity - delta * 1.4);
    } else {
      data.fadeOpacity = 1;
    }
    data.shell.forEach((segment) => {
      if (segment.userData.frontMaterial) {
        segment.userData.frontMaterial.opacity = Math.max(0.05, data.fadeOpacity * data.baseShellOpacity);
      }
      if (segment.userData.backMaterial) {
        segment.userData.backMaterial.opacity = Math.max(0, data.fadeOpacity * data.baseBackOpacity);
      }
      if (segment.userData.sideMaterial) {
        segment.userData.sideMaterial.opacity = Math.max(0, data.fadeOpacity * data.baseSideOpacity);
      }
      if (segment.userData.trim?.material) {
        segment.userData.trim.material.opacity = data.baseTrimOpacity > 0
          ? Math.max(0.12, data.fadeOpacity * data.baseTrimOpacity)
          : 0;
      }
    });

    if (data.accentTheme === "sea") {
      data.accent.rotation.z = Math.sin(state.time * 3.4 + data.ringNumber * 0.35) * 0.16;
      data.accentFish.position.x = Math.sin(state.time * 5 + data.ringNumber) * 0.12;
      data.accentSaturn.rotation.y = 0;
      data.accentDust.visible = false;
    } else if (data.accentTheme === "space") {
      data.accent.rotation.z += delta * 0.42;
      data.accentSaturn.rotation.y = 0;
      data.accentSaturn.rotation.z = 0;
      data.accentFish.position.x = 0;
      data.accentDust.visible = false;
    } else {
      data.accent.rotation.z = 0;
      data.accentRing.rotation.y = Math.sin(state.time * 1.6 + data.ringNumber) * 0.24;
      data.accentFish.position.x = 0;
      data.accentSaturn.rotation.y = 0;
      data.accentDust.visible = data.accentRing.visible && data.accent.visible;
      if (data.accentDust.visible) {
        data.accentDustParticles.forEach((dust, index) => {
          const orbit = state.time * dust.userData.orbitSpeed + dust.userData.orbitPhase + data.ringNumber * 0.17;
          dust.position.set(
            Math.cos(orbit) * data.gapHeight * 0.09 * dust.userData.orbitRadiusX,
            Math.sin(orbit * 1.1) * data.gapWidth * 0.075 * dust.userData.orbitRadiusY + dust.userData.floatOffset,
            0.08 + Math.sin(orbit * 1.7 + index) * 0.06
          );
          const sparkle = 0.28 + (Math.sin(state.time * 5.2 + dust.userData.pulseOffset) * 0.5 + 0.5) * 0.34;
          dust.material.opacity = sparkle + 0.12;
          dust.scale.setScalar(0.92 + sparkle * 0.95);
        });
      }
    }

    if (data.bonusStar.visible) {
      data.bonusStar.rotation.z += delta * 4;
      const pulse = (0.9 + Math.sin(state.time * 10 + data.ringNumber) * 0.12) * 3;
      data.bonusStar.scale.setScalar(pulse);
      data.bonusSlot.material.opacity = 0.32 + Math.sin(state.time * 7 + data.ringNumber) * 0.1;
    }
  }

  function checkGate(gate) {
    if (!gate.group.visible) {
      return;
    }

    const data = gate.group.userData;
    const mode = currentMode();
    const theme = THEMES[mode.theme];

    if (!data.cleared && gate.group.position.z >= PLAYER_Z) {
      data.cleared = true;
      const hitsVisibleWall = pointHitsVisibleWall(data, player.position.x, player.position.y, PLAYER_HITBOX);
      const insideMain = playerFitsRect(player.position.x, player.position.y, data.safeRect, PLAYER_HITBOX);
      const insideBonus = data.bonusActive && playerFitsRect(player.position.x, player.position.y, data.bonusRect, PLAYER_HITBOX);
      state.ringsCleared += 1;
      data.fadeActive = true;
      if (wallValue) {
        wallValue.textContent = String(state.ringsCleared);
      }

      if (!hitsVisibleWall) {
        let scoredThisGate = false;
        if (insideMain) {
          state.score += 1;
          applySuccessfulPickupSpeed(mode);
          scoredThisGate = true;
          spawnBurst(theme.burstColor, new THREE.Vector3(data.gapX, data.gapY, PLAYER_Z - 0.8), 12);
          spawnRingBurst(gate);
          playSfx("clear");
          data.accent.visible = false;
        }

        if (data.bonusActive && !data.bonusCollected) {
          const bonusDistance = Math.hypot(
            player.position.x - data.bonusStar.position.x,
            player.position.y - data.bonusStar.position.y
          );

          if (insideBonus || bonusDistance <= 0.7) {
            data.bonusCollected = true;
            data.bonusStar.visible = false;
            state.score += mode.bonusValue || 0;
            scoredThisGate = true;
            spawnBurst(theme.bonusColor, data.bonusStar.position.clone().setZ(PLAYER_Z - 0.55), 22, 0.1);
            playSfx("bonus");
          }
        }

        if (!scoredThisGate) {
          state.missCount += 1;
          if (missValue) {
            missValue.textContent = String(state.missCount);
          }
        }

        scoreValue.textContent = String(state.score);

        if (Number.isFinite(mode.targetRings) && state.ringsCleared >= mode.targetRings) {
          finishRun(true);
          return;
        }
      } else {
        state.missCount += 1;
        if (missValue) {
          missValue.textContent = String(state.missCount);
        }
        spawnBurst(0xff769e, player.position.clone(), 24, 0.1);
        if (state.hitsRemaining > 0) {
          absorbHit();
          applyHitSpeedPenalty(mode);
          playSfx("hit");
          if (Number.isFinite(mode.targetRings) && state.ringsCleared >= mode.targetRings) {
            finishRun(true);
            return;
          }
        } else {
          finishRun(false);
        }
        return;
      }
    }

    if (gate.group.position.z > 25) {
      if (Number.isFinite(mode.targetRings)) {
        placeGateAtQueueTail(gate);
        randomizeGate(gate, state.nextRingNumber, mode);
        state.nextRingNumber += 1;
      } else {
        const nextRingNumber = gate.group.userData.ringNumber + GATE_COUNT;
        if (shouldRenderGate(nextRingNumber, mode)) {
          gate.group.position.z -= GATE_COUNT * GATE_SPACING;
          randomizeGate(gate, nextRingNumber, mode);
        } else {
          hideGate(gate);
        }
      }
    }
  }

  function animateIdle(delta) {
    const cameraRig = getCameraRigConfig();
    player.visible = false;
    trailMesh.visible = false;
    if (windGroup) {
      windGroup.visible = false;
    }
    player.position.y = THREE.MathUtils.lerp(player.position.y, 0.2 + Math.sin(state.time * 1.9) * 0.12, 1 - Math.exp(-delta * 4));
    player.position.x = THREE.MathUtils.lerp(player.position.x, Math.sin(state.time * 1.3) * 0.26, 1 - Math.exp(-delta * 4));
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, player.position.x * cameraRig.idleXFactor, 1 - Math.exp(-delta * 4));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, cameraRig.baseY + 0.1 + player.position.y * cameraRig.idleYFactor, 1 - Math.exp(-delta * 4));
    camera.position.z = cameraRig.baseZ;
    camera.lookAt(player.position.x * cameraRig.lookXFactor, player.position.y * cameraRig.lookYFactor, cameraRig.lookZ);
  }

  function updateIdleGates(delta) {
    const mode = previewMode();
    gates.forEach((gate) => {
      if (!gate.group.visible) {
        return;
      }

      gate.group.position.z += delta * 7.5;

      if (!gate.group.userData.cleared && gate.group.position.z >= PLAYER_Z) {
        gate.group.userData.cleared = true;
        gate.group.userData.fadeActive = true;
        gate.group.userData.accent.visible = false;
      }

      updateGateVisuals(gate, delta);

      if (gate.group.position.z > 25) {
        gate.group.position.z -= GATE_COUNT * GATE_SPACING;
        randomizeGate(gate, nextGateRingNumber(gate.group.userData.ringNumber, mode), mode);
      }
    });
  }

  function showingOcean() {
    return state.screen === "intro"
      || (state.modeKey === "ocean" && (state.running || state.screen === "result"))
      || (state.screen === "music" && state.musicTrackKey === "ocean");
  }

  function resizeRenderer(viewport) {
    renderSize.set(viewport.width, viewport.height);
    oceanResolution.resize(viewport.width, viewport.height, window.devicePixelRatio || 1);
    renderer.setDrawingBufferSize(viewport.width, viewport.height, oceanResolution.ratio(showingOcean()));
    renderer.domElement.style.width = viewport.width + "px";
    renderer.domElement.style.height = viewport.height + "px";
  }

  function tick(now) {
    if (!renderer || !scene || !camera) {
      return;
    }

    gamepad.poll(now);
    if (state.paused || oceanLoading.open || shareDialog.open) {
      requestAnimationFrame(tick);
      return;
    }
    const frame = Math.max(0, (now - state.lastFrame) / 1000);
    const oceanView = showingOcean();
    // On 120/144 Hz phones skip redundant frames, retaining the full elapsed
    // time for physics. Never skip a normal 60 Hz frame.
    if (oceanView && state.deviceMode.key === "touch" && frame < .010) {
      requestAnimationFrame(tick);
      return;
    }
    const delta = Math.min(0.05, frame);
    state.lastFrame = now;
    state.time += delta;
    const ratio = oceanResolution.ratio(oceanView, frame);
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    if (oceanView) {
      if (state.running) {
        const dt = Math.min(.25, frame);
        if (!ocean.countingDown) updateMovement(dt);
        const finished = ocean.advance(dt, state.targetX / 5.55, state.targetY / 3.4);
        state.score = ocean.run.score;
        state.runElapsed = ocean.run.elapsed;
        if (state.runElapsed > 0) rushTime.textContent = formatElapsedTime(state.runElapsed, true);
        if (ocean.finished) pauseButton.hidden = true;
        if (finished) finishRun(true);
      }
      ocean.render(renderer, camera.aspect, delta, !state.running, state.time, state.screen === "result");
      requestAnimationFrame(tick);
      return;
    }
    if (state.running) {
      state.runElapsed += delta;
      if (timeValue) {
        timeValue.textContent = formatElapsedTime(state.runElapsed);
      }
    }
    state.shake = THREE.MathUtils.lerp(state.shake, 0, 1 - Math.exp(-delta * 12));

    updateTunnel();
    updateStars(delta * (state.running ? 1 : 0.5));
    updateDecorations(delta);
    updateBursts(delta);

    if (state.running) {
      updatePlayer(delta);
      gates.forEach((gate) => {
        gate.group.position.z += delta * state.speed;
        gate.group.rotation.z = Math.sin(state.time * 1.2 + gate.group.userData.ringNumber) * 0.02;
        updateGateVisuals(gate, delta);
        checkGate(gate);
      });
    } else {
      animateIdle(delta);
      updateIdleGates(delta);
    }

    pinSkyMountainsToViewportFloor();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  async function ensureScene(options = {}) {
    const { interactive = false } = options;
    if (initialized) {
      return true;
    }

    if (ensureScenePromise) {
      return ensureScenePromise;
    }

    ensureScenePromise = (async () => {
      try {
      const viewport = getViewportMetrics();
      const compactOcean = state.deviceMode.key === "touch";
      oceanResolution = createOceanResolution(compactOcean);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      resizeRenderer(viewport);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      sceneRoot.append(renderer.domElement);

      scene = new THREE.Scene();
      const cameraRig = getCameraRigConfig();
      camera = new THREE.PerspectiveCamera(cameraRig.fov, viewport.width / viewport.height, 0.1, 320);
      camera.position.set(0, cameraRig.baseY, cameraRig.baseZ);

      ambientLight = new THREE.AmbientLight(0xffffff, THEMES.sky.ambientIntensity);
      hemiLight = new THREE.HemisphereLight(THEMES.sky.hemiSky, THEMES.sky.hemiGround, 1.1);

      scene.add(ambientLight);
      scene.add(hemiLight);

      sceneGroup = new THREE.Group();
      scene.add(sceneGroup);

      gateMaterial = new THREE.MeshStandardMaterial({
        color: THEMES.sky.gateColor,
        emissive: THEMES.sky.gateEmissive,
        emissiveIntensity: 0.9,
        roughness: 0.28,
        metalness: 0.16,
        map: getGateSurfaceTexture(THEMES.sky)
      });
      gateTrimMaterial = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      gateRingMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: getGateRingColorTexture(THEMES.sky),
        alphaMap: getGateRingAlphaTexture(),
        emissive: THEMES.sky.ringGlowColor,
        emissiveIntensity: 1.18,
        transparent: true,
        opacity: 1,
        roughness: 0.12,
        metalness: 0.06
      });
      gateAccentMaterial = new THREE.MeshStandardMaterial({
        color: THEMES.sky.accentColor,
        emissive: THEMES.sky.accentColor,
        emissiveIntensity: 0.58,
        roughness: 0.18,
        metalness: 0.22
      });
      bonusSlotMaterial = new THREE.MeshBasicMaterial({
        color: THEMES.sky.accentColor,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide
      });
      bonusStarMaterial = new THREE.MeshBasicMaterial({
        color: THEMES.sky.bonusColor,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
      });
      burstMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1
      });

      runway = createRunway();
      tunnelLines = createTunnel();
      trailMesh = createTrail();
      windGroup = createWindParticles();
      starField = createStarField();

      sceneGroup.add(runway);
      sceneGroup.add(tunnelLines);
      sceneGroup.add(trailMesh);
      sceneGroup.add(windGroup);
      scene.add(starField);

      const [cloudTextures, mountainTextures, seaDecorationTextures, spaceDecorationTextures, cityDecorationTextures] = await Promise.all([
        loadCloudTextures(),
        loadMountainTextures(),
        loadSeaDecorationTextures(),
        loadSpaceDecorationTextures(),
        loadCityDecorationTextures()
      ]);
      mitchie = createMitchie(PENGUIN_SCALE);
      ocean = createOcean(playSfx, compactOcean);
      player = mitchie.root;
      sceneGroup.add(player);

      createStageGroups(cloudTextures, mountainTextures, seaDecorationTextures, spaceDecorationTextures, cityDecorationTextures);
      pinSkyMountainsToViewportFloor();

      for (let index = 0; index < GATE_COUNT; index += 1) {
        const gate = createGate(index + 1);
        gates.push(gate);
        sceneGroup.add(gate.group);
      }

      resetPlayerPose();
      layoutGates(previewMode());
      applyTheme(activeThemeKey());

      initialized = true;
      state.lastFrame = performance.now();
      requestAnimationFrame(tick);
      return true;
      } catch (error) {
      console.error(error);
      window.__lastSceneInitError = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      if (interactive) {
        state.running = false;
        state.screen = "select";
        syncUi();
        const detail = window.__lastSceneInitError ? ` (${window.__lastSceneInitError})` : "";
        setMessage(`3Dシーンの初期化に失敗しました。この環境では WebGL が使えないか、初期化が途中で止まっています。${detail}`);
      }
      return false;
      } finally {
        ensureScenePromise = null;
      }
    })();

    return ensureScenePromise;
  }

  function loadingProgress(percent) {
    loadingBar.value = percent;
    loadingPercent.textContent = percent + "%";
    const step = percent < 10 ? "海と空を準備中"
      : percent < 60 ? "10,000mのコースを生成中"
      : percent < 78 ? "キャラクターとエフェクトを準備中"
      : percent <= 90 ? "5つのエリアを描画中"
      : percent < 96 ? "サウンドを準備中"
      : percent < 100 ? "スタート地点を描画中" : "準備完了";
    if (loadingStep.textContent !== step) loadingStep.textContent = step;
    return new Promise(resolve => requestAnimationFrame(resolve));
  }

  async function prepareOceanAudio() {
    if (!state.soundEnabled || !audioContext) return null;
    const request = new AbortController();
    let timer;
    try {
      return await Promise.race([
        Promise.all([
          prepareBgm(audioContext,SOUNDTRACKS.ocean,request.signal).catch(() => null),
          oceanSfx.prepare(audioContext,sfxTracks,request.signal)
        ]).then(([bgm]) => bgm),
        new Promise(resolve => {
          timer = setTimeout(() => {
            request.abort();
            resolve(null);
          }, 12000);
        })
      ]);
    } catch {
      return null; // Use the existing HTML audio fallback if decoding fails.
    } finally {
      clearTimeout(timer);
    }
  }

  async function startMode(modeKey) {
    if (startModePromise) {
      return startModePromise;
    }

    startModePromise = (async () => {
      unlockGameAudio();
      unlockResultBgmTracks();
      unlockSfxTracks();
      window.__lastSceneInitError = "";
      const rush = modeKey === "ocean";
      if (rush) {
        stopBgmTracks(true);
        keyboard.clear();
        oceanLoading.showModal();
        await loadingProgress(0);
      }
      await requestPortraitLock();
      const ready = await ensureScene({ interactive: true });
      if (!ready) {
        return false;
      }

      let prepared;
      if (rush) {
        const audio = prepareOceanAudio();
        await loadingProgress(10);
        await ocean.prepare(renderer,loadingProgress);
        if (state.soundEnabled) await loadingProgress(95);
        prepared = await audio;
      }
      const mode = MODES[modeKey];
      state.modeKey = modeKey;
      state.previewModeKey = modeKey === "ocean" ? "sea" : modeKey;
      state.screen = "running";
      state.running = true;
      state.score = 0;
      state.missCount = 0;
      state.ringsCleared = 0;
      state.runElapsed = 0;
      state.hitsRemaining = 2;
      state.speedProgress = 0;
      state.musicShuffle = false;
      state.musicAutoPlay = false;
      state.musicRepeat = false;
      state.musicRepeatOne = false;
      state.musicShuffleBag = [];
      state.nextRingNumber = GATE_COUNT + 1;
      state.speed = mode.speedStart;
      state.targetX = 0;
      state.targetY = modeKey === "ocean" ? 0 : 0.1;
      state.touchActive = false;
      state.playerVelocityX = 0;
      state.playerVelocityY = 0;
      state.hitFlashTime = 0;
      state.shake = 0;
      state.lastFrame = performance.now();

      scoreValue.textContent = "0";
      if (missValue) {
        missValue.textContent = "0";
      }
      if (timeValue) {
        timeValue.textContent = "00:00:00";
      }
      setMessage("");
      if (modeKey === "ocean") {
        ocean.reset();
      }
      syncUi();
      if (rush) {
        // Paint the HUD and real course behind the modal. tick() stays paused
        // until the first full-size frames have reached the compositor.
        if (state.deviceMode.key === "touch") {
          for (let i = 0; i < 4; i++) {
            await loadingProgress(96+i);
            ocean.render(renderer,camera.aspect,0,false,state.time);
          }
        }
        await loadingProgress(100);
        await new Promise(resolve => requestAnimationFrame(resolve));
        oceanLoading.close();
        state.lastFrame = performance.now();
        ocean.startCountdown();
      } else {
        applyTheme(mode.theme);
        resetPlayerPose();
        layoutGates(mode);
        resetBursts();
      }

      await syncStageBgm(true, "main", modeKey, prepared);
      if (modeKey !== "ocean") playSfx("stage");
      setMessage("");
      return true;
    })().catch(error => {
      if (modeKey !== "ocean") throw error;
      console.error(error);
      openIntro();
      setMessage("コースの準備に失敗しました。もう一度お試しください。");
      return false;
    }).finally(() => {
      if (oceanLoading.open) oceanLoading.close();
      startModePromise = null;
    });

    return startModePromise;
  }

  window.__startMode = function (modeKey) {
    return startMode(modeKey);
  };

  async function openGameMode() {
    if (gameModeLoadPromise) {
      return gameModeLoadPromise;
    }

    gameModeLoadPromise = (async () => {
      state.running = false;
      setMessage("Loading...");
      window.__lastSceneInitError = "";

      const ready = await ensureScene({ interactive: false });
      if (!ready) {
        const detail = window.__lastSceneInitError ? ` (${window.__lastSceneInitError})` : "";
        setMessage(`ゲーム用アセットの読み込みに失敗しました。もう一度お試しください。${detail}`);
        return false;
      }

      setMessage("");
      openSelect("sky");
      return true;
    })().finally(() => {
      gameModeLoadPromise = null;
    });

    return gameModeLoadPromise;
  }

  function handlePointer(clientX, clientY) {
    if (!state.running || state.paused || (state.modeKey === "ocean" && ocean.countingDown)) {
      return;
    }

    const viewportPoint = getViewportPoint(clientX, clientY);
    const x = viewportPoint.x / Math.max(viewportPoint.width, 1);
    const y = viewportPoint.y / Math.max(viewportPoint.height, 1);
    if (state.modeKey === "ocean") {
      state.targetX = (x * 2 - 1) * 5.55;
      state.targetY = (1 - y * 2) * 3.4;
      return;
    }
    pointer.x = THREE.MathUtils.lerp(-TRACK_HALF_WIDTH + 0.45, TRACK_HALF_WIDTH - 0.45, x);
    pointer.y = THREE.MathUtils.lerp(TRACK_TOP - 0.35, TRACK_BOTTOM + 0.35, y);
    state.targetX = pointer.x;
    state.targetY = pointer.y;
  }

  function beginTouchDrag(clientX, clientY) {
    if (!state.running) {
      return;
    }

    state.touchActive = true;
    state.touchStartClientX = clientX;
    state.touchStartClientY = clientY;
    state.touchStartTargetX = state.targetX;
    state.touchStartTargetY = state.targetY;
  }

  function updateTouchDrag(clientX, clientY) {
    if (!state.running || !state.touchActive) {
      return;
    }
    if (state.modeKey === "ocean" && ocean.countingDown) {
      beginTouchDrag(clientX, clientY);
      return;
    }

    // Touch deltas need only the size, not the viewport's current page position.
    const viewportPoint = state.modeKey === "ocean" ? renderSize : getViewportPoint(clientX, clientY);
    const usableWidth = TRACK_HALF_WIDTH * 2 - 0.9;
    const usableHeight = (TRACK_TOP - 0.3) - (TRACK_BOTTOM + 0.38);
    const deltaX = ((clientX - state.touchStartClientX) / Math.max(viewportPoint.width, 1)) * usableWidth;
    const deltaY = ((clientY - state.touchStartClientY) / Math.max(viewportPoint.height, 1)) * usableHeight * 1.5;

    state.targetX = THREE.MathUtils.clamp(
      state.touchStartTargetX + deltaX,
      -TRACK_HALF_WIDTH + 0.42,
      TRACK_HALF_WIDTH - 0.42
    );
    setTargetHeight(state.touchStartTargetY - deltaY);
  }

  function endTouchDrag() {
    state.touchActive = false;
  }

  function shouldHandleScreenTouch(target, clientX, clientY) {
    return state.running
      && !state.paused
      && !!target
      && !target.closest("button")
      && isClientInsideViewport(clientX, clientY);
  }

  function bindUiEvent(node, type, handler, options) {
    if (!node) {
      return;
    }
    node.addEventListener(type, handler, options);
  }

  let resumeHtmlBgm = false;
  let pendingAction = null;
  let pausedAnimations = [];

  function showPauseMenu() {
    const previous = pendingAction;
    pendingAction = null;
    pauseTitle.textContent = "一時停止中";
    pauseMenu.hidden = false;
    pauseConfirm.hidden = true;
    (previous || resumeButton).focus();
  }

  function pauseRun() {
    if (!state.running || state.paused || (state.modeKey === "ocean" && ocean.finished)) return;
    state.paused = true;
    keyboard.clear();
    endTouchDrag();
    resumeHtmlBgm = !bgm.paused;
    bgm.pause();
    Object.values(sfxTracks).forEach(track => track.pause());
    audioContext?.suspend().catch(() => {});
    pausedAnimations = oceanHud.getAnimations({subtree: true}).filter(a => a.playState === "running");
    pausedAnimations.forEach(a => a.pause());
    document.querySelector("#pauseMode").textContent = state.modeKey === "ocean"
      ? "OCEAN RUSH" : "CLASSIC / " + MODE_DISPLAY_NAMES[state.modeKey];
    showPauseMenu();
    pauseDialog.showModal();
  }

  function closePause(resume) {
    if (!state.paused) return;
    state.paused = false;
    pendingAction = null;
    pauseDialog.close();
    pauseButton.blur();
    keyboard.clear();
    state.lastFrame = performance.now();
    if (!resume) stopBgmTracks(true);
    audioContext?.resume().catch(() => {});
    if (resume && resumeHtmlBgm) void bgm.play().catch(() => {});
    pausedAnimations.forEach(a => resume ? a.play() : a.cancel());
    pausedAnimations = [];
  }

  function confirmAction(button) {
    pendingAction = button;
    pauseTitle.textContent = button === restartButton ? "最初からプレイしますか？" : "タイトルに戻りますか？";
    confirmPauseAction.textContent = button.textContent;
    pauseMenu.hidden = true;
    pauseConfirm.hidden = false;
    cancelPauseAction.focus();
  }

  pauseButton.addEventListener("click", pauseRun);
  resumeButton.addEventListener("click", () => closePause(true));
  restartButton.addEventListener("click", () => confirmAction(restartButton));
  quitButton.addEventListener("click", () => confirmAction(quitButton));
  cancelPauseAction.addEventListener("click", showPauseMenu);
  confirmPauseAction.addEventListener("click", () => {
    const restart = pendingAction === restartButton;
    closePause(false);
    state.running = false;
    if (restart) void startMode(state.modeKey);
    else openIntro();
  });
  pauseDialog.addEventListener("cancel", event => {
    event.preventDefault();
    if (pendingAction) showPauseMenu();
    else closePause(true);
  });

  function closeHowToPlay() {
    if (!howToPlayModal) {
      return;
    }
    howToPlayModal.hidden = true;
  }

  function openHowToPlay() {
    if (!howToPlayModal) {
      return;
    }
    howToPlayModal.hidden = false;
  }

  bindUiEvent(howToPlayButton, "click", () => {
    openHowToPlay();
  });

  bindUiEvent(howToPlayCloseButton, "click", () => {
    closeHowToPlay();
  });

  bindUiEvent(howToPlayBackdrop, "click", () => {
    closeHowToPlay();
  });

  bindUiEvent(document, "keydown", (event) => {
    if (event.key === "Escape") {
      closeHowToPlay();
    }
  });

  bindUiEvent(oceanButton, "click", () => {
    closeHowToPlay();
    void startMode("ocean");
  });

  bindUiEvent(gameModeButton, "click", () => {
    closeHowToPlay();
    if (window.__openGameModeFallback) {
      window.__openGameModeFallback();
      return;
    }
    void openGameMode();
  });

  bindUiEvent(musicModeButton, "click", () => {
    closeHowToPlay();
    if (window.__openMusicModeFallback) {
      window.__openMusicModeFallback();
      return;
    }
    openMusicMode();
  });

  modeButtons.forEach((button) => {
    button.addEventListener("pointerenter", () => {
      if (button.dataset.mode === state.previewModeKey) {
        return;
      }
      resetPreviewScene(button.dataset.mode);
    });
    button.addEventListener("focus", () => {
      if (button.dataset.mode === state.previewModeKey) {
        return;
      }
      resetPreviewScene(button.dataset.mode);
    });
    button.addEventListener("click", () => {
      if (window.__startModeFallback) {
        unlockGameAudio();
        window.__startModeFallback(button.dataset.mode);
        return;
      }
      void startMode(button.dataset.mode);
    });
  });

  cityTrackButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTrackKey = button.dataset.cityTrack;
      if (!SOUNDTRACKS[nextTrackKey]) {
        return;
      }

      state.cityTrackKey = nextTrackKey;
      saveSettings();
      syncUi();
    });
  });

  musicTrackButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.musicAutoPlay = true;
      state.musicShuffle = false;
      state.musicShuffleBag = [];
      void playMusicPreview(button.dataset.previewTrack);
    });
  });

  if (musicPlayButton) {
    musicPlayButton.addEventListener("click", () => {
      void enableMusicAutoPlay();
    });
  }

  if (musicShuffleButton) {
    musicShuffleButton.addEventListener("click", () => {
      toggleMusicShuffle();
    });
  }

  if (musicRepeatButton) {
    musicRepeatButton.addEventListener("click", () => {
      toggleMusicRepeat();
    });
  }

  if (musicPrevButton) {
    musicPrevButton.addEventListener("click", () => {
      void playPreviousMusicPreview();
    });
  }

  if (musicNextButton) {
    musicNextButton.addEventListener("click", () => {
      void playNextMusicPreview();
    });
  }

  bindUiEvent(musicStopButton, "click", () => {
    stopMusicPreview(true);
  });

  bindUiEvent(musicBackButton, "click", () => {
    openIntro();
  });

  [bgm, clearBgm, failedBgm].forEach((track) => {
    track.addEventListener("ended", () => {
      if (
        state.screen === "music"
        && state.musicPreviewPlaying
        && state.soundEnabled
        && state.musicAutoPlay
      ) {
        void playNextMusicPreview();
      }
    });
  });

  bindUiEvent(titleButton, "click", () => {
    openIntro();
  });

  const shareDialog = setupResultShare(() => {
    // WebGL clears its buffer after compositing. Capture a fresh frame on demand.
    if (state.modeKey === "ocean") ocean.render(renderer,camera.aspect,0,true,state.time,true);
    else renderer.render(scene,camera);
    return renderer.domElement;
  });

  bindUiEvent(retryButton, "click", () => {
    void startMode(state.modeKey);
  });

  bindUiEvent(selectButton, "click", () => {
    openSelect(state.modeKey);
  });

  bindUiEvent(homeButton, "click", () => {
    openIntro();
  });

  bindUiEvent(resultTopHomeButton, "click", () => {
    openIntro();
  });

  bindUiEvent(soundButton, "click", () => {
    state.soundEnabled = !state.soundEnabled;
    saveSettings();
    syncUi();

    if (state.soundEnabled) {
      unlockResultBgmTracks();
      unlockSfxTracks();
      const trackType = state.screen === "result"
        ? (state.resultOutcome === "clear" ? "clear" : "failed")
        : "main";
      if (state.screen === "music" && state.musicPreviewPlaying) {
        void playMusicPreview(state.musicTrackKey);
      } else if (state.running || state.screen === "result") {
        void syncStageBgm(false, trackType, state.modeKey);
      }
      playSfx("stage");
    } else {
      stopBgmTracks(false);
    }
  });

  window.addEventListener("pointermove", (event) => {
    if (!state.running || state.paused || event.target.closest?.("button")) {
      return;
    }

    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      handlePointer(event.clientX, event.clientY);
    }
  });

  window.addEventListener("pointerdown", (event) => {
    if (state.soundEnabled) {
      unlockResultBgmTracks();
      unlockSfxTracks();
    }

    if (event.pointerType !== "touch" && event.pointerType !== "pen") {
      return;
    }

    if (!shouldHandleScreenTouch(event.target, event.clientX, event.clientY)) {
      return;
    }

    if (event.pointerType === "pen") {
      handlePointer(event.clientX, event.clientY);
      return;
    }

    beginTouchDrag(event.clientX, event.clientY);
  });

  window.addEventListener("touchstart", (event) => {
    if (state.soundEnabled) {
      unlockResultBgmTracks();
      unlockSfxTracks();
    }

    const touch = event.touches[0];
    if (!touch || !shouldHandleScreenTouch(event.target, touch.clientX, touch.clientY)) {
      return;
    }

    beginTouchDrag(touch.clientX, touch.clientY);
  }, { passive: true });

  window.addEventListener("touchmove", (event) => {
    if (!state.running) {
      return;
    }

    const touch = event.touches[0];
    if (touch) {
      updateTouchDrag(touch.clientX, touch.clientY);
    }
  }, { passive: true });

  window.addEventListener("touchend", () => {
    endTouchDrag();
  }, { passive: true });

  window.addEventListener("touchcancel", () => {
    endTouchDrag();
  }, { passive: true });

  window.addEventListener("keydown", (event) => {
    if (!openingLoading.hidden || state.paused || oceanLoading.open || shareDialog.open) return;
    if (state.screen === "intro" && howToPlayModal.hidden && !event.target.closest?.("button") && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      void startMode("ocean");
      return;
    }

    if (state.running && event.key === "Escape") {
      event.preventDefault();
      if (!event.repeat) pauseRun();
      return;
    }

    if (state.screen === "music" && event.key === "Escape") {
      stopMusicPreview(false);
      openIntro();
      return;
    }

    if (state.screen === "select" && event.key === "Escape") {
      openIntro();
      return;
    }

    if (state.screen === "result" && event.key === "Enter" && !event.target.closest?.("button")) {
      event.preventDefault();
      void startMode(state.modeKey);
      return;
    }

    keyboard.add(event.key.toLowerCase());
  });

  window.addEventListener("keyup", (event) => {
    keyboard.delete(event.key.toLowerCase());
  });

  window.addEventListener("resize", () => {
    state.deviceMode = detectDeviceMode();
    syncUi();

    if (!initialized) {
      return;
    }

    const viewport = getViewportMetrics();
    const cameraRig = getCameraRigConfig();
    camera.aspect = viewport.width / viewport.height;
    camera.fov = cameraRig.fov;
    camera.updateProjectionMatrix();
    resizeRenderer(viewport);
    pinSkyMountainsToViewportFloor();
  });

  const gamepad = setupGamepad({
    screen() {
      if (!openingLoading.hidden || oceanLoading.open || gameModeLoadPromise) return null;
      if (pauseDialog.open) return pendingAction ? "confirm" : "pause";
      if (shareDialog.open) return "share";
      if (!howToPlayModal.hidden) return "help";
      if (!state.running && startModePromise) return null;
      return state.screen;
    },
    pause: pauseRun,
    back(view) {
      if (view === "confirm") showPauseMenu();
      if (view === "pause") closePause(true);
      if (view === "help") closeHowToPlay();
      if (view === "share") shareDialog.close();
      if (view === "music") musicBackButton.click();
      if (view === "select" || view === "result") openIntro();
    }
  });

  async function startOpening() {
    openIntro();
    window.__bundleReadyStage = "opening";
    const logo = introScreen.querySelector(".title-logo");
    const decoded = logo.decode().catch(() => {}); // Keep the alt text if the logo is unavailable.
    // Paint the loader before the synchronous WebGL setup, even on a warm cache.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const [ready] = await Promise.all([ensureScene(), decoded]);
    if (!ready) {
      window.__openingFailed();
      return;
    }
    ocean.render(renderer, camera.aspect, 0, true, state.time);
    await new Promise(resolve => requestAnimationFrame(resolve));
    openingLoading.hidden = true;
    document.querySelector("#viewportRoot").inert = false;
    window.__bundleReadyStage = "ready";
  }
  startOpening().catch(error => {
    console.error(error);
    window.__openingFailed();
  });
  } catch (error) {
    window.__bundleBootError = error && error.message ? error.message : String(error);
    window.__bundleReadyStage = `${window.__bundleReadyStage || "unknown"}:error`;
    window.__openingFailed();
    throw error;
  }
})();




