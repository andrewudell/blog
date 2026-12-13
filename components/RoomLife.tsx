import { useEffect, useState } from 'react';
import Image from 'next/image';
import { strings } from './useRoom';

export function Kart() {
  return (
    <div className="kart" aria-hidden="true">
      {/* The deck and tire shadows follow the same projection and motion as the cart. */}
      <svg
        className="kart-shadow"
        viewBox="0 0 960 640"
        fill="#100705"
        colorInterpolationFilters="sRGB"
      >
        <defs>
          <filter id="kart-spill" x="-35%" y="-60%" width="170%" height="220%">
            <feGaussianBlur stdDeviation="53 32" />
          </filter>
          <filter
            id="kart-contact"
            x="-25%"
            y="-40%"
            width="150%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="13 7" />
          </filter>
        </defs>
        <g filter="url(#kart-spill)">
          <path
            d="M44 564L482 370 922 379 991 405 630 633 93 576Z"
            opacity=".5"
          />
          <ellipse cx="648" cy="430" rx="322" ry="80" opacity=".28" />
        </g>
        <g filter="url(#kart-contact)">
          <path d="M52 553L477 368 918 388 565 604Z" opacity=".41" />
          <ellipse cx="58" cy="555" rx="43" ry="11" opacity=".88" />
          <ellipse cx="601" cy="617" rx="48" ry="12" opacity=".86" />
          <ellipse cx="911" cy="396" rx="37" ry="10" opacity=".83" />
        </g>
      </svg>
      <Image src="/kart.webp" width={960} height={640} alt="" unoptimized />
    </div>
  );
}

export function Cabin() {
  return (
    <div className="miniature" aria-hidden="true">
      <Image src="/cabin.webp" alt="" width={1752} height={897} unoptimized />
      <svg viewBox="0 0 1752 897" fill="#ffb75e">
        <path d="M95 186L235 203V476L95 437ZM316 209L441 197V483L316 505ZM524 241L631 231V416L524 451Z" />
        <path
          d="M105 243L224 260M160 195V457M373 205V496M316 273L441 263M316 439L441 425"
          stroke="#7b3e0e"
          strokeWidth="18"
        />
      </svg>
    </div>
  );
}

// Tuning posts measured relative to the left edge of the neck at the nut.
// The same scale on both axes keeps the wire gauge through each bend.
const posts = [
  [8.6, -69],
  [24.6, -112],
  [32.4, -155],
  [45.6, -197],
  [58.7, -241],
  [70.7, -277],
];

export function Strings() {
  return (
    <svg
      className="strings"
      viewBox="0 0 100 1084"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {strings.map(({ hz, gauge }, i) => {
        const position = i / (strings.length - 1) - 0.5;
        const nut = 50 + position * 60;
        const [x, y] = posts[i];
        return (
          <g key={hz} strokeWidth={gauge * 4}>
            <path d={`M${nut} 0 L${x + 7} ${y} a7 7 0 0 0 -10 -6`} />
            <line x1={nut} y1="0" x2={50 + position * 84} y2="1084" />
          </g>
        );
      })}
    </svg>
  );
}

function Bee() {
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    let timer: number;
    function visit() {
      const visitMs = 7600 + Math.random() * 1800;
      setDuration(visitMs);
      timer = window.setTimeout(() => {
        setDuration(0);
        timer = window.setTimeout(visit, 30000 + Math.random() * 36000);
      }, visitMs + 100);
    }
    timer = window.setTimeout(visit, 5500 + Math.random() * 4500);
    return () => window.clearTimeout(timer);
  }, []);
  if (!duration) return null;
  return (
    <svg
      className="bee"
      viewBox="0 0 320 600"
      style={{ animationDuration: duration + 'ms' }}
    >
      <defs>
        <linearGradient id="amber" x2="0" y2="1">
          <stop stopColor="#ffe2a0" />
          <stop offset=".48" stopColor="#c88932" />
          <stop offset="1" stopColor="#54301c" />
        </linearGradient>
        <radialGradient id="down" cx=".35" cy=".25" r=".76">
          <stop stopColor="#dfb56e" />
          <stop offset=".62" stopColor="#75502b" />
          <stop offset="1" stopColor="#271c16" />
        </radialGradient>
        <path id="bee-wing" d="M1 -1 C-2 -10 -12 -12 -11 -7 Q-10 -3 1 -1Z" />
      </defs>
      <g className="flight">
        <g className="insect">
          <g transform="scale(.55)">
            <path
              d="M-2 1L-5 5L-9 6 M0 1L-1 5L-4 7 M3 1L4 6L7 6 M7 -2L9 -5L12 -6 M7 -2L10 -3L12 -2"
              fill="none"
              stroke="#382515"
              strokeWidth=".85"
            />
            <path
              d="M-12 1Q-9 -4 -3 -3Q2 0 -3 3Q-9 4 -12 1"
              fill="url(#amber)"
            />
            <path
              d="M-9 0Q-8 1 -9 2M-7 -2Q-5 0 -7 3M-4 -3Q-2 0 -4 3"
              fill="none"
              stroke="#452819"
              strokeWidth="1.6"
            />
            <ellipse cx="1" cy="-.6" rx="4.4" ry="4.2" fill="url(#down)" />
            <ellipse cx="6.7" cy="-.4" rx="3" ry="3.1" fill="#251b14" />
            <ellipse cx="7.3" cy="-1.4" rx=".65" ry=".9" fill="#c8ad8d" />
            <g
              className="wings"
              fill="#fffae9"
              stroke="#796851"
              strokeWidth=".5"
            >
              <use href="#bee-wing" opacity=".55" transform="rotate(36)" />
              <use href="#bee-wing" opacity=".7" />
              <path d="M1 -1L-10 -8M-6 -5L-9 -5" fill="none" opacity=".55" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

function Branches() {
  return (
    <svg className="branches" viewBox="0 0 120 252">
      <defs>
        <linearGradient id="leaf" x2=".8" y2=".8">
          <stop stopColor="#70831f" />
          <stop offset="1" stopColor="#dbdc52" />
        </linearGradient>
        <path
          id="twig-leaf"
          fill="url(#leaf)"
          d="M0 0Q-4 -11 9 -16Q13 -5 0 0"
        />
        <g id="twig">
          <path
            d="M0 0Q28 5 74 30"
            fill="none"
            stroke="#6e661c"
            strokeWidth="1.4"
          />
          {[18, 32, 48, 68].map((x, i) => (
            <g key={x} transform={`translate(${x} ${[5, 10, 17, 27][i]})`}>
              <use
                href="#twig-leaf"
                transform={`rotate(${i * 12}) scale(.86)`}
              />
              <use
                href="#twig-leaf"
                transform={`rotate(${130 + i * 14}) scale(.82)`}
              />
            </g>
          ))}
        </g>
      </defs>
      <g transform="translate(-10 30)">
        <use className="sway" href="#twig" />
      </g>
      <g transform="translate(22 50) rotate(-6)">
        <use className="sway delay" href="#twig" />
      </g>
      <g transform="translate(-8 141) rotate(17) scale(.72)">
        <use className="sway" href="#twig" />
      </g>
      <g transform="translate(-9 201) scale(.8)">
        <use className="sway delay" href="#twig" />
      </g>
    </svg>
  );
}

export function RoomLife({
  animate,
  daytime,
}: {
  animate: boolean;
  daytime: boolean;
}) {
  return (
    <div aria-hidden="true" className="life">
      <Branches />
      <div className="shelf-glow" />
      <div className="monitor-power" />
      <div className="sun">
        <i className="dapple wall" />
        <i className="dapple wood" />
      </div>
      <div className="keyboard" />
      <div className="journals" />
      <Image
        className="glasses"
        src="/glasses.webp"
        alt=""
        width={480}
        height={180}
        unoptimized
      />
      <div className="saver">
        <i />
      </div>
      <div className="hardware" />
      <div className="glint lacquer" />
      <div className="glint grain" />
      <div className="coffee">
        <div className="glint glaze" />
        <svg className="steam" viewBox="0 0 54 80">
          {[0, 1, 2].map((n) => (
            <path
              key={n}
              d={
                [
                  'M24 78Q39 64 24 48T29 17',
                  'M31 76Q15 65 30 53T23 18',
                  'M21 76C15 51 46 53 28 30',
                ][n]
              }
            />
          ))}
        </svg>
      </div>
      {animate && daytime && <Bee />}
    </div>
  );
}
