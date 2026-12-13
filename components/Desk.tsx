'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  type CSSProperties,
} from 'react';
import { usePathname } from 'next/navigation';
import { fixtures, useGuitar, useLighting } from './useRoom';
import { RoomLife, Cabin, Kart, Strings } from './RoomLife';

const pages = [
  ['About', '/about'],
  ['Writing', '/writing'],
  ['Projects', '/projects'],
  ['Angel investments', '/investments'],
  ['Places', '/places'],
  ['Books', '/books'],
  ['Guestbook', '/guestbook'],
  ['Contact', '/contact'],
];

// Positions are percentages of the uncropped 8:5 scene.
const objects: [string, string, number, number, number, number][] = [
  ['About me', '/about', 39.1, 32, 20.6, 17.1],
  ['Blog posts', '/writing', 33.0, 53.35, 7.55, 6.25],
  ['Go-cart', '/projects#gocart', 82.35, 69.2, 17.25, 18.4],
  ['Investments', '/investments', 64.4, 52.1, 9.85, 2.7],
  ['Guestbook', '/guestbook', 64.6, 49.85, 9.8, 2.25],
  ['Contact', '/contact', 65.03, 47.63, 7.58, 2.22],
  ['Places', '/places', 59.2, 56.1, 12.7, 3.9],
  ['Books', '/books', 26.57, 18.79, 5.41, 7.65],
  ['Guitar', '/projects#guitar', 90.9, 4.4, 8.1, 41.5],
  ['Surfboard', '/projects#surfboard', 81.1, 12.07, 9.3, 63.83],
];

const exhibits = {
  disc: {
    label: 'Age of Empires II: Definitive Edition',
    src: '/books/age-of-empires.svg',
    alt: 'A burgundy and gold CD-ROM with a silver rim inside a clear jewel case.',
    width: 560,
    height: 490,
  },
  leaves: {
    label: 'Multi Color Leaves V',
    src: '/leaves.jpg',
    alt: 'A branching pattern of multicolored leaves on cream paper',
    width: 768,
    height: 914,
  },
  cabin: {
    label: 'Cabin model',
    src: '/cabin.webp',
    alt: 'A laser-cut cardboard cabin on stilts with a narrow footbridge leading to the front door.',
    width: 1752,
    height: 897,
    note: "I took a bunch of architecture in college and if I didn’t work in tech, I’d probably be an architect! This isn't a model I made...will add one soon!",
  },
  nevelson: {
    label: 'Black Chord',
    src: '/nevelson.jpg',
    alt: 'A grid of deep wooden boxes filled with carved and turned wooden forms, all painted black.',
    width: 1024,
    height: 768,
    note: 'Louise Nevelson, 1964',
    credit:
      'Whitney Museum of American Art, New York. Photograph by Ron Amstutz. © 2025 Estate of Louise Nevelson / Artists Rights Society (ARS), New York.',
  },
  kelly: {
    label: 'Blue Green Red',
    src: '/kelly.webp',
    alt: 'Two tall, rounded shapes in blue and green on a red background.',
    width: 1474,
    height: 1067,
    note: 'Ellsworth Kelly is my favorite artist.',
  },
  honey: {
    label: 'Beekeeping',
    src: '/honey.webp',
    alt: 'A faceted glass jar of honey with a gold lid on a sunny windowsill overlooking two beehives.',
    width: 1672,
    height: 941,
    note: 'I’ve been a beekeeper on and off for a decade and I absolutely love it!',
  },
  sculpture: {
    label: 'William Udell',
    src: '/william-udell.jpg',
    alt: 'A sculpture by William Udell. An amber channel bends over a pale wooden crosspiece and runs along the floor.',
    width: 800,
    height: 1200,
    note: 'I have two older brothers that I’m very close to. One is a very talented artist and here’s an epic sculpture he made.',
  },
};

export default function Desk({ covered }: { covered: boolean }) {
  const path = usePathname();
  const lighting = useLighting();
  const guitar = useGuitar();
  const dim = lighting.night >= 0.5;
  const [origin, setOrigin] = useState('');
  const [motion, setMotion] = useState(true);
  const scene = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLElement | null>(null);
  const [menu, setMenu] = useState(false);
  const gallery = useRef<HTMLDialogElement>(null);
  const [exhibit, setExhibit] = useState<keyof typeof exhibits | null>(null);
  const selected = exhibit && exhibits[exhibit];
  useEffect(() => {
    if (!exhibit || !gallery.current) return;
    gallery.current.showModal();
  }, [exhibit]);
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    function outside(e: PointerEvent) {
      if (!nav.current?.contains(e.target as Node)) setMenu(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenu(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [menu]);
  useLayoutEffect(() => {
    setMenu(false);
    if (!covered) {
      setOrigin('');
      if (target.current) {
        target.current.focus({ preventScroll: true });
        target.current = null;
      }
    } else if (gallery.current?.open) gallery.current.close();
  }, [path, covered]);
  const closeUp = covered || !!selected;
  useLayoutEffect(() => {
    const active = scene.current?.querySelector<HTMLElement>('.origin');
    if (!scene.current) return;
    if (!active) {
      scene.current.style.removeProperty('--dx');
      scene.current.style.removeProperty('--dy');
      return;
    }
    const { offsetWidth: w, offsetHeight: h } = scene.current;
    if (exhibit && gallery.current) {
      const box = active.getBoundingClientRect();
      gallery.current.style.setProperty(
        '--from-x',
        box.left + box.width / 2 - innerWidth / 2 + 'px',
      );
      gallery.current.style.setProperty(
        '--from-y',
        box.top + box.height / 2 - innerHeight / 2 + 'px',
      );
    }
    const anchorX = (active.offsetLeft + active.offsetWidth / 2) / w;
    const anchorY = (active.offsetTop + active.offsetHeight / 2) / h;
    // Translate just far enough to keep the image edges outside the camera.
    const shift = (a: number) =>
      Math.min(33, Math.max(-33, (0.5 - a) * 166)) + '%';
    scene.current.style.setProperty('--dx', shift(anchorX));
    scene.current.style.setProperty('--dy', shift(anchorY));
  }, [origin, exhibit, covered]);
  const links = pages.map(([label, url]) => (
    <Link href={url} key={url}>
      {label}
    </Link>
  ));
  return (
    <div
      role={covered ? undefined : 'main'}
      className={`room ${covered ? 'covered' : ''} ${motion ? '' : 'still'}`}
      inert={covered}
      data-phase={lighting.phase}
      style={{ '--dark': lighting.night } as CSSProperties}
    >
      <h1 className="sr-only">Andrew Udell</h1>
      <nav
        ref={nav}
        className="desk-menu"
        aria-label="Explore"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}
      >
        <button
          ref={trigger}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? 'Close' : 'Menu'}
        </button>
        {menu && (
          <div>
            {links}
            <button type="button" onClick={lighting.changeTime}>
              {dim ? 'Switch to day' : 'Switch to night'}
            </button>
            <button
              type="button"
              aria-pressed={lighting.automatic}
              disabled={lighting.automatic}
              onClick={lighting.followClock}
            >
              {lighting.automatic ? 'Using NYC time' : 'Use NYC time'}
            </button>
            <button
              type="button"
              onClick={() => guitar.setSound(!guitar.sound)}
            >
              {guitar.sound ? 'Mute guitar' : 'Unmute guitar'}
            </button>
            <button
              type="button"
              aria-pressed={!motion}
              onClick={() => setMotion(!motion)}
            >
              {motion ? 'Pause motion' : 'Resume motion'}
            </button>
          </div>
        )}
      </nav>
      <div className="desk-intro">
        <p>Andrew Udell</p>
        COO at <Link href="/about#work">Prowork</Link>. Previously at Dropbox
        and Thrive Capital.
      </div>
      <div ref={scene} className={closeUp ? 'scene approach' : 'scene'}>
        <div
          className="room-light"
          role="img"
          aria-label="A walnut desk and chair on a blue and cream rug. A pair of glasses rests beside the notepad. A sealed envelope rests on the journals beside a small jar of honey. Ziggy sleeps with her chin on the rim of a green dog bed under the windowsill. A striped wooden go-cart sits below a guitar on the wall. A paper lamp, books, art and a surfboard surround the desk."
        >
          <div className="night" />
          <div aria-hidden="true" className="shelf-wall" />
          <div className="board-tip" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="bulb akari"
            data-lit={lighting.isOn('lamp')}
          />
          <div
            aria-hidden="true"
            className="bulb poulsen"
            data-lit={lighting.isOn('pendant')}
          />
        </div>
        <RoomLife animate={motion && !closeUp} daytime={!dim} />
        <Cabin />
        {objects.map(([label, url, left, top, width, height]) => (
          <Link
            href={url}
            key={url}
            aria-label={label}
            className={`object ${origin === url ? 'origin' : ''}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              target.current = e.currentTarget;
              setOrigin(url);
            }}
            onPointerMove={
              url === '/projects#guitar' ? guitar.strum : undefined
            }
            onPointerLeave={
              url === '/projects#guitar' ? guitar.reset : undefined
            }
            style={{
              left: left + '%',
              top: top + '%',
              width: width + '%',
              height: height + '%',
            }}
          >
            {url === '/about' && (
              <b className="monitor-name" aria-hidden="true">
                Andrew Udell
              </b>
            )}
            {url === '/projects#guitar' && <Strings />}
            {url === '/projects#gocart' && <Kart />}
            {url === '/writing' && (
              <Image
                className="writing-pad"
                aria-hidden="true"
                alt=""
                src="/notepad.svg"
                fill
                unoptimized
              />
            )}
            {url === '/books' && (
              <Image
                className="bindings"
                aria-hidden="true"
                alt=""
                src="/books/shelf.webp"
                fill
                unoptimized
              />
            )}
          </Link>
        ))}
        {(Object.keys(exhibits) as (keyof typeof exhibits)[]).map((id) => (
          <button
            key={id}
            type="button"
            className={`object ${id} ${exhibit === id ? 'origin' : ''}`}
            aria-label={exhibits[id].label}
            aria-haspopup="dialog"
            onClick={() => setExhibit(id)}
          >
            {id === 'sculpture' && (
              <i className="wood-study" aria-hidden="true" />
            )}
            {id === 'disc' && (
              <Image
                src="/books/stack.svg"
                alt=""
                className="jewel-case"
                fill
                unoptimized
              />
            )}
            {['kelly', 'nevelson', 'leaves'].includes(id) && (
              <i aria-hidden="true" className="artwork" />
            )}
          </button>
        ))}
        {(Object.keys(fixtures) as (keyof typeof fixtures)[]).map((id) => (
          <button
            key={id}
            type="button"
            className={`object ${id}`}
            aria-label={fixtures[id]}
            aria-pressed={lighting.isOn(id)}
            onClick={() => lighting.toggle(id)}
          />
        ))}
      </div>
      {selected && (
        <dialog
          className={`gallery gallery-${exhibit}`}
          ref={gallery}
          aria-labelledby="exhibit-title"
          onClose={() => setExhibit(null)}
          onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const bounds = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < bounds.left ||
              e.clientX > bounds.right ||
              e.clientY < bounds.top ||
              e.clientY > bounds.bottom
            )
              e.currentTarget.close();
          }}
        >
          <div className="exhibit-image">
            <Image
              src={selected.src}
              alt={selected.alt}
              width={selected.width}
              height={selected.height}
              unoptimized
            />
          </div>
          <div className="caption">
            <div>
              <span id="exhibit-title">{selected.label}</span>
              {'note' in selected && <small>{selected.note}</small>}
              {'credit' in selected && (
                <small className="art-credit">{selected.credit}</small>
              )}
            </div>
            <button onClick={() => gallery.current?.close()}>Close</button>
          </div>
        </dialog>
      )}
      <nav className="mobile-index" aria-label="Pages">
        {links}
      </nav>
    </div>
  );
}
