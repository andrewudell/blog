import { useEffect, useRef, useState, type PointerEvent } from 'react';

// Approximate New York sunrise and sunset, allowing for seasonal day length
// and the difference between the local wall clock and solar time.
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
});
const clamp = (value: number) => Math.min(1, Math.max(0, value));
export function cityLight(date: Date) {
  const [hour, minute] = clock.format(date).split(':').map(Number);
  const hours = hour + minute / 60;
  const utc = date.getUTCHours() + date.getUTCMinutes() / 60;
  const offset = ((hours - utc + 36) % 24) - 12;
  const day =
    (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86400000;
  const angle = ((day - 80) * 2 * Math.PI) / 365;
  const equation =
    (9.87 * Math.sin(2 * angle) -
      7.53 * Math.cos(angle) -
      1.5 * Math.sin(angle)) /
    60;
  const noon = 12 + 74 / 15 + offset - equation;
  const halfDay = 6.08 + 1.43 * Math.sin(angle);
  const sunlight = halfDay - Math.abs(hours - noon);
  return {
    night: clamp(0.36 - sunlight * 0.92),
    phase:
      sunlight < -0.7
        ? 'night'
        : sunlight < 0.12
          ? 'blue'
          : sunlight < 1.4
            ? 'golden'
            : hours < noon
              ? 'morning'
              : 'day',
  };
}

export const fixtures = {
  lamp: 'Akari floor lamp',
  pendant: 'Poulsen pendant',
} as const;
type Fixture = keyof typeof fixtures;

export function useLighting() {
  const [light, setLight] = useState({ night: 0, phase: 'day' });
  const [sky, setSky] = useState<number | null>(null);
  const [manual, setManual] = useState<Partial<Record<Fixture, boolean>>>({});
  useEffect(() => {
    const sync = () => setLight(cityLight(new Date()));
    sync();
    const timer = window.setInterval(sync, 60000);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const night = sky ?? light.night;
  const daytime = night < 0.5;
  return {
    night,
    phase: sky === null ? light.phase : daytime ? 'day' : 'night',
    automatic: sky === null && Object.keys(manual).length === 0,
    isOn: (id: Fixture) => manual[id] ?? daytime,
    toggle: (id: Fixture) =>
      setManual((current) => ({
        ...current,
        [id]: !(current[id] ?? daytime),
      })),
    changeTime: () => setSky(daytime ? 1 : 0),
    followClock: () => {
      setSky(null);
      setManual({});
    },
  };
}

// A short burst in a damped delay loop models a plucked open guitar string.
function pluck(ctx: AudioContext, frequency: number) {
  const rate = ctx.sampleRate;
  const clip = ctx.createBuffer(1, Math.round(rate * 1.7), rate);
  const wave = clip.getChannelData(0);
  const length = Math.round(rate / frequency - 0.5);
  for (let i = 0; i < length; i++) wave[i] = Math.random() * 2 - 1;
  for (let i = length; i < wave.length; i++)
    wave[i] = 0.495 * (wave[i - length] + (wave[i - length - 1] || 0));
  const source = ctx.createBufferSource();
  source.buffer = clip;
  const level = ctx.createGain();
  const tone = ctx.createBiquadFilter();
  tone.frequency.value = 2800;
  source.connect(tone).connect(level).connect(ctx.destination);
  const t = ctx.currentTime;
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(0.18, t + 0.004);
  level.gain.exponentialRampToValueAtTime(0.0001, t + 1.65);
  source.start();
}

// Low E to high E, viewed from the front. Widths are in the SVG's viewBox.
export const strings = [
  { hz: 82.41, gauge: 1.62 },
  { hz: 110, gauge: 1.32 },
  { hz: 146.83, gauge: 1.04 },
  { hz: 196, gauge: 0.8 },
  { hz: 246.94, gauge: 0.6 },
  { hz: 329.63, gauge: 0.43 },
];
export function useGuitar() {
  const [sound, setSound] = useState(true);
  const audio = useRef<AudioContext | null>(null);
  const last = useRef(-1);
  const crossed = useRef(0);
  useEffect(() => {
    // Browsers require a user gesture before they allow sound.
    function unlock() {
      if (!window.AudioContext) return;
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    }
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      void audio.current?.close();
      audio.current = null;
    };
  }, []);
  function strum(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === 'touch') return;
    const neck = event.currentTarget.querySelector<SVGSVGElement>('.strings');
    if (!neck) return;
    const rect = neck.getBoundingClientRect();
    const y = (event.clientY - rect.top) / rect.height;
    const x = (event.clientX - rect.left) / rect.width;
    if (y < 0 || y > 1 || x < -0.15 || x > 1.15) {
      last.current = -1;
      return;
    }
    // The strings spread out slightly between the nut and the bridge.
    const spread = 0.6 + y * 0.24;
    const index = Math.round(
      clamp(0.5 + (x - 0.5) / spread) * (strings.length - 1),
    );
    if (index === last.current) return;
    last.current = index;
    const string = neck.querySelectorAll('line')[index];
    if (
      !event.currentTarget.closest('.still') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      string?.animate(
        [{ transform: 'translateX(-1px)' }, { transform: 'translateX(1px)' }],
        { duration: 26, iterations: 6, direction: 'alternate' },
      );
    const ctx = audio.current;
    if (
      !sound ||
      !ctx ||
      ctx.state !== 'running' ||
      performance.now() - crossed.current < 32
    )
      return;
    crossed.current = performance.now();
    pluck(ctx, strings[index].hz);
  }
  return {
    sound,
    setSound,
    strum,
    reset: () => {
      last.current = -1;
    },
  };
}
