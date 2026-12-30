#!/usr/bin/env python3
"""Build the single-file, offline demo page.

Embeds the app's own on-device detector (frontend/src/detector/detector.js),
the generated rules (frontend/src/detector/rules.generated.js) and the
trilingual strings/samples (frontend/src/i18n.js) into one self-contained
HTML file with no backend and no network requests, so it can be opened
directly (file://) or shared as a single link/file for demos.

The HTML shell and demo UI glue below mirror the app's minimal
design (plain background, hairline dividers, one job per screen,
circular risk gauge) and the complete app surface:
top/bottom navigation (Home/History/About/Contact) plus the
About, Contact, Privacy, Help/FAQ and Terms pages, rendered from the
embedded i18n strings. The detection logic and strings always come
from the app sources above -- regenerate the JS rules first if seed
rules changed:

    backend/.venv/bin/python scripts/generate_js_rules.py
    backend/.venv/bin/python scripts/build_demo.py [output.html]

Default output: ~/workspace/scam-detector-demo.html (next to the project).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

SHELL = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scam Message Detector — Sinhala, Tamil &amp; English</title>
<meta name="description" content="Check a suspicious Sinhala, Tamil or English message before you act. Runs entirely on your device.">
<style>
  :root {
    --text: #0f172a; --muted: #52627d; --card: rgba(255,255,255,.92);
    --card-ring: rgba(255,255,255,.7); --panel: #f6f8fd; --panel-ring: #e2e8f0;
    --field-bg: rgba(248,250,252,.92); --field-ring: rgba(148,163,184,.55);
    --shadow: 0 24px 50px -20px rgba(13,34,95,.28), 0 6px 18px -8px rgba(13,34,95,.14);
    --track: rgba(226,232,240,.95);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --text: #f1f5f9; --muted: #9fb0c9; --card: rgba(15,23,42,.85);
      --card-ring: rgba(255,255,255,.1); --panel: rgba(255,255,255,.04);
      --panel-ring: rgba(255,255,255,.1); --field-bg: rgba(2,6,23,.65);
      --field-ring: rgba(255,255,255,.12);
      --shadow: 0 24px 50px -18px rgba(0,0,0,.65), 0 6px 18px -8px rgba(0,0,0,.5);
      --track: rgba(255,255,255,.1);
    }
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
  body {
    margin: 0; color: var(--text); line-height: 1.55; min-height: 100vh;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto,
      "Noto Sans", "Noto Sans Sinhala", "Noto Sans Tamil", "Iskoola Pota", Arial, sans-serif;
    background:
      radial-gradient(1100px 520px at 85% -10%, rgba(99,102,241,.18), transparent 60%),
      radial-gradient(900px 480px at -10% 18%, rgba(56,189,248,.15), transparent 55%),
      linear-gradient(180deg, #e8eefc 0%, #f4f7fe 340px, #eef2fb 100%);
  }
  @media (prefers-color-scheme: dark) {
    body {
      background:
        radial-gradient(1100px 520px at 85% -10%, rgba(79,70,229,.3), transparent 60%),
        radial-gradient(900px 480px at -10% 18%, rgba(14,116,233,.2), transparent 55%),
        linear-gradient(180deg, #050a1e 0%, #04091a 340px, #050b20 100%);
      }
  }
  .wrap { max-width: 896px; margin: 0 auto; padding: 0 16px; }

  /* ---------- Hero ---------- */
  header {
    position: relative; overflow: hidden; color: #fff;
    background:
      radial-gradient(640px 300px at 88% -20%, rgba(56,189,248,.45), transparent 60%),
      radial-gradient(560px 320px at 6% 120%, rgba(129,140,248,.5), transparent 60%),
      linear-gradient(128deg, #0a1430 0%, #12266b 34%, #1e3a8a 62%, #3730a3 100%);
  }
  header::before {
    content: ""; position: absolute; inset: 0;
    background-image: radial-gradient(rgba(255,255,255,.16) 1px, transparent 1.4px);
    background-size: 22px 22px;
    -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,.9), transparent 88%);
    mask-image: linear-gradient(180deg, rgba(0,0,0,.9), transparent 88%);
  }
  .orb { position: absolute; border-radius: 50%; filter: blur(48px); pointer-events: none; }
  .orb-a { width: 320px; height: 320px; right: -96px; top: -128px; background: rgba(34,211,238,.25); animation: floaty 9s ease-in-out infinite; }
  .orb-b { width: 288px; height: 288px; left: -112px; top: 96px; background: rgba(129,140,248,.3); animation: floaty 13s ease-in-out infinite reverse; }
  @keyframes floaty {
    0%,100% { transform: translate3d(0,0,0) scale(1); }
    50% { transform: translate3d(18px,-14px,0) scale(1.08); }
  }
  .hero-inner { position: relative; padding: 28px 0 64px; }
  .head-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; justify-content: space-between; }
  .brand { display: flex; gap: 16px; align-items: flex-start; min-width: 0; flex: 1; }
  .logo-tile {
    flex: none; width: 68px; height: 68px; border-radius: 22px; display: grid; place-items: center;
    background: linear-gradient(140deg, rgba(255,255,255,.22), rgba(255,255,255,.06));
    border: 1px solid rgba(255,255,255,.3); backdrop-filter: blur(8px);
    box-shadow: 0 14px 34px -10px rgba(37,99,235,.65);
  }
  .logo-tile svg { width: 38px; height: 38px; color: #fff; }
  h1 { font-size: clamp(1.45rem, 4vw, 1.9rem); line-height: 1.22; margin: 2px 0 0; font-weight: 800; letter-spacing: -.02em; max-width: 600px; }
  .subtitle { margin: 8px 0 0; color: rgba(219,234,254,.95); max-width: 600px; }
  .lang-toggle {
    display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; flex: none;
    background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.25); backdrop-filter: blur(8px);
  }
  .lang-toggle button {
    appearance: none; border: 0; background: transparent; color: #fff; font: inherit; font-weight: 600;
    padding: 9px 16px; border-radius: 999px; cursor: pointer; min-height: 44px; transition: .2s;
  }
  .lang-toggle button:hover { background: rgba(255,255,255,.15); }
  .lang-toggle button[aria-pressed="true"] { background: #fff; color: #172554; box-shadow: 0 4px 14px -6px rgba(13,34,95,.35); }
  .trust { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 24px 0 0; padding: 0; }
  .trust li {
    display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px;
    background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.25); backdrop-filter: blur(8px);
    font-size: .9rem; font-weight: 500; color: #eff6ff;
  }
  .trust svg { width: 16px; height: 16px; color: #67e8f9; flex: none; }

  /* ---------- Cards & form ---------- */
  main { position: relative; z-index: 1; margin-top: -40px; padding-bottom: 32px; }
  .card {
    background: var(--card); border-radius: 28px; box-shadow: var(--shadow);
    border: 1px solid var(--card-ring); backdrop-filter: blur(16px);
    padding: 24px; margin-bottom: 20px; animation: fadeSlide .55s cubic-bezier(.22,1,.36,1) both;
  }
  @media (min-width: 640px) { .card { padding: 28px; } }
  @keyframes fadeSlide { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  @keyframes popIn { from { opacity: 0; transform: scale(.96) translateY(6px); } to { opacity: 1; transform: none; } }
  label.field-label { display: flex; align-items: center; gap: 8px; font-weight: 700; letter-spacing: -.01em; margin-bottom: 10px; }
  label.field-label svg { width: 20px; height: 20px; color: #1d4ed8; }
  @media (prefers-color-scheme: dark) { label.field-label svg { color: #60a5fa; } }
  textarea {
    width: 100%; min-height: 160px; resize: vertical; font: inherit; line-height: 1.6;
    border: 0; border-radius: 18px; padding: 14px 16px; color: var(--text);
    background: var(--field-bg); box-shadow: inset 0 0 0 1px var(--field-ring), inset 0 2px 6px rgba(15,23,42,.06);
    transition: box-shadow .2s, background .2s;
  }
  textarea::placeholder { color: #64748b; }
  textarea:focus { outline: none; box-shadow: 0 0 0 4px rgba(59,130,246,.25), inset 0 0 0 1px rgba(59,130,246,.5); }
  .char-count { text-align: right; color: var(--muted); font-size: .88rem; margin-top: 6px; font-variant-numeric: tabular-nums; }
  .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
  .btn {
    appearance: none; font: inherit; font-weight: 700; cursor: pointer; border: 0;
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    border-radius: 18px; padding: 13px 24px; min-height: 52px; transition: .2s;
  }
  .btn svg { width: 20px; height: 20px; }
  .btn-primary {
    color: #fff; background: linear-gradient(90deg, #2563eb, #4f46e5, #7c3aed);
    box-shadow: 0 14px 34px -10px rgba(37,99,235,.65), 0 4px 12px -4px rgba(79,70,229,.5);
  }
  .btn-primary:hover { transform: translateY(-2px); filter: brightness(1.1); }
  .btn-primary:active { transform: none; }
  .btn-ghost { background: rgba(255,255,255,.8); color: #1e293b; box-shadow: inset 0 0 0 1px rgba(203,213,225,.9); }
  .btn-ghost:hover { transform: translateY(-2px); background: #fff; box-shadow: 0 4px 14px -6px rgba(13,34,95,.25); }
  @media (prefers-color-scheme: dark) {
    .btn-ghost { background: rgba(255,255,255,.05); color: #f1f5f9; box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); }
    .btn-ghost:hover { background: rgba(255,255,255,.1); }
  }
  .btn:focus-visible, .chip:focus-visible, .lang-toggle button:focus-visible {
    outline: none; box-shadow: 0 0 0 4px rgba(59,130,246,.45);
  }
  .samples { border-top: 1px solid var(--panel-ring); margin-top: 26px; padding-top: 18px; }
  .samples p { margin: 0 0 12px; font-weight: 700; font-size: .8rem; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); display: flex; align-items: center; gap: 8px; }
  .samples p svg { width: 16px; height: 16px; color: #3563eb; }
  .chip {
    appearance: none; font: inherit; font-size: .92rem; font-weight: 600; cursor: pointer;
    display: inline-flex; align-items: center; gap: 8px;
    border-radius: 999px; padding: 10px 16px; margin: 0 8px 8px 0; min-height: 44px; transition: .2s; border: 0;
  }
  .chip::before { content: ""; width: 8px; height: 8px; border-radius: 50%; flex: none; }
  .chip:hover { transform: translateY(-2px); box-shadow: 0 4px 14px -6px rgba(13,34,95,.3); }
  .chip-red { background: #fef2f2; color: #7f1d1d; box-shadow: inset 0 0 0 1px rgba(252,165,165,.8); }
  .chip-red::before { background: #ef4444; }
  .chip-green { background: #f0fdf4; color: #14532d; box-shadow: inset 0 0 0 1px rgba(134,239,172,.8); }
  .chip-green::before { background: #22c55e; }
  @media (prefers-color-scheme: dark) {
    .chip-red { background: rgba(239,68,68,.1); color: #fecaca; box-shadow: inset 0 0 0 1px rgba(248,113,113,.35); }
    .chip-green { background: rgba(34,197,94,.1); color: #bbf7d0; box-shadow: inset 0 0 0 1px rgba(74,222,128,.35); }
  }
  .error {
    display: flex; gap: 10px; align-items: center; color: #7f1d1d; font-weight: 600;
    background: #fef2f2; border-radius: 18px; padding: 14px 16px; margin: 14px 0 0;
    box-shadow: inset 0 0 0 1px rgba(252,165,165,.8); animation: popIn .4s both;
  }
  .error svg { width: 20px; height: 20px; color: #dc2626; flex: none; }
  @media (prefers-color-scheme: dark) { .error { background: rgba(127,29,29,.35); color: #fecaca; } }

  /* ---------- Result ---------- */
  .result { position: relative; overflow: hidden; border-width: 2px; }
  .result.low { border-color: rgba(134,239,172,.8); }
  .result.moderate { border-color: rgba(252,211,77,.8); }
  .result.high { border-color: rgba(252,165,165,.85); }
  .result-glow { position: absolute; width: 224px; height: 224px; border-radius: 50%; filter: blur(48px); right: -80px; top: -96px; pointer-events: none; }
  .result.low .result-glow { background: rgba(74,222,128,.28); }
  .result.moderate .result-glow { background: rgba(251,191,36,.3); }
  .result.high .result-glow { background: rgba(248,113,113,.3); }
  .result.insufficient_evidence .result-glow { background: rgba(148,163,184,.28); }
  .result > * { position: relative; }
  .result-head { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
  .result-head h2 { margin: 0; font-size: 1.3rem; font-weight: 800; letter-spacing: -.02em; display: flex; align-items: center; gap: 10px; }
  .result-head h2 .tile {
    display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; color: #fff;
    background: linear-gradient(140deg, #2563eb, #4338ca); box-shadow: 0 8px 22px -8px rgba(37,99,235,.6);
  }
  .result-head h2 svg { width: 20px; height: 20px; }
  .offline-badge {
    display: inline-flex; align-items: center; gap: 6px; font-size: .78rem; font-weight: 600;
    background: #eef2ff; color: #312e81; border: 1px solid rgba(165,180,252,.8);
    border-radius: 999px; padding: 6px 12px;
  }
  .offline-badge svg { width: 14px; height: 14px; }
  @media (prefers-color-scheme: dark) {
    .offline-badge { background: rgba(99,102,241,.16); color: #c7d2fe; border-color: rgba(129,140,248,.4); }
  }
  .summary { display: flex; flex-direction: column; align-items: center; gap: 24px; margin-top: 24px; text-align: center; }
  @media (min-width: 640px) { .summary { flex-direction: row; text-align: left; } }
  .gauge { position: relative; width: 176px; height: 176px; flex: none; }
  .gauge svg { width: 100%; height: 100%; transform: rotate(-90deg); }
  .gauge .track { stroke: var(--track); }
  .gauge-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .gauge-score { font-size: 3rem; font-weight: 800; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
  .gauge-of { font-size: .9rem; font-weight: 600; color: var(--muted); margin-top: 2px; }
  .gauge-label { font-size: .68rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); margin-top: 4px; padding: 0 16px; text-align: center; }
  .risk-badge {
    display: inline-flex; align-items: center; gap: 10px; border-radius: 999px;
    padding: 8px 18px 8px 10px; font-weight: 800; font-size: 1.05rem; border: 1px solid;
  }
  .risk-badge .badge-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; color: #fff; }
  .risk-badge .badge-icon svg { width: 16px; height: 16px; }
  .risk-badge.low { background: #dcfce7; color: #14532d; border-color: rgba(22,163,74,.5); }
  .risk-badge.low .badge-icon { background: linear-gradient(140deg, #4ade80, #059669); }
  .risk-badge.moderate { background: #fef3c7; color: #78350f; border-color: rgba(217,119,6,.5); }
  .risk-badge.moderate .badge-icon { background: linear-gradient(140deg, #fbbf24, #ea580c); }
  .risk-badge.high { background: #fee2e2; color: #7f1d1d; border-color: rgba(220,38,38,.5); }
  .risk-badge.high .badge-icon { background: linear-gradient(140deg, #ef4444, #be123c); }
  .risk-badge.insufficient_evidence { background: #e2e8f0; color: #1e293b; border-color: rgba(100,116,139,.5); }
  .risk-badge.insufficient_evidence .badge-icon { background: linear-gradient(140deg, #94a3b8, #475569); }
  @media (prefers-color-scheme: dark) {
    .risk-badge.low { background: rgba(34,197,94,.15); color: #bbf7d0; }
    .risk-badge.moderate { background: rgba(245,158,11,.15); color: #fde68a; }
    .risk-badge.high { background: rgba(239,68,68,.15); color: #fecaca; }
    .risk-badge.insufficient_evidence { background: rgba(100,116,139,.18); color: #e2e8f0; }
  }
  .count-text { color: var(--muted); font-weight: 500; margin: 12px 0 0; }
  .risk-note {
    display: flex; gap: 10px; align-items: flex-start; text-align: left; font-weight: 500; font-size: .94rem;
    border-radius: 18px; padding: 14px 16px; margin: 16px 0 0;
  }
  .risk-note svg { width: 18px; height: 18px; flex: none; margin-top: 2px; }
  .risk-note.low { background: #f0fdf4; color: #14532d; box-shadow: inset 0 0 0 1px rgba(134,239,172,.7); }
  .risk-note.insufficient_evidence { background: var(--panel); color: var(--text); box-shadow: inset 0 0 0 1px var(--panel-ring); }
  @media (prefers-color-scheme: dark) { .risk-note.low { background: rgba(34,197,94,.1); color: #bbf7d0; } }
  h3.section { font-size: 1.02rem; font-weight: 700; letter-spacing: -.01em; margin: 30px 0 12px; display: flex; align-items: center; gap: 8px; }
  h3.section svg { width: 20px; height: 20px; color: #1d4ed8; flex: none; }
  @media (prefers-color-scheme: dark) { h3.section svg { color: #60a5fa; } }
  .highlighted {
    background: var(--panel); border: 1px solid var(--panel-ring); border-radius: 18px;
    padding: 16px; margin: 0; white-space: pre-wrap; word-break: break-word; line-height: 1.65;
  }
  mark {
    background: linear-gradient(180deg, #fde68a, #fcd34d); color: #451a03; font-weight: 600;
    border-radius: 6px; padding: 1px 5px; box-shadow: inset 0 0 0 1px rgba(245,158,11,.45);
  }
  ul.indicators { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
  @media (min-width: 768px) { ul.indicators { grid-template-columns: 1fr 1fr; } }
  ul.indicators li {
    background: var(--panel); border: 1px solid var(--panel-ring); border-radius: 24px; padding: 16px;
    animation: fadeSlide .55s cubic-bezier(.22,1,.36,1) both; transition: transform .2s, box-shadow .2s;
  }
  ul.indicators li:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
  .ind-row { display: flex; gap: 12px; align-items: flex-start; }
  .ind-icon {
    flex: none; width: 44px; height: 44px; border-radius: 16px; display: grid; place-items: center; color: #fff;
    box-shadow: 0 10px 20px -8px rgba(15,23,42,.45);
  }
  .ind-icon svg { width: 22px; height: 22px; }
  .ind-main { min-width: 0; flex: 1; }
  .ind-head { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; }
  .ind-name { font-weight: 700; letter-spacing: -.01em; }
  .ind-weight {
    font-size: .78rem; font-weight: 700; font-variant-numeric: tabular-nums; color: #1e40af;
    background: #eff6ff; border: 1px solid rgba(191,219,254,.9); border-radius: 999px; padding: 2px 10px;
  }
  @media (prefers-color-scheme: dark) {
    .ind-weight { background: rgba(59,130,246,.12); color: #bfdbfe; border-color: rgba(96,165,250,.35); }
  }
  .ind-matched, .ind-expl { margin: 6px 0 0; line-height: 1.6; }
  .ind-matched { font-size: .94rem; }
  .ind-expl { color: var(--muted); }
  .guidance-box {
    border-radius: 24px; padding: 18px; margin: 0;
    background: linear-gradient(140deg, #eff6ff, #eef2ff);
    box-shadow: inset 0 0 0 1px rgba(191,219,254,.85);
  }
  @media (prefers-color-scheme: dark) {
    .guidance-box { background: linear-gradient(140deg, rgba(59,130,246,.12), rgba(99,102,241,.12)); box-shadow: inset 0 0 0 1px rgba(96,165,250,.3); }
  }
  .guidance { margin: 0; white-space: pre-wrap; line-height: 1.65; }
  .disclaimer {
    display: flex; gap: 12px; align-items: flex-start;
    background: var(--panel); border: 1px solid var(--panel-ring);
    border-radius: 24px; padding: 16px; margin-top: 24px; font-size: .92rem; color: var(--muted);
  }
  .disclaimer svg { width: 20px; height: 20px; flex: none; margin-top: 2px; }
  .disclaimer h3 { margin: 0 0 4px; font-size: .98rem; color: var(--text); }
  .disclaimer p { margin: 0; line-height: 1.6; }
  .demo-note { color: var(--muted); font-size: .9rem; margin: 0 4px 20px; }
  footer {
    position: relative; overflow: hidden; color: #dbeafe; padding: 24px 0;
    background:
      radial-gradient(640px 300px at 88% -20%, rgba(56,189,248,.35), transparent 60%),
      linear-gradient(128deg, #0a1430 0%, #12266b 40%, #1e3a8a 75%, #3730a3 100%);
  }
  footer .foot-row { position: relative; display: flex; gap: 12px; align-items: flex-start; font-size: .92rem; line-height: 1.6; }
  footer .foot-icon {
    flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 12px;
    background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.25);
  }
  footer .foot-icon svg { width: 16px; height: 16px; color: #67e8f9; }
  /* ---------- Navigation (top bar desktop / bottom tab bar mobile) ---------- */
  .top-nav {
    display: none; position: sticky; top: 0; z-index: 40;
    border-bottom: 1px solid rgba(255,255,255,.4);
    background: rgba(255,255,255,.78); backdrop-filter: blur(16px);
    box-shadow: 0 4px 14px -8px rgba(13,34,95,.25);
  }
  @media (prefers-color-scheme: dark) {
    .top-nav { background: rgba(2,6,23,.72); border-bottom-color: rgba(255,255,255,.1); }
  }
  .top-nav-inner { display: flex; align-items: center; gap: 4px; padding-top: 8px; padding-bottom: 8px; }
  .nav-btn {
    appearance: none; border: 0; background: transparent; font: inherit; font-size: .92rem; font-weight: 600;
    color: #334155; cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
    border-radius: 999px; padding: 9px 16px; min-height: 44px; transition: .2s;
  }
  .nav-btn svg { width: 18px; height: 18px; flex: none; }
  .nav-btn:hover { background: #fff; color: #1e3a8a; box-shadow: 0 4px 14px -6px rgba(13,34,95,.25); }
  .nav-btn[aria-current="page"] {
    color: #fff; background: linear-gradient(90deg, #2563eb, #4f46e5);
    box-shadow: 0 10px 24px -10px rgba(37,99,235,.65);
  }
  @media (prefers-color-scheme: dark) {
    .nav-btn { color: #cbd5e1; }
    .nav-btn:hover { background: rgba(255,255,255,.1); color: #fff; }
    .nav-btn[aria-current="page"] { color: #fff; }
  }
  .bottom-nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 50;
    border-top: 1px solid rgba(226,232,240,.85);
    background: rgba(255,255,255,.92); backdrop-filter: blur(16px);
    box-shadow: 0 -8px 30px rgba(15,23,42,.12);
    padding-bottom: env(safe-area-inset-bottom);
  }
  @media (prefers-color-scheme: dark) {
    .bottom-nav { background: rgba(2,6,23,.92); border-top-color: rgba(255,255,255,.1); }
  }
  .bottom-nav-inner { display: grid; grid-template-columns: repeat(6, 1fr); max-width: 896px; margin: 0 auto; }
  .bottom-btn {
    appearance: none; border: 0; background: transparent; font: inherit; cursor: pointer;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
    min-height: 60px; padding: 8px 2px; color: #64748b; transition: .2s; min-width: 0;
  }
  .bottom-btn .tab-icon {
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: 999px; padding: 4px 14px; transition: .2s;
  }
  .bottom-btn svg { width: 20px; height: 20px; }
  .bottom-btn .tab-label {
    max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    font-size: 11px; line-height: 1.25; font-weight: 500;
  }
  .bottom-btn:hover { color: #1d4ed8; }
  .bottom-btn[aria-current="page"] { color: #1d4ed8; }
  .bottom-btn[aria-current="page"] .tab-icon {
    color: #fff; background: linear-gradient(90deg, #2563eb, #4f46e5);
    box-shadow: 0 8px 20px -8px rgba(37,99,235,.65);
  }
  .bottom-btn[aria-current="page"] .tab-label { font-weight: 700; }
  @media (prefers-color-scheme: dark) {
    .bottom-btn { color: #94a3b8; }
    .bottom-btn:hover, .bottom-btn[aria-current="page"] { color: #93c5fd; }
  }
  @media (min-width: 768px) {
    .top-nav { display: block; }
    .bottom-nav { display: none; }
    .hero-inner { padding-bottom: 36px; }
    main { margin-top: 24px; }
  }
  @media (max-width: 767px) {
    body { padding-bottom: calc(76px + env(safe-area-inset-bottom)); }
    main { padding-bottom: 40px; }
  }
  .nav-btn:focus-visible, .bottom-btn:focus-visible, .footer-link:focus-visible,
  .faq-btn:focus-visible, input.field:focus-visible {
    outline: none; box-shadow: 0 0 0 4px rgba(59,130,246,.45);
  }
  .footer-nav { position: relative; display: flex; flex-wrap: wrap; gap: 6px; margin-top: 16px; }
  .footer-link {
    appearance: none; border: 0; background: transparent; font: inherit; font-size: .92rem; font-weight: 600;
    color: #dbeafe; cursor: pointer; border-radius: 999px; padding: 8px 14px; min-height: 40px; transition: .2s;
  }
  .footer-link:hover { background: rgba(255,255,255,.12); color: #fff; }
  .footer-link[aria-current="page"] { background: rgba(255,255,255,.18); color: #fff; }

  /* ---------- Info pages (About / Contact / Privacy / Help / Terms) ---------- */
  .page-head { display: flex; align-items: flex-start; gap: 16px; }
  .page-tile {
    flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 18px; color: #fff;
    background: linear-gradient(140deg, #2563eb, #4338ca);
    box-shadow: 0 12px 28px -10px rgba(37,99,235,.65);
  }
  .page-tile svg { width: 26px; height: 26px; }
  .page-title { margin: 2px 0 0; font-size: clamp(1.25rem, 3.4vw, 1.55rem); font-weight: 800; letter-spacing: -.02em; line-height: 1.25; }
  .page-intro { margin: 6px 0 0; color: var(--muted); line-height: 1.65; }
  .card > h3.section:first-child { margin-top: 0; }
  .page-body { margin: 12px 0 0; color: var(--muted); line-height: 1.7; }
  .how-grid { display: grid; gap: 12px; margin-top: 16px; }
  @media (min-width: 640px) { .how-grid { grid-template-columns: 1fr 1fr; } }
  .panel-box {
    background: var(--panel); border: 1px solid var(--panel-ring);
    border-radius: 20px; padding: 16px;
  }
  .panel-box h4 { margin: 0; font-weight: 700; letter-spacing: -.01em; }
  .panel-box p { margin: 6px 0 0; font-size: .94rem; color: var(--muted); line-height: 1.65; }
  .bands-label {
    margin: 20px 0 0; font-size: .8rem; font-weight: 700;
    letter-spacing: .06em; text-transform: uppercase; color: var(--muted);
  }
  ul.bands { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 0; padding: 0; }
  ul.bands li {
    display: inline-flex; align-items: center; gap: 7px; border-radius: 999px;
    padding: 6px 14px; font-size: .9rem; font-weight: 700; font-variant-numeric: tabular-nums; border: 1px solid;
  }
  ul.bands li::before { content: ""; width: 8px; height: 8px; border-radius: 50%; flex: none; }
  ul.bands li.low { background: #dcfce7; color: #14532d; border-color: rgba(22,163,74,.45); }
  ul.bands li.low::before { background: #22c55e; }
  ul.bands li.moderate { background: #fef3c7; color: #78350f; border-color: rgba(217,119,6,.45); }
  ul.bands li.moderate::before { background: #f59e0b; }
  ul.bands li.high { background: #fee2e2; color: #7f1d1d; border-color: rgba(220,38,38,.45); }
  ul.bands li.high::before { background: #ef4444; }
  @media (prefers-color-scheme: dark) {
    ul.bands li.low { background: rgba(34,197,94,.15); color: #bbf7d0; }
    ul.bands li.moderate { background: rgba(245,158,11,.15); color: #fde68a; }
    ul.bands li.high { background: rgba(239,68,68,.15); color: #fecaca; }
  }
  ul.features { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 10px; }
  ul.features li { display: flex; align-items: flex-start; gap: 12px; line-height: 1.6; }
  .feature-check {
    flex: none; display: grid; place-items: center; width: 22px; height: 22px; margin-top: 2px;
    border-radius: 50%; color: #15803d; background: #dcfce7; box-shadow: inset 0 0 0 1px rgba(22,163,74,.4);
  }
  .feature-check svg { width: 13px; height: 13px; }
  @media (prefers-color-scheme: dark) {
    .feature-check { background: rgba(34,197,94,.15); color: #86efac; box-shadow: inset 0 0 0 1px rgba(74,222,128,.4); }
  }
  dl.dev-rows { margin: 12px 0 0; }
  .dev-row {
    display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between;
    gap: 2px 16px; padding: 10px 0; border-bottom: 1px solid var(--panel-ring);
  }
  .dev-row:last-child { border-bottom: 0; }
  .dev-row dt { font-size: .9rem; font-weight: 600; color: var(--muted); }
  .dev-row dd { margin: 0; font-weight: 600; word-break: break-word; text-align: right; }
  .dev-row dd a { color: #1d4ed8; text-decoration: none; }
  .dev-row dd a:hover { text-decoration: underline; }
  @media (prefers-color-scheme: dark) { .dev-row dd a { color: #93c5fd; } }
  ol.info-sections { list-style: none; margin: 0; padding: 0; display: grid; gap: 24px; }
  ol.info-sections li { display: flex; align-items: flex-start; gap: 14px; }
  .section-num {
    flex: none; display: grid; place-items: center; width: 28px; height: 28px; margin-top: 2px;
    border-radius: 50%; font-size: .88rem; font-weight: 700; color: #1e40af;
    background: #eff6ff; box-shadow: inset 0 0 0 1px rgba(191,219,254,.9);
  }
  @media (prefers-color-scheme: dark) {
    .section-num { background: rgba(59,130,246,.12); color: #bfdbfe; box-shadow: inset 0 0 0 1px rgba(96,165,250,.35); }
  }
  .info-section-text { min-width: 0; }
  .info-section-text h3 { margin: 0; font-weight: 700; letter-spacing: -.01em; }
  .info-section-text p { margin: 4px 0 0; color: var(--muted); line-height: 1.7; }
  ul.detail-rows { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 12px; }
  ul.detail-rows li {
    display: flex; align-items: center; gap: 14px;
    background: var(--panel); border: 1px solid var(--panel-ring);
    border-radius: 20px; padding: 16px;
  }
  .detail-tile {
    flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; color: #fff;
    background: linear-gradient(140deg, #2563eb, #4338ca);
    box-shadow: 0 10px 22px -8px rgba(37,99,235,.6);
  }
  .detail-tile svg { width: 20px; height: 20px; }
  .detail-label { display: block; font-size: .88rem; font-weight: 600; color: var(--muted); }
  .detail-value { display: block; font-weight: 600; word-break: break-all; }
  .detail-value a { color: #1d4ed8; text-decoration: none; }
  .detail-value a:hover { text-decoration: underline; }
  @media (prefers-color-scheme: dark) { .detail-value a { color: #93c5fd; } }
  .note-box {
    display: flex; gap: 10px; align-items: flex-start; border-radius: 18px;
    padding: 14px 16px; margin: 16px 0 0; font-size: .92rem; line-height: 1.6;
  }
  .note-box svg { width: 18px; height: 18px; flex: none; margin-top: 2px; }
  .note-amber { background: #fffbeb; color: #78350f; box-shadow: inset 0 0 0 1px rgba(252,211,77,.8); }
  .note-green { background: #f0fdf4; color: #14532d; box-shadow: inset 0 0 0 1px rgba(134,239,172,.8); font-weight: 500; }
  .note-green a { color: inherit; font-weight: 700; word-break: break-all; }
  @media (prefers-color-scheme: dark) {
    .note-amber { background: rgba(245,158,11,.1); color: #fde68a; }
    .note-green { background: rgba(34,197,94,.1); color: #bbf7d0; }
  }
  .form-note { margin: 8px 0 0; font-size: .92rem; color: var(--muted); line-height: 1.65; }
  .contact-form { margin-top: 20px; display: grid; gap: 20px; }
  .contact-form label.field-label svg { width: 20px; height: 20px; }
  input.field, textarea.field {
    width: 100%; font: inherit; line-height: 1.6; color: var(--text);
    border: 0; border-radius: 18px; padding: 13px 16px;
    background: var(--field-bg);
    box-shadow: inset 0 0 0 1px var(--field-ring), inset 0 2px 6px rgba(15,23,42,.06);
    transition: box-shadow .2s, background .2s;
  }
  textarea.field { min-height: 140px; }
  input.field::placeholder { color: #64748b; }
  input.field:focus, textarea.field:focus {
    outline: none; box-shadow: 0 0 0 4px rgba(59,130,246,.25), inset 0 0 0 1px rgba(59,130,246,.5);
  }
  .field-error {
    display: flex; align-items: center; gap: 6px; margin: 8px 0 0;
    font-size: .92rem; font-weight: 600; color: #b91c1c;
  }
  .field-error svg { width: 16px; height: 16px; flex: none; }
  @media (prefers-color-scheme: dark) { .field-error { color: #fca5a5; } }
  ul.faqs { list-style: none; margin: 0; padding: 0; }
  ul.faqs > li + li { border-top: 1px solid var(--panel-ring); }
  .faq-btn {
    appearance: none; border: 0; background: transparent; font: inherit; font-weight: 700;
    letter-spacing: -.01em; color: var(--text); cursor: pointer; text-align: left;
    display: flex; align-items: center; gap: 12px; width: 100%;
    min-height: 52px; padding: 12px; border-radius: 18px; transition: background .2s;
  }
  .faq-btn:hover { background: var(--panel); }
  .faq-num {
    flex: none; display: grid; place-items: center; width: 28px; height: 28px;
    border-radius: 50%; font-size: .88rem; font-weight: 700; color: #1e40af;
    background: #eff6ff; box-shadow: inset 0 0 0 1px rgba(191,219,254,.9); transition: .2s;
  }
  .faq-btn[aria-expanded="true"] .faq-num {
    color: #fff; background: linear-gradient(140deg, #2563eb, #4338ca); box-shadow: none;
  }
  @media (prefers-color-scheme: dark) {
    .faq-num { background: rgba(59,130,246,.12); color: #bfdbfe; box-shadow: inset 0 0 0 1px rgba(96,165,250,.35); }
    .faq-btn[aria-expanded="true"] .faq-num { color: #fff; }
  }
  .faq-q { flex: 1; min-width: 0; }
  .faq-chevron { flex: none; display: inline-flex; color: #94a3b8; transition: transform .2s; }
  .faq-chevron svg { width: 20px; height: 20px; }
  .faq-btn[aria-expanded="true"] .faq-chevron { transform: rotate(180deg); }
  .faq-panel { padding: 0 16px 16px 52px; animation: fadeSlide .4s cubic-bezier(.22,1,.36,1) both; }
  .faq-panel p { margin: 0; color: var(--muted); line-height: 1.7; white-space: pre-line; }
  [hidden] { display: none !important; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
    html { scroll-behavior: auto; }
  }

  /* ---------- v5 clean design overrides (mirror the app) ---------- */
  :root {
    --text: #0f172a; --muted: #52627d; --card: #ffffff;
    --card-ring: #e2e8f0; --panel: #f8fafc; --panel-ring: #e2e8f0;
    --field-bg: #ffffff; --field-ring: #cbd5e1;
    --shadow: 0 1px 2px rgba(16,24,40,.04), 0 12px 28px -20px rgba(16,24,40,.18);
    --track: #e2e8f0;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --text: #f1f5f9; --muted: #9fb0c9; --card: #0f172a;
      --card-ring: rgba(255,255,255,.1); --panel: rgba(255,255,255,.04);
      --panel-ring: rgba(255,255,255,.1); --field-bg: #020617;
      --field-ring: rgba(255,255,255,.15);
      --shadow: 0 12px 28px -20px rgba(0,0,0,.7);
      --track: rgba(255,255,255,.1);
    }
  }
  body { background: #f5f6f8; }
  @media (prefers-color-scheme: dark) { body { background: #0c1118; } }
  .wrap { max-width: 768px; }
  header {
    position: sticky; top: 0; z-index: 40; overflow: visible; color: var(--text);
    background: rgba(255,255,255,.95); backdrop-filter: blur(12px);
    border-bottom: 1px solid #e2e8f0;
  }
  @media (prefers-color-scheme: dark) {
    header { background: rgba(2,6,23,.95); border-bottom-color: rgba(255,255,255,.1); }
  }
  header::before, .orb { display: none; }
  .hero-inner { padding: 12px 16px; }
  .head-row { align-items: center; flex-wrap: nowrap; }
  .brand { gap: 10px; align-items: center; }
  .logo-tile {
    width: 40px; height: 40px; border-radius: 12px; color: #1d4ed8;
    background: #eff6ff; border: 1px solid #dbeafe; backdrop-filter: none; box-shadow: none;
  }
  .logo-tile svg { width: 22px; height: 22px; color: #1d4ed8; }
  @media (prefers-color-scheme: dark) {
    .logo-tile { background: rgba(59,130,246,.12); border-color: rgba(96,165,250,.25); }
    .logo-tile svg { color: #93c5fd; }
  }
  .brand-name { font-weight: 800; letter-spacing: -.02em; line-height: 1.2; }
  .brand-sub { font-size: .78rem; font-weight: 500; color: var(--muted); line-height: 1.3; }
  .lang-toggle { background: #f1f5f9; border: 0; backdrop-filter: none; }
  .lang-toggle button { color: #64748b; padding: 8px 14px; min-height: 40px; font-size: .92rem; }
  .lang-toggle button:hover { background: transparent; color: var(--text); }
  .lang-toggle button[aria-pressed="true"] {
    background: #fff; color: #1d4ed8; box-shadow: 0 1px 2px rgba(16,24,40,.08), inset 0 0 0 1px #e2e8f0;
  }
  @media (prefers-color-scheme: dark) {
    .lang-toggle { background: rgba(255,255,255,.06); }
    .lang-toggle button { color: #94a3b8; }
    .lang-toggle button[aria-pressed="true"] {
      background: #1e293b; color: #93c5fd; box-shadow: inset 0 0 0 1px rgba(255,255,255,.12);
    }
  }
  .greeting { padding: 8px 4px 4px; margin-bottom: 16px; }
  .eyebrow {
    margin: 0; font-size: .75rem; font-weight: 700;
    letter-spacing: .14em; text-transform: uppercase; color: #1d4ed8;
  }
  @media (prefers-color-scheme: dark) { .eyebrow { color: #93c5fd; } }
  .greeting h1 { margin-top: 8px; max-width: 640px; }
  .greeting .subtitle { color: var(--muted); }
  main { margin-top: 0; padding-top: 24px; padding-bottom: 32px; }
  .card {
    border-radius: 20px; backdrop-filter: none; padding: 20px; margin-bottom: 16px;
  }
  @media (min-width: 640px) { .card { padding: 24px; } }
  textarea, input.field, textarea.field {
    border-radius: 16px; box-shadow: inset 0 0 0 1px var(--field-ring);
  }
  textarea:focus, input.field:focus, textarea.field:focus {
    box-shadow: 0 0 0 4px rgba(59,130,246,.2), inset 0 0 0 1px rgba(59,130,246,.5);
  }
  .btn { border-radius: 16px; }
  .btn-primary {
    background: linear-gradient(135deg, #2563eb, #4f46e5);
    box-shadow: 0 10px 22px -12px rgba(37,99,235,.7);
  }
  .btn-primary:hover { transform: none; filter: brightness(1.1); }
  .btn-ghost { background: var(--card); box-shadow: inset 0 0 0 1px #cbd5e1; }
  .btn-ghost:hover { transform: none; background: #f8fafc; box-shadow: inset 0 0 0 1px #cbd5e1; }
  @media (prefers-color-scheme: dark) {
    .btn-ghost { box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); }
    .btn-ghost:hover { background: rgba(255,255,255,.08); box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); }
  }
  .samples { border-top-color: #f1f5f9; margin-top: 16px; padding-top: 16px; }
  @media (prefers-color-scheme: dark) { .samples { border-top-color: rgba(255,255,255,.08); } }
  .chip:hover { transform: none; box-shadow: inset 0 0 0 1px rgba(100,116,139,.35); }
  .trust {
    display: grid; gap: 8px; margin: 24px 0 0; padding-top: 16px;
    border-top: 1px solid #f1f5f9;
  }
  @media (min-width: 640px) { .trust { grid-template-columns: repeat(3, 1fr); } }
  @media (prefers-color-scheme: dark) { .trust { border-top-color: rgba(255,255,255,.08); } }
  .trust li {
    background: transparent; border: 0; backdrop-filter: none; padding: 0;
    color: var(--muted); font-weight: 500; font-size: .9rem;
  }
  .trust svg { color: #1d4ed8; }
  @media (prefers-color-scheme: dark) { .trust svg { color: #60a5fa; } }
  .result { border-width: 1px; }
  .result.low, .result.moderate, .result.high { border-color: var(--card-ring); }
  .result-glow { display: none; }
  .result-head h2 .tile, .page-tile, .detail-tile {
    color: #1d4ed8; background: #eff6ff; box-shadow: inset 0 0 0 1px #dbeafe;
  }
  @media (prefers-color-scheme: dark) {
    .result-head h2 .tile, .page-tile, .detail-tile {
      color: #93c5fd; background: rgba(59,130,246,.12);
      box-shadow: inset 0 0 0 1px rgba(96,165,250,.25);
    }
  }
  .risk-badge.low .badge-icon { background: #16a34a; }
  .risk-badge.moderate .badge-icon { background: #d97706; }
  .risk-badge.high .badge-icon { background: #dc2626; }
  .risk-badge.insufficient_evidence .badge-icon { background: #64748b; }
  mark { background: #fde68a; }
  ul.indicators { display: block; }
  ul.indicators li {
    background: transparent; border: 0; border-radius: 0; padding: 16px 0;
  }
  ul.indicators li + li { border-top: 1px solid #f1f5f9; }
  @media (prefers-color-scheme: dark) {
    ul.indicators li + li { border-top-color: rgba(255,255,255,.08); }
  }
  ul.indicators li:hover { transform: none; box-shadow: none; }
  .ind-icon {
    width: 40px; height: 40px; border-radius: 12px; color: #1d4ed8;
    background: #eff6ff; box-shadow: inset 0 0 0 1px #dbeafe;
  }
  @media (prefers-color-scheme: dark) {
    .ind-icon { color: #93c5fd; background: rgba(59,130,246,.12); box-shadow: inset 0 0 0 1px rgba(96,165,250,.25); }
  }
  .guidance-box { border-radius: 16px; background: #eff6ff; box-shadow: inset 0 0 0 1px #dbeafe; }
  @media (prefers-color-scheme: dark) {
    .guidance-box { background: rgba(59,130,246,.1); box-shadow: inset 0 0 0 1px rgba(96,165,250,.25); }
  }
  .disclaimer, .highlighted, .panel-box, ul.detail-rows li, .risk-note { border-radius: 16px; }
  .faq-btn[aria-expanded="true"] .faq-num { background: #2563eb; }
  footer {
    background: #ffffff; color: var(--muted);
    border-top: 1px solid #e2e8f0; padding: 24px 0 28px;
  }
  @media (prefers-color-scheme: dark) {
    footer { background: #020617; border-top-color: rgba(255,255,255,.1); }
  }
  footer .foot-icon {
    background: #eff6ff; border: 1px solid #dbeafe; border-radius: 10px;
    width: 30px; height: 30px;
  }
  footer .foot-icon svg { color: #1d4ed8; }
  @media (prefers-color-scheme: dark) {
    footer .foot-icon { background: rgba(59,130,246,.12); border-color: rgba(96,165,250,.25); }
    footer .foot-icon svg { color: #93c5fd; }
  }
  .footer-nav { border-top: 1px solid #f1f5f9; padding-top: 12px; }
  @media (prefers-color-scheme: dark) { .footer-nav { border-top-color: rgba(255,255,255,.08); } }
  .footer-link { color: #64748b; border-radius: 12px; min-height: 44px; padding: 10px 14px; }
  .footer-link:hover { background: #f8fafc; color: var(--text); }
  .footer-link[aria-current="page"] { background: #eff6ff; color: #1d4ed8; }
  @media (prefers-color-scheme: dark) {
    .footer-link { color: #94a3b8; }
    .footer-link:hover { background: rgba(255,255,255,.06); color: #fff; }
    .footer-link[aria-current="page"] { background: rgba(59,130,246,.15); color: #93c5fd; }
  }
  .top-nav {
    position: static; border-bottom: 0; background: transparent;
    backdrop-filter: none; box-shadow: none;
  }
  @media (prefers-color-scheme: dark) { .top-nav { background: transparent; } }
  .top-nav-inner { padding-top: 0; padding-bottom: 8px; }
  .nav-btn { position: relative; border-radius: 12px; color: #64748b; }
  .nav-btn:hover { background: #f1f5f9; color: var(--text); box-shadow: none; }
  .nav-btn[aria-current="page"] { color: #1d4ed8; background: transparent; box-shadow: none; }
  .nav-btn[aria-current="page"]::after {
    content: ""; position: absolute; left: 12px; right: 12px; bottom: -8px; height: 2px;
    border-radius: 999px; background: linear-gradient(90deg, #2563eb, #4f46e5);
  }
  @media (prefers-color-scheme: dark) {
    .nav-btn { color: #94a3b8; }
    .nav-btn:hover { background: rgba(255,255,255,.06); color: #fff; }
    .nav-btn[aria-current="page"] { color: #93c5fd; }
  }
  .bottom-nav {
    border-top: 1px solid #e2e8f0; background: rgba(255,255,255,.95); box-shadow: none;
  }
  .bottom-nav-inner { grid-template-columns: repeat(4, 1fr); max-width: 768px; }
  .bottom-btn { position: relative; }
  .bottom-btn[aria-current="page"]::before {
    content: ""; position: absolute; top: 0; left: 24px; right: 24px; height: 2px;
    border-radius: 999px; background: linear-gradient(90deg, #2563eb, #4f46e5);
  }
  .bottom-btn[aria-current="page"] .tab-icon {
    color: #1d4ed8; background: #eff6ff; box-shadow: none;
  }
  @media (prefers-color-scheme: dark) {
    .bottom-nav { background: rgba(2,6,23,.95); border-top-color: rgba(255,255,255,.1); }
    .bottom-btn[aria-current="page"] .tab-icon { color: #93c5fd; background: rgba(59,130,246,.15); }
  }
  @media (min-width: 768px) {
    .top-nav { display: block; }
    .bottom-nav { display: none; }
    .hero-inner { padding-bottom: 12px; }
    main { margin-top: 0; }
  }
  /* History page rows */
  .history-head { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
  .history-head h2 { margin: 0; font-size: 1.05rem; font-weight: 700; letter-spacing: -.01em; display: flex; align-items: center; gap: 8px; }
  .history-head h2 svg { width: 20px; height: 20px; color: #1d4ed8; }
  @media (prefers-color-scheme: dark) { .history-head h2 svg { color: #60a5fa; } }
  ul.history-list { list-style: none; margin: 8px 0 0; padding: 0; }
  ul.history-list li {
    display: flex; gap: 12px; align-items: flex-start; padding: 14px 0;
  }
  ul.history-list li + li { border-top: 1px solid #f1f5f9; }
  @media (prefers-color-scheme: dark) {
    ul.history-list li + li { border-top-color: rgba(255,255,255,.08); }
  }
  .history-badge {
    flex: none; display: inline-flex; align-items: center; gap: 6px;
    border-radius: 999px; padding: 4px 10px; font-size: .78rem; font-weight: 700;
    font-variant-numeric: tabular-nums; border: 1px solid;
  }
  .history-badge::before { content: ""; width: 8px; height: 8px; border-radius: 50%; }
  .history-badge.low { background: #dcfce7; color: #14532d; border-color: rgba(22,163,74,.45); }
  .history-badge.low::before { background: #22c55e; }
  .history-badge.moderate { background: #fef3c7; color: #78350f; border-color: rgba(217,119,6,.45); }
  .history-badge.moderate::before { background: #f59e0b; }
  .history-badge.high { background: #fee2e2; color: #7f1d1d; border-color: rgba(220,38,38,.45); }
  .history-badge.high::before { background: #ef4444; }
  .history-badge.insufficient_evidence { background: #e2e8f0; color: #1e293b; border-color: rgba(100,116,139,.45); }
  .history-badge.insufficient_evidence::before { background: #94a3b8; }
  @media (prefers-color-scheme: dark) {
    .history-badge.low { background: rgba(34,197,94,.15); color: #bbf7d0; }
    .history-badge.moderate { background: rgba(245,158,11,.15); color: #fde68a; }
    .history-badge.high { background: rgba(239,68,68,.15); color: #fecaca; }
    .history-badge.insufficient_evidence { background: rgba(100,116,139,.18); color: #e2e8f0; }
  }
  .history-main { min-width: 0; flex: 1; }
  .history-snippet { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .history-when { margin: 2px 0 0; font-size: .82rem; color: var(--muted); }
  .history-empty {
    margin: 16px 0 0; background: var(--panel); border: 1px solid var(--panel-ring);
    border-radius: 16px; padding: 16px; color: var(--muted); font-size: .94rem;
  }
  .history-privacy { display: flex; gap: 8px; align-items: flex-start; margin: 16px 0 0; font-size: .85rem; color: var(--muted); line-height: 1.6; }
  .history-privacy svg { width: 14px; height: 14px; flex: none; margin-top: 3px; }

  /* ===== v6 minimal: plain background, hairlines, one job per screen ===== */
  body { background: #ffffff; font-size: 17px; line-height: 1.65; }
  @media (prefers-color-scheme: dark) { body { background: #0b0f14; } }
  .wrap { max-width: 672px; padding: 0 20px; }
  header { background: transparent; color: var(--text); border-bottom: 1px solid #e2e8f0; }
  header::before, .orb { display: none; }
  @media (prefers-color-scheme: dark) { header { border-bottom-color: rgba(255,255,255,.1); } }
  .hero-inner { padding: 12px 16px; }
  .logo-tile { width: 36px; height: 36px; border-radius: 10px; background: #1d4ed8; border: 0; box-shadow: none; backdrop-filter: none; }
  .logo-tile svg { width: 20px; height: 20px; }
  .brand { align-items: center; gap: 10px; }
  .brand-name { font-weight: 700; letter-spacing: -.01em; white-space: nowrap; font-size: .95rem; }
  .logo-tile svg { color: #ffffff; }
  .brand-sub { display: none; }
  .lang-toggle { background: #f1f5f9; border: 0; backdrop-filter: none; }
  .lang-toggle button { color: #64748b; min-height: 40px; padding: 7px 8px; font-size: .85rem; }
  .lang-toggle button:hover { background: transparent; color: var(--text); }
  .lang-toggle button[aria-pressed="true"] { background: #ffffff; color: #1d4ed8; box-shadow: 0 1px 3px rgba(15,23,42,.12); }
  @media (prefers-color-scheme: dark) {
    .lang-toggle { background: rgba(255,255,255,.06); }
    .lang-toggle button[aria-pressed="true"] { background: #1e293b; color: #93c5fd; }
  }
  main { margin-top: 0; padding-top: 48px; padding-bottom: 64px; }
  .greeting { margin: 0 0 40px; }
  .eyebrow { display: none; }
  h1 { font-size: 1.9rem; font-weight: 700; max-width: none; }
  .subtitle { color: var(--muted); margin-top: 12px; max-width: none; }
  .card { background: transparent; border: 0; border-radius: 0; box-shadow: none; backdrop-filter: none; padding: 0; margin-bottom: 48px; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  textarea { background: #f8fafc; border-radius: 20px; padding: 18px 20px; box-shadow: inset 0 0 0 1px #e2e8f0; min-height: 168px; }
  textarea:focus { background: #fff; box-shadow: 0 0 0 2px #2563eb; }
  @media (prefers-color-scheme: dark) {
    textarea { background: rgba(255,255,255,.05); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    textarea:focus { background: transparent; }
  }
  .actions { margin-top: 32px; }
  .btn { border-radius: 999px; min-height: 56px; padding: 14px 32px; font-weight: 600; }
  .btn-primary { background: #2563eb; box-shadow: none; flex: 1; }
  .btn-primary:hover { transform: none; filter: none; background: #1d4ed8; }
  @media (prefers-color-scheme: dark) { .btn-primary { background: #3b82f6; } .btn-primary:hover { background: #60a5fa; } }
  .btn-ghost { box-shadow: inset 0 0 0 1px #cbd5e1; background: transparent; }
  .btn-ghost:hover { transform: none; box-shadow: inset 0 0 0 1px #94a3b8; }
  .samples { border-top: 0; margin-top: 32px; padding-top: 0; text-align: center; }
  .example-link {
    appearance: none; border: 0; background: transparent; font: inherit; font-weight: 500;
    color: #1d4ed8; cursor: pointer; min-height: 44px; padding: 10px 16px; border-radius: 999px;
  }
  .example-link:hover { text-decoration: underline; text-underline-offset: 4px; }
  .example-link:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(59,130,246,.45); }
  .muted-link { color: #64748b; }
  @media (prefers-color-scheme: dark) { .example-link { color: #93c5fd; } .muted-link { color: #94a3b8; } }
  #sample-list { display: flex; flex-direction: column; align-items: center; }
  #sample-list[hidden] { display: none; }
  .chip { background: transparent; box-shadow: none; border: 0; margin: 0; }
  .chip::before { display: none; }
  .chip:hover { transform: none; box-shadow: none; text-decoration: underline; text-underline-offset: 4px; }
  .chip-red { color: #b91c1c; } .chip-green { color: #15803d; }
  @media (prefers-color-scheme: dark) {
    .chip-red, .chip-green { background: transparent; box-shadow: none; }
    .chip-red { color: #fca5a5; } .chip-green { color: #86efac; }
  }
  .error { background: transparent; box-shadow: none; padding: 0; color: #b91c1c; }
  @media (prefers-color-scheme: dark) { .error { background: transparent; color: #fca5a5; } }
  .trust { display: none; }
  .demo-note { margin: 40px 0 0; text-align: center; }
  /* Result: one clear answer, then plain sections */
  .result { border: 0; overflow: visible; }
  .result-glow { display: none; }
  .summary { flex-direction: column; text-align: center; gap: 8px; margin-top: 8px; }
  .risk-badge { background: transparent !important; border: 0; padding: 0; font-size: 1.9rem; font-weight: 700; letter-spacing: -.02em; }
  .risk-badge .badge-icon { display: none; }
  .risk-badge.low { color: #15803d; } .risk-badge.moderate { color: #b45309; }
  .risk-badge.high { color: #b91c1c; } .risk-badge.insufficient_evidence { color: #475569; }
  @media (prefers-color-scheme: dark) {
    .risk-badge.low { color: #86efac; } .risk-badge.moderate { color: #fcd34d; }
    .risk-badge.high { color: #fca5a5; } .risk-badge.insufficient_evidence { color: #cbd5e1; }
  }
  .risk-note { background: transparent !important; box-shadow: none !important; padding: 0; justify-content: center; text-align: center; }
  h3.section { font-size: 1.12rem; margin: 56px 0 12px; padding-top: 40px; border-top: 1px solid #e2e8f0; }
  h3.section svg { display: none; }
  @media (prefers-color-scheme: dark) { h3.section { border-top-color: rgba(255,255,255,.1); } }
  .highlighted { background: transparent; border: 0; border-radius: 0; padding: 0; }
  mark { background: #fde68a; box-shadow: none; }
  ul.indicators { display: block; }
  ul.indicators li { background: transparent; border: 0; border-radius: 0; padding: 24px 0; }
  ul.indicators li + li { border-top: 1px solid #e2e8f0; }
  @media (prefers-color-scheme: dark) { ul.indicators li + li { border-top-color: rgba(255,255,255,.1); } }
  .ind-weight { background: transparent; border: 0; color: #94a3b8; padding: 0; }
  .guidance-box { background: transparent; box-shadow: none; border-radius: 0; padding: 0; }
  .disclaimer-plain { margin-top: 48px; font-size: .9rem; color: var(--muted); line-height: 1.65; }
  .result-actions { margin-top: 56px; }
  /* Pages: plain, hairlines */
  .page-head { display: block; }
  .page-tile { display: none; }
  .page-title { font-size: 1.9rem; }
  .panel-box, .history-empty, .note-box { background: transparent; border: 0; box-shadow: none; border-radius: 0; padding: 0; }
  .how-grid { display: block; margin-top: 0; }
  .panel-box { padding: 24px 0; border-top: 1px solid #e2e8f0; }
  @media (prefers-color-scheme: dark) { .panel-box { border-top-color: rgba(255,255,255,.1); } }
  .faq-num { display: none; }
  .faq-panel { padding: 0 0 32px; }
  .faq-btn { padding: 20px 0; }
  .faq-btn:hover { background: transparent; }
  ul.detail-rows li { background: transparent; border: 0; border-bottom: 1px solid #e2e8f0; border-radius: 0; padding: 20px 0; }
  @media (prefers-color-scheme: dark) { ul.detail-rows li { border-bottom-color: rgba(255,255,255,.1); } }
  .detail-tile { background: #f1f5f9; box-shadow: none; border-radius: 999px; }
  footer { background: transparent; border-top: 1px solid #e2e8f0; }
  @media (prefers-color-scheme: dark) { footer { background: transparent; } }
  footer .foot-icon { display: none; }
  .bottom-nav { background: #ffffff; backdrop-filter: none; }
  @media (prefers-color-scheme: dark) { .bottom-nav { background: #0b0f14; } }
  .bottom-btn[aria-current="page"] .tab-icon { background: transparent; color: inherit; }
  .bottom-btn[aria-current="page"]::before { display: none; }
  .nav-btn[aria-current="page"]::after { background: #2563eb; }
</style>
</head>
<body>
<header>
  <div class="wrap hero-inner">
    <div class="head-row">
      <div class="brand">
        <div class="logo-tile" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4.5"/></svg>
        </div>
        <div>
          <div class="brand-name">Scam Detector</div>
          <div class="brand-sub" id="brand-sub"></div>
        </div>
      </div>
      <div class="lang-toggle" role="group" aria-label="Language">
        <button type="button" id="lang-en" aria-pressed="true">EN</button>
        <button type="button" id="lang-si" aria-pressed="false">සිංහල</button>
        <button type="button" id="lang-ta" aria-pressed="false">தமிழ்</button>
      </div>
    </div>
  </div>
  <nav class="top-nav" id="top-nav"></nav>
</header>

<main class="wrap">
 <div id="home-view">
  <section class="greeting" id="greeting">
    <h1 id="app-title"></h1>
    <p class="subtitle" id="app-subtitle"></p>
  </section>
  <section class="card" id="checker" aria-labelledby="message-label">
    <label class="field-label sr-only" id="message-label" for="message"></label>
    <textarea id="message"></textarea>
    <div class="char-count" id="char-count"></div>
    <p class="error" id="error" role="alert" hidden></p>
    <div class="actions">
      <button type="button" class="btn btn-primary" id="analyze"></button>
    </div>
    <div class="samples">
      <button type="button" class="example-link" id="try-sample" aria-expanded="false"></button>
      <div id="sample-list" hidden>
        <button type="button" class="chip chip-red" id="sample-en"></button>
        <button type="button" class="chip chip-red" id="sample-singlish"></button>
        <button type="button" class="chip chip-red" id="sample-tamil"></button>
        <button type="button" class="chip chip-green" id="sample-legit"></button>
      </div>
      <div>
        <button type="button" class="example-link muted-link" id="clear"></button>
      </div>
    </div>
  </section>

  <section class="card result" id="result" aria-live="polite" hidden></section>

  <p class="demo-note" id="demo-note"></p>
 </div>
 <div id="page-view" hidden></div>
</main>

<footer>
  <div class="wrap foot-row">
    <span class="foot-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
    </span>
    <div id="privacy-note"></div>
  </div>
  <nav class="wrap footer-nav" id="footer-nav"></nav>
</footer>

<nav class="bottom-nav" id="bottom-nav"></nav>

"""

GLUE = r"""/* ===== Demo UI (no backend, no network, no service worker) ===== */
var DEMO_NOTE = {
  en: "Demo version: paste a message to check it — analysis runs entirely on your device. Screenshot upload is available in the full app.",
  si: "ආදර්ශන අනුවාදය: පරීක්ෂා කිරීමට පණිවිඩයක් අලවන්න — විශ්ලේෂණය සම්පූර්ණයෙන්ම ඔබේ උපාංගයේදීම සිදු වේ. තිර රූප උඩුගත කිරීම සම්පූර්ණ යෙදුමේ ඇත.",
  ta: "செயல்விளக்கப் பதிப்பு: சரிபார்க்க ஒரு செய்தியை ஒட்டவும் — பகுப்பாய்வு முழுவதுமாக உங்கள் சாதனத்திலேயே நடக்கிறது. ஸ்கிரீன்ஷாட் பதிவேற்றம் முழுச் செயலியில் உள்ளது."
};

/* Inline SVG icons (static markup only; user text is always inserted
   via textContent / text nodes, never innerHTML). */
var ICONS = {
  shieldCheck: '<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4.5"/>',
  alertTriangle: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  banknote: '<path d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01"/><path d="M18 12h.01"/>',
  key: '<path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z"/><path d="M16.5 7.5h.01"/>',
  gift: '<path d="M3 8h18v4H3z"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  idCard: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 17c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2"/><path d="M15 10h4"/><path d="M15 14h4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  briefcase: '<path d="M3 7h18a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  lock: '<path d="M5 11h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  wifiOff: '<path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.8a15 15 0 0 1 4.2-2.8"/><path d="M10.7 5.1A15 15 0 0 1 22 8.8"/><path d="M12 20h.01"/>',
  smartphone: '<path d="M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><path d="M12 18h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  lifeBuoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.2 4.2"/><path d="m14.9 14.9 4.2 4.2"/><path d="m14.9 9.1 4.2-4.2"/><path d="m4.9 19.1 4.2-4.2"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6"/><path d="M9 17h6"/>',
  sparkles: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  home: '<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.5 2"/>',
  mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="m22 7-10 6L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  helpCircle: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4"/><path d="M12 17h.01"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>'
};

/* App identity constants -- source of truth is
   frontend/src/components/appInfo.js in the app; mirrored here once
   because the demo embeds only rules/detector/i18n verbatim. */
var APP_INFO = {
  version: "1.0.0",
  developerName: "G.M.C.D. Bandara",
  developerRegistration: "2022/ICTS/47",
  contactEmail: "dchanuka867@gmail.com",
  contactPhone: "+94 XX XXX XXXX" /* placeholder, as in appInfo.js */
};

var NAV_ITEMS = [
  { view: "home", icon: "home", labelKey: "navHome" },
  { view: "history", icon: "history", labelKey: "navHistory" },
  { view: "about", icon: "info", labelKey: "navAbout" },
  { view: "contact", icon: "mail", labelKey: "navContact" }
];
var FOOTER_ITEMS = [
  { view: "about", icon: "info", labelKey: "navAbout" },
  { view: "contact", icon: "mail", labelKey: "navContact" },
  { view: "privacy", icon: "lock", labelKey: "navPrivacy" },
  { view: "help", icon: "helpCircle", labelKey: "navHelp" },
  { view: "terms", icon: "fileText", labelKey: "navTerms" }
];

var CATEGORY_ICONS = {
  urgency: ["clock", "linear-gradient(140deg,#fbbf24,#ea580c)"],
  urgent_language: ["clock", "linear-gradient(140deg,#fbbf24,#ea580c)"],
  threat: ["alertTriangle", "linear-gradient(140deg,#ef4444,#e11d48)"],
  advance_payment: ["banknote", "linear-gradient(140deg,#34d399,#0f766e)"],
  financial_request: ["banknote", "linear-gradient(140deg,#34d399,#0f766e)"],
  money_request: ["banknote", "linear-gradient(140deg,#34d399,#0f766e)"],
  payment_request: ["banknote", "linear-gradient(140deg,#34d399,#0f766e)"],
  credential_request: ["key", "linear-gradient(140deg,#f43f5e,#dc2626)"],
  otp_request: ["key", "linear-gradient(140deg,#f43f5e,#dc2626)"],
  personal_information: ["idCard", "linear-gradient(140deg,#8b5cf6,#9333ea)"],
  personal_info_request: ["idCard", "linear-gradient(140deg,#8b5cf6,#9333ea)"],
  prize_lottery: ["gift", "linear-gradient(140deg,#d946ef,#db2777)"],
  prize_scam: ["gift", "linear-gradient(140deg,#d946ef,#db2777)"],
  prize: ["gift", "linear-gradient(140deg,#d946ef,#db2777)"],
  lottery: ["gift", "linear-gradient(140deg,#d946ef,#db2777)"],
  impersonation: ["idCard", "linear-gradient(140deg,#6366f1,#1d4ed8)"],
  bank_impersonation: ["idCard", "linear-gradient(140deg,#6366f1,#1d4ed8)"],
  government_impersonation: ["idCard", "linear-gradient(140deg,#6366f1,#1d4ed8)"],
  account_frozen: ["lock", "linear-gradient(140deg,#0ea5e9,#1d4ed8)"],
  account_suspension: ["lock", "linear-gradient(140deg,#0ea5e9,#1d4ed8)"],
  suspicious_link: ["link", "linear-gradient(140deg,#06b6d4,#0284c7)"],
  suspicious_url: ["link", "linear-gradient(140deg,#06b6d4,#0284c7)"],
  shortened_url: ["link", "linear-gradient(140deg,#06b6d4,#0284c7)"],
  short_url: ["link", "linear-gradient(140deg,#06b6d4,#0284c7)"],
  url: ["link", "linear-gradient(140deg,#06b6d4,#0284c7)"],
  link: ["link", "linear-gradient(140deg,#06b6d4,#0284c7)"],
  suspicious_job_offer: ["briefcase", "linear-gradient(140deg,#f59e0b,#ca8a04)"],
  job_scam: ["briefcase", "linear-gradient(140deg,#f59e0b,#ca8a04)"]
};

var GAUGE_COLORS = {
  low: ["#4ade80", "#059669", "shieldCheck"],
  moderate: ["#fbbf24", "#ea580c", "alertTriangle"],
  high: ["#f87171", "#be123c", "alertTriangle"],
  insufficient_evidence: ["#94a3b8", "#475569", "info"]
};

var lang = "en";
try {
  var savedLang = window.localStorage.getItem("scam-detector-language");
  if (savedLang === "en" || savedLang === "si" || savedLang === "ta") lang = savedLang;
} catch (e) { /* language persistence is a convenience */ }
var lastResult = null;
var lastText = "";
var currentView = "home";
var faqOpenIndex = 0;
/* Contact form state lives outside the rendered page so a language
   switch (which re-renders the page) keeps what was typed. Error
   values are i18n keys so they re-translate too. */
var contactState = { name: "", email: "", message: "", errors: {}, sent: false };

function el(id) { return document.getElementById(id); }
function t() { return translations[lang]; }
function make(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function icon(name) {
  var span = make("span");
  span.setAttribute("aria-hidden", "true");
  span.style.display = "contents";
  span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.alertTriangle) + "</svg>";
  return span;
}
function withIcon(node, name, text) {
  node.appendChild(icon(name));
  node.appendChild(document.createTextNode(text));
  return node;
}

function updateCharCount() {
  var len = el("message").value.length;
  el("char-count").textContent = len ? len + " " + t().characters : "";
  el("clear").hidden = !len;
}

function applyStrings() {
  var s = t();
  document.documentElement.lang = lang;
  try { window.localStorage.setItem("scam-detector-language", lang); } catch (e) {}
  el("brand-sub").textContent = "";
  el("app-title").textContent = s.homeTitle;
  el("app-subtitle").textContent = s.homeHint;
  el("lang-en").setAttribute("aria-pressed", String(lang === "en"));
  el("lang-si").setAttribute("aria-pressed", String(lang === "si"));
  el("lang-ta").setAttribute("aria-pressed", String(lang === "ta"));
  var label = el("message-label");
  label.textContent = "";
  withIcon(label, "message", s.messageLabel);
  el("message").placeholder = s.messagePlaceholder;
  el("analyze").textContent = s.analyze;
  el("clear").textContent = s.clear;
  el("try-sample").textContent = s.trySample;
  el("sample-en").textContent = s.sampleEnglishScam;
  el("sample-singlish").textContent = s.sampleSinglishScam;
  el("sample-tamil").textContent = s.sampleTamilScam;
  el("sample-legit").textContent = s.sampleLegitimate;
  el("privacy-note").textContent = s.privacyNote;
  el("demo-note").textContent = DEMO_NOTE[lang];
  el("error").hidden = true;
  updateCharCount();
  if (lastResult) renderResult();
  /* Navigation + info pages re-render in the new language; the home
     view (checker text + result) is only hidden, never rebuilt. */
  renderNav();
  if (currentView !== "home") renderPage();
  updateTitle();
}

/* Highlight matched fragments using text nodes only (never innerHTML),
   same interval-merge logic as the app's HighlightedText component. */
function highlightedNode(text, fragments) {
  var lower = text.toLowerCase();
  var intervals = [];
  fragments.forEach(function (fragment) {
    var needle = String(fragment == null ? "" : fragment).trim();
    if (!needle) return;
    var lowerNeedle = needle.toLowerCase();
    var from = 0;
    for (;;) {
      var start = lower.indexOf(lowerNeedle, from);
      if (start === -1) break;
      intervals.push({ start: start, end: start + needle.length });
      from = start + needle.length;
    }
  });
  intervals.sort(function (a, b) { return a.start - b.start || b.end - a.end; });
  var kept = [], coveredUntil = -1;
  intervals.forEach(function (iv) {
    if (iv.start < coveredUntil) return;
    kept.push(iv);
    coveredUntil = iv.end;
  });
  var p = make("p", "highlighted");
  var cursor = 0;
  kept.forEach(function (iv) {
    if (iv.start > cursor) p.appendChild(document.createTextNode(text.slice(cursor, iv.start)));
    p.appendChild(make("mark", null, text.slice(iv.start, iv.end)));
    cursor = iv.end;
  });
  if (cursor < text.length) p.appendChild(document.createTextNode(text.slice(cursor)));
  if (!p.childNodes.length) p.textContent = text;
  return p;
}

/* Circular gauge with animated arc + count-up, mirroring the app. */
function gaugeNode(score, category, label) {
  var colors = GAUGE_COLORS[category];
  var radius = 68;
  var circumference = 2 * Math.PI * radius;
  var wrap = make("div", "gauge");
  wrap.innerHTML =
    '<svg viewBox="0 0 168 168" role="progressbar" aria-label="" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + score + '">' +
    '<defs><linearGradient id="demo-gauge-gradient" x1="0%" y1="0%" x2="100%" y2="100%">' +
    '<stop offset="0%" stop-color="' + colors[0] + '"/><stop offset="100%" stop-color="' + colors[1] + '"/>' +
    "</linearGradient></defs>" +
    '<circle class="track" cx="84" cy="84" r="' + radius + '" fill="none" stroke-width="14"/>' +
    '<circle class="arc" cx="84" cy="84" r="' + radius + '" fill="none" stroke="url(#demo-gauge-gradient)" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + circumference + '"/>' +
    "</svg>";
  wrap.querySelector("svg").setAttribute("aria-label", label);
  var center = make("div", "gauge-center");
  var scoreEl = make("span", "gauge-score", "0");
  center.appendChild(scoreEl);
  center.appendChild(make("span", "gauge-of", "/ 100"));
  center.appendChild(make("span", "gauge-label", label));
  wrap.appendChild(center);

  var arc = wrap.querySelector(".arc");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || score === 0) {
    scoreEl.textContent = String(score);
    arc.style.strokeDashoffset = String(circumference * (1 - score / 100));
  } else {
    var start = null;
    var step = function (now) {
      if (!start) start = now;
      var progress = Math.min(1, (now - start) / 1000);
      var eased = 1 - Math.pow(1 - progress, 3);
      var shown = Math.round(score * eased);
      scoreEl.textContent = String(shown);
      arc.style.strokeDashoffset = String(circumference * (1 - shown / 100));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  return wrap;
}

function renderResult() {
  var s = t();
  var result = lastResult;
  var category = s.riskCategories[result.risk_category] ? result.risk_category : "insufficient_evidence";
  var score = Math.min(100, Math.max(0, Math.round(Number(result.score) || 0)));
  var indicators = Array.isArray(result.indicators) ? result.indicators : [];
  var guidance = result["guidance_" + lang] || result.guidance_en || result.guidance_si;

  var box = el("result");
  box.className = "card result " + category;
  box.textContent = "";

  var h2 = make("h2", "sr-only", s.resultTitle);
  box.appendChild(h2);

  var summary = make("div", "summary");
  summary.appendChild(gaugeNode(score, category, s.riskScore));
  var side = make("div");
  var riskBadge = make("span", "risk-badge " + category);
  var badgeIcon = make("span", "badge-icon");
  badgeIcon.appendChild(icon(GAUGE_COLORS[category][2]));
  riskBadge.appendChild(badgeIcon);
  riskBadge.appendChild(document.createTextNode(s.riskCategories[category]));
  side.appendChild(riskBadge);
  side.appendChild(make("p", "count-text",
    s.indicatorsFoundCount(indicators.length) + " \u00b7 " + s.offlineBadge));
  if (category === "low" || category === "insufficient_evidence") {
    var note = make("p", "risk-note " + category);
    withIcon(note, "info", category === "low" ? s.lowRiskNote : s.insufficientNote);
    side.appendChild(note);
  }
  summary.appendChild(side);
  box.appendChild(summary);

  if (guidance) {
    var guideTitle = make("h3", "section");
    withIcon(guideTitle, "lifeBuoy", s.guidanceTitle);
    box.appendChild(guideTitle);
    var guideBox = make("div", "guidance-box");
    guideBox.appendChild(make("p", "guidance", guidance));
    box.appendChild(guideBox);
  }


  var msgTitle = make("h3", "section");
  withIcon(msgTitle, "message", s.yourMessage);
  box.appendChild(msgTitle);
  box.appendChild(highlightedNode(lastText, indicators.map(function (i) { return i.matched_text; })));

  var indTitle = make("h3", "section");
  withIcon(indTitle, "alertTriangle", s.indicatorsTitle);
  box.appendChild(indTitle);
  if (!indicators.length) {
    var none = make("p", "risk-note low");
    withIcon(none, "shieldCheck", s.noIndicators);
    box.appendChild(none);
  } else {
    var list = make("ul", "indicators");
    indicators.forEach(function (indicator, index) {
      var li = make("li");
      li.style.animationDelay = (index * 90) + "ms";
      var row = make("div", "ind-row");
      var main = make("div", "ind-main");
      var indHead = make("div", "ind-head");
      indHead.appendChild(make("span", "ind-name", indicatorCategoryLabel(indicator.category, s)));
      if (indicator.weight != null) {
        indHead.appendChild(make("span", "ind-weight", "+" + indicator.weight));
      }
      main.appendChild(indHead);
      if (indicator.matched_text) {
        var matched = make("p", "ind-matched");

        matched.appendChild(make("mark", null, indicator.matched_text));
        main.appendChild(matched);
      }
      var explanation = indicator["explanation_" + lang] || indicator.explanation_en || indicator.explanation_si;
      if (explanation) main.appendChild(make("p", "ind-expl", explanation));
      row.appendChild(main);
      li.appendChild(row);
      list.appendChild(li);
    });
    box.appendChild(list);
  }

  var actions = make("div", "actions result-actions");
  var newCheck = make("button", "btn btn-primary", s.newCheck);
  newCheck.type = "button";
  newCheck.addEventListener("click", function () { el("clear").click(); });
  actions.appendChild(newCheck);
  box.appendChild(actions);

  var disclaimer = make("p", "disclaimer-plain");
  disclaimer.appendChild(make("strong", null, s.disclaimerTitle + ". "));
  disclaimer.appendChild(document.createTextNode(result["disclaimer_" + lang] || result.disclaimer || s.defaultDisclaimer));
  box.appendChild(disclaimer);

  box.hidden = false;
}

/* ===== Navigation + info pages (About / Contact / Privacy / Help / Terms) =====
   Mirrors the app: sticky top nav on desktop, fixed bottom tab bar on
   mobile, footer page links, hash-synced views (#/about, ...). Page
   content comes from the embedded i18n strings and is inserted with
   textContent / text nodes only. */

function viewFromHash() {
  var match = /^#\/(home|history|about|contact|privacy|help|terms)$/.exec(window.location.hash || "");
  return match ? match[1] : "home";
}

function pageTitleKey(view) {
  return {
    history: "historyTitle",
    about: "aboutTitle", contact: "contactTitle", privacy: "privacyTitle",
    help: "helpTitle", terms: "termsTitle"
  }[view];
}

function updateTitle() {
  var key = pageTitleKey(currentView);
  document.title = key ? t()[key] + " · Scam Detector"
                       : "Scam Message Detector — Sinhala, Tamil & English";
}

function navigate(view) {
  currentView = view;
  var hash = "#/" + view;
  if (window.location.hash !== hash) {
    try { window.location.hash = hash; } catch (e) { /* view state still applies */ }
  }
  applyView();
  window.scrollTo(0, 0);
}

function applyView() {
  var isHome = currentView === "home";
  el("home-view").hidden = !isHome;
  el("page-view").hidden = isHome;
  if (!isHome) renderPage();
  renderNav();
  updateTitle();
}

function navButton(item, className, buildContent) {
  var s = t();
  var btn = make("button", className);
  btn.type = "button";
  if (currentView === item.view) btn.setAttribute("aria-current", "page");
  buildContent(btn, s[item.labelKey]);
  btn.addEventListener("click", function () { navigate(item.view); });
  return btn;
}

function renderNav() {
  var s = t();
  var top = el("top-nav");
  top.setAttribute("aria-label", s.navLabel);
  top.textContent = "";
  var topInner = make("div", "wrap top-nav-inner");
  NAV_ITEMS.forEach(function (item) {
    topInner.appendChild(navButton(item, "nav-btn", function (btn, label) {
      withIcon(btn, item.icon, label);
    }));
  });
  top.appendChild(topInner);

  var bottom = el("bottom-nav");
  bottom.setAttribute("aria-label", s.navLabel);
  bottom.textContent = "";
  var bottomInner = make("div", "bottom-nav-inner");
  NAV_ITEMS.forEach(function (item) {
    bottomInner.appendChild(navButton(item, "bottom-btn", function (btn, label) {
      btn.setAttribute("aria-label", label);
      var pill = make("span", "tab-icon");
      pill.appendChild(icon(item.icon));
      btn.appendChild(pill);
      btn.appendChild(make("span", "tab-label", label));
    }));
  });
  bottom.appendChild(bottomInner);

  var footer = el("footer-nav");
  footer.setAttribute("aria-label", s.navLabel);
  footer.textContent = "";
  FOOTER_ITEMS.forEach(function (item) {
    footer.appendChild(navButton(item, "footer-link", function (btn, label) {
      btn.textContent = label;
    }));
  });
}

function pageHeader(iconName, title, intro) {
  var card = make("section", "card");
  var head = make("div", "page-head");
  var tile = make("span", "page-tile");
  tile.appendChild(icon(iconName));
  head.appendChild(tile);
  var text = make("div");
  text.appendChild(make("h2", "page-title", title));
  text.appendChild(make("p", "page-intro", intro));
  head.appendChild(text);
  card.appendChild(head);
  return card;
}

function sectionCard(iconName, title) {
  var card = make("section", "card");
  card.setAttribute("aria-label", title);
  var h3 = make("h3", "section");
  withIcon(h3, iconName, title);
  card.appendChild(h3);
  return card;
}

function renderAbout(s, page) {
  page.appendChild(pageHeader("info", s.aboutTitle, s.aboutIntro));

  var what = sectionCard("shieldCheck", s.aboutWhatTitle);
  what.appendChild(make("p", "page-body", s.aboutWhatBody));
  page.appendChild(what);

  var how = sectionCard("search", s.aboutHowTitle);
  var grid = make("div", "how-grid");
  s.aboutHowItems.forEach(function (item) {
    var box = make("article", "panel-box");
    box.appendChild(make("h4", null, item.title));
    box.appendChild(make("p", null, item.body));
    grid.appendChild(box);
  });
  how.appendChild(grid);
  how.appendChild(make("p", "bands-label", s.aboutRiskBandsLabel));
  var bands = make("ul", "bands");
  [["low", "0–19"], ["moderate", "20–49"], ["high", "50–100"]].forEach(function (band) {
    bands.appendChild(make("li", band[0], s.riskCategories[band[0]] + " · " + band[1]));
  });
  how.appendChild(bands);
  page.appendChild(how);

  var features = sectionCard("sparkles", s.aboutFeaturesTitle);
  var featureList = make("ul", "features");
  s.aboutFeatures.forEach(function (feature) {
    var li = make("li");
    var check = make("span", "feature-check");
    check.appendChild(icon("check"));
    li.appendChild(check);
    li.appendChild(make("span", null, feature));
    featureList.appendChild(li);
  });
  features.appendChild(featureList);
  page.appendChild(features);

  var developer = sectionCard("user", s.aboutDeveloperTitle);
  var dl = make("dl", "dev-rows");
  [
    [s.aboutDeveloperNameLabel, APP_INFO.developerName, null],
    [s.aboutRegistrationLabel, APP_INFO.developerRegistration, null],
    [s.aboutModuleLabel, s.aboutModuleValue, null],
    [s.aboutProjectLabel, s.aboutProjectValue, null],
    [s.contactEmailLabel, APP_INFO.contactEmail, "mailto:" + APP_INFO.contactEmail],
    [s.aboutVersionLabel, APP_INFO.version, null]
  ].forEach(function (row) {
    var wrap = make("div", "dev-row");
    wrap.appendChild(make("dt", null, row[0]));
    var dd = make("dd");
    if (row[2]) {
      var link = make("a", null, row[1]);
      link.href = row[2];
      dd.appendChild(link);
    } else {
      dd.textContent = row[1];
    }
    wrap.appendChild(dd);
    dl.appendChild(wrap);
  });
  developer.appendChild(dl);
  page.appendChild(developer);
}

function contactField(s, field, labelIcon, labelText, placeholder, isTextarea, autoComplete) {
  var wrap = make("div");
  var label = make("label", "field-label");
  label.htmlFor = "contact-" + field;
  withIcon(label, labelIcon, labelText);
  wrap.appendChild(label);
  var input = make(isTextarea ? "textarea" : "input", "field");
  input.id = "contact-" + field;
  if (!isTextarea) input.type = field === "email" ? "email" : "text";
  if (autoComplete) input.setAttribute("autocomplete", autoComplete);
  input.placeholder = placeholder;
  input.value = contactState[field];
  var errorKey = contactState.errors[field];
  if (errorKey) {
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "contact-" + field + "-error");
  }
  input.addEventListener("input", function () {
    contactState[field] = input.value;
    contactState.sent = false;
    var sentNote = el("contact-sent");
    if (sentNote) sentNote.hidden = true;
    if (contactState.errors[field]) {
      delete contactState.errors[field];
      var errorNode = el("contact-" + field + "-error");
      if (errorNode) errorNode.hidden = true;
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  });
  wrap.appendChild(input);
  if (errorKey) {
    var error = make("p", "field-error");
    error.id = "contact-" + field + "-error";
    error.setAttribute("role", "alert");
    withIcon(error, "alertTriangle", s[errorKey]);
    wrap.appendChild(error);
  }
  return wrap;
}

function renderContact(s, page) {
  page.appendChild(pageHeader("mail", s.contactTitle, s.contactIntro));

  var details = sectionCard("idCard", s.contactDetailsTitle);
  var rows = make("ul", "detail-rows");
  [
    ["mail", s.contactEmailLabel, APP_INFO.contactEmail, "mailto:" + APP_INFO.contactEmail],
    ["phone", s.contactPhoneLabel, APP_INFO.contactPhone, null],
    ["mapPin", s.contactLocationLabel, s.contactLocationValue, null]
  ].forEach(function (row) {
    var li = make("li");
    var tile = make("span", "detail-tile");
    tile.appendChild(icon(row[0]));
    li.appendChild(tile);
    var text = make("span");
    text.appendChild(make("span", "detail-label", row[1]));
    var value = make("span", "detail-value");
    if (row[3]) {
      var link = make("a", null, row[2]);
      link.href = row[3];
      value.appendChild(link);
    } else {
      value.textContent = row[2];
    }
    text.appendChild(value);
    li.appendChild(text);
    rows.appendChild(li);
  });
  details.appendChild(rows);
  var placeholderNote = make("p", "note-box note-amber");
  withIcon(placeholderNote, "alertTriangle", s.contactPlaceholderNote);
  details.appendChild(placeholderNote);
  page.appendChild(details);

  var formCard = sectionCard("message", s.contactFormTitle);
  formCard.appendChild(make("p", "form-note", s.contactFormNote));
  var form = make("form", "contact-form");
  form.noValidate = true;
  form.appendChild(contactField(s, "name", "user", s.contactNameLabel, s.contactNamePlaceholder, false, "name"));
  form.appendChild(contactField(s, "email", "mail", s.contactFormEmailLabel, s.contactEmailPlaceholder, false, "email"));
  form.appendChild(contactField(s, "message", "message", s.contactMessageLabel, s.contactMessagePlaceholder, true, null));
  var submitWrap = make("div");
  var submit = make("button", "btn btn-primary");
  submit.type = "submit";
  withIcon(submit, "send", s.contactSendEmail);
  submitWrap.appendChild(submit);
  form.appendChild(submitWrap);

  var sentNote = make("p", "note-box note-green");
  sentNote.id = "contact-sent";
  sentNote.setAttribute("role", "status");
  sentNote.hidden = !contactState.sent;
  sentNote.appendChild(icon("check"));
  var sentText = make("span");
  sentText.appendChild(document.createTextNode(s.contactSentNote + " "));
  var sentLink = make("a", null, APP_INFO.contactEmail);
  sentLink.href = "mailto:" + APP_INFO.contactEmail;
  sentText.appendChild(sentLink);
  sentNote.appendChild(sentText);
  form.appendChild(sentNote);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var strings = t();
    var name = contactState.name.trim();
    var email = contactState.email.trim();
    var message = contactState.message.trim();
    var errors = {};
    if (!name) errors.name = "contactNameRequired";
    if (!email) errors.email = "contactEmailRequired";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "contactEmailInvalid";
    if (!message) errors.message = "contactMessageRequired";
    contactState.errors = errors;
    if (Object.keys(errors).length) {
      contactState.sent = false;
      renderPage();
      var firstInvalid = el("contact-" + Object.keys(errors)[0]);
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    var body = [
      strings.contactNameLabel + ": " + name,
      strings.contactFormEmailLabel + ": " + email,
      "",
      message
    ].join("\n");
    /* Nothing is stored or sent over the network: the visitor's own
       email app opens with the message ready for them to send. */
    contactState.sent = true;
    sentNote.hidden = false;
    window.location.href = "mailto:" + APP_INFO.contactEmail +
      "?subject=" + encodeURIComponent(strings.contactMailSubject) +
      "&body=" + encodeURIComponent(body);
  });
  formCard.appendChild(form);
  page.appendChild(formCard);
}

function renderInfoSections(iconName, title, intro, sections, page) {
  page.appendChild(pageHeader(iconName, title, intro));
  var card = make("section", "card");
  var list = make("ol", "info-sections");
  sections.forEach(function (section, index) {
    var li = make("li");
    li.appendChild(make("span", "section-num", String(index + 1)));
    li.firstChild.setAttribute("aria-hidden", "true");
    var text = make("div", "info-section-text");
    text.appendChild(make("h3", null, section.title));
    text.appendChild(make("p", null, section.body));
    li.appendChild(text);
    list.appendChild(li);
  });
  card.appendChild(list);
  page.appendChild(card);
}

function renderHelp(s, page) {
  page.appendChild(pageHeader("helpCircle", s.helpTitle, s.helpIntro));
  var card = make("section", "card");
  var list = make("ul", "faqs");
  s.helpFaqs.forEach(function (faq, index) {
    var li = make("li");
    var heading = make("h3");
    heading.style.margin = "0";
    var btn = make("button", "faq-btn");
    btn.type = "button";
    btn.id = "faq-button-" + index;
    btn.setAttribute("aria-expanded", String(faqOpenIndex === index));
    btn.setAttribute("aria-controls", "faq-panel-" + index);
    btn.appendChild(make("span", "faq-num", String(index + 1)));
    btn.firstChild.setAttribute("aria-hidden", "true");
    btn.appendChild(make("span", "faq-q", faq.q));
    var chevron = make("span", "faq-chevron");
    chevron.appendChild(icon("chevronDown"));
    btn.appendChild(chevron);
    heading.appendChild(btn);
    li.appendChild(heading);
    var panel = make("div", "faq-panel");
    panel.id = "faq-panel-" + index;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-labelledby", "faq-button-" + index);
    panel.hidden = faqOpenIndex !== index;
    panel.appendChild(make("p", null, faq.a));
    li.appendChild(panel);
    btn.addEventListener("click", function () {
      faqOpenIndex = faqOpenIndex === index ? -1 : index;
      list.querySelectorAll(".faq-btn").forEach(function (other, otherIndex) {
        other.setAttribute("aria-expanded", String(faqOpenIndex === otherIndex));
      });
      list.querySelectorAll(".faq-panel").forEach(function (other, otherIndex) {
        other.hidden = faqOpenIndex !== otherIndex;
      });
    });
    list.appendChild(li);
  });
  card.appendChild(list);
  page.appendChild(card);
}


/* ===== History (on-device only, masked snippets -- mirrors the app) ===== */
var HISTORY_KEY = "scam-detector-history";
function maskSnippet(text) {
  var collapsed = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  var masked = collapsed
    .replace(/\d{3,}/g, function (digits) {
      var out = "";
      for (var i = 0; i < Math.min(digits.length, 8); i++) out += "•";
      return out;
    })
    .replace(/https?:\/\/\S+/gi, "[link]")
    .replace(/\bwww\.\S+/gi, "[link]");
  return masked.length > 60 ? masked.slice(0, 60) + "…" : masked;
}
function loadHistory() {
  try {
    var parsed = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) { return []; }
}
function addHistoryEntry(text, result) {
  var entry = {
    id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    at: new Date().toISOString(),
    risk_category: result.risk_category,
    score: result.score,
    offline: true,
    snippet: maskSnippet(text)
  };
  try {
    window.localStorage.setItem(
      HISTORY_KEY, JSON.stringify([entry].concat(loadHistory()).slice(0, 20)));
  } catch (e) { /* history is a convenience, not critical */ }
}
function renderHistory(s, page) {
  var history = loadHistory();
  var card = make("section", "card");
  card.setAttribute("aria-label", s.historyTitle);
  var head = make("div", "history-head");
  var h2 = make("h2");
  withIcon(h2, "history", s.historyTitle);
  head.appendChild(h2);
  if (history.length) {
    var clearBtn = make("button", "btn btn-ghost", s.clearHistory);
    clearBtn.type = "button";
    clearBtn.style.minHeight = "44px";
    clearBtn.style.padding = "8px 16px";
    clearBtn.addEventListener("click", function () {
      try { window.localStorage.removeItem(HISTORY_KEY); } catch (e) {}
      renderPage();
    });
    head.appendChild(clearBtn);
  }
  card.appendChild(head);
  if (!history.length) {
    card.appendChild(make("p", "history-empty", s.historyEmpty));
  } else {
    var list = make("ul", "history-list");
    history.forEach(function (entry) {
      var category = s.riskCategories[entry.risk_category]
        ? entry.risk_category : "insufficient_evidence";
      var li = make("li");
      li.appendChild(make("span", "history-badge " + category,
        s.riskCategories[category] + " · " + entry.score + "/100"));
      var main = make("div", "history-main");
      main.appendChild(make("p", "history-snippet", entry.snippet || ""));
      var when = "";
      try {
        when = new Date(entry.at).toLocaleString(
          lang === "si" ? "si-LK" : lang === "ta" ? "ta-LK" : "en-GB",
          { dateStyle: "medium", timeStyle: "short" });
      } catch (e) { when = entry.at || ""; }
      main.appendChild(make("p", "history-when",
        when + (entry.offline ? " · " + s.offlineBadge : "")));
      li.appendChild(main);
      list.appendChild(li);
    });
    card.appendChild(list);
  }
  var privacy = make("p", "history-privacy");
  withIcon(privacy, "lock", s.historyPrivacy);
  card.appendChild(privacy);
  page.appendChild(card);
}

function renderPage() {
  var s = t();
  var page = el("page-view");
  page.textContent = "";
  if (currentView === "history") renderHistory(s, page);
  else if (currentView === "about") renderAbout(s, page);
  else if (currentView === "contact") renderContact(s, page);
  else if (currentView === "privacy") {
    renderInfoSections("lock", s.privacyTitle, s.privacyIntro, s.privacySections, page);
  } else if (currentView === "help") renderHelp(s, page);
  else if (currentView === "terms") {
    renderInfoSections("fileText", s.termsTitle, s.termsIntro, s.termsSections, page);
  }
}

window.addEventListener("hashchange", function () {
  var view = viewFromHash();
  if (view !== currentView) {
    currentView = view;
    applyView();
    window.scrollTo(0, 0);
  }
});

el("lang-en").addEventListener("click", function () { lang = "en"; applyStrings(); });
el("lang-si").addEventListener("click", function () { lang = "si"; applyStrings(); });
el("lang-ta").addEventListener("click", function () { lang = "ta"; applyStrings(); });
el("message").addEventListener("input", updateCharCount);

function setSample(text) {
  el("message").value = text;
  el("error").hidden = true;
  updateCharCount();
  el("message").focus();
}
el("sample-en").addEventListener("click", function () { setSample(sampleMessages.englishScam); });
el("sample-singlish").addEventListener("click", function () { setSample(sampleMessages.singlishScam); });
el("sample-tamil").addEventListener("click", function () { setSample(sampleMessages.tamilScam); });
el("sample-legit").addEventListener("click", function () { setSample(sampleMessages.legitimate); });

el("analyze").addEventListener("click", function () {
  var text = el("message").value;
  if (!text.trim()) {
    var err = el("error");
    err.textContent = "";
    withIcon(err, "alertTriangle", t().emptyMessage);
    err.hidden = false;
    return;
  }
  el("error").hidden = true;
  lastText = text;
  lastResult = analyzeTextOffline(text);
  addHistoryEntry(text, lastResult);
  renderResult();
  el("checker").hidden = true;
  el("greeting").hidden = true;
  el("demo-note").hidden = true;
  window.scrollTo({ top: 0 });
});

el("try-sample").addEventListener("click", function () {
  var list = el("sample-list");
  list.hidden = !list.hidden;
  el("try-sample").setAttribute("aria-expanded", String(!list.hidden));
});

el("clear").addEventListener("click", function () {
  el("message").value = "";
  lastResult = null;
  lastText = "";
  el("result").hidden = true;
  el("checker").hidden = false;
  el("greeting").hidden = false;
  el("demo-note").hidden = false;
  el("error").hidden = true;
  updateCharCount();
  el("message").focus();
});

currentView = viewFromHash();
applyStrings();
applyView();
"""


def embed_rules() -> str:
    src = (ROOT / "frontend/src/detector/rules.generated.js").read_text(encoding="utf-8")
    return src.replace("export const GENERATED", "const GENERATED", 1)


def embed_detector() -> str:
    src = (ROOT / "frontend/src/detector/detector.js").read_text(encoding="utf-8")
    src = re.sub(r"^import .*\n", "", src, flags=re.M)
    return src.replace(
        "export function analyzeTextOffline", "function analyzeTextOffline", 1
    )


def embed_i18n() -> str:
    src = (ROOT / "frontend/src/i18n.js").read_text(encoding="utf-8")
    return (
        src.replace("export const translations", "const translations", 1)
        .replace("export const sampleMessages", "const sampleMessages", 1)
        .replace(
            "export function indicatorCategoryLabel",
            "function indicatorCategoryLabel",
            1,
        )
    )


def main() -> None:
    out = (
        Path(sys.argv[1]).expanduser()
        if len(sys.argv) > 1
        else ROOT.parent / "scam-detector-demo.html"
    )
    html = (
        SHELL
        + '<script>\n"use strict";\n'
        + "/* ===== Embedded verbatim from the app: rules.generated.js ===== */\n"
        + embed_rules().rstrip()
        + "\n\n/* ===== Embedded verbatim from the app: detector.js (on-device engine) ===== */\n"
        + embed_detector().rstrip()
        + "\n\n/* ===== Embedded verbatim from the app: i18n.js ===== */\n"
        + embed_i18n().rstrip()
        + "\n\n"
        + GLUE.rstrip()
        + "\n</script>\n</body>\n</html>\n"
    )
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
