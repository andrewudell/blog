'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Desk from './Desk';
import './room.css';

export default function HyperCardStack({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const paper = useRef<HTMLDivElement>(null);
  const atDesk = path === '/';
  const kind = path.startsWith('/posts/') ? 'post' : path.slice(1);

  useEffect(() => {
    if (atDesk) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) router.replace('/');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [atDesk, router]);

  useLayoutEffect(() => {
    if (!paper.current) return;
    paper.current.focus({ preventScroll: true });
    const source = document.querySelector<HTMLElement>(
      '.room:not(.still) .scene .origin',
    );
    const panel = paper.current;
    if (source && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = source.getBoundingClientRect();
      const end = panel.getBoundingClientRect();
      const x = start.x + start.width / 2 - end.x - end.width / 2;
      const y =
        start.y +
        start.height / 2 -
        end.y -
        Math.min(innerHeight, end.height) / 2;
      panel.animate(
        [
          {
            transform: 'translate(' + x + 'px,' + y + 'px) scale(.14)',
            opacity: 0,
          },
          { opacity: 1, offset: 0.32 },
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
        ],
        { duration: 520, easing: 'cubic-bezier(.18,.74,.22,1)' },
      );
    }
  }, [path]);

  return (
    <>
      <Desk covered={!atDesk} />
      {atDesk ? (
        children
      ) : (
        <div
          className="reading"
          data-kind={kind}
          onClick={(e) => {
            if (e.target === e.currentTarget) router.replace('/');
          }}
        >
          <div
            className="paper relative"
            ref={paper}
            tabIndex={-1}
            key={path}
            style={{ outline: 'none' }}
          >
            <nav className="byline" aria-label="Return navigation">
              <Link href="/" replace>
                ← Back to desk
              </Link>
              {kind === 'post' ? (
                <Link href="/writing">All posts</Link>
              ) : (
                <Link href="/" replace>
                  Andrew Udell
                </Link>
              )}
            </nav>
            {children}
            {kind === 'contact' && (
              <div aria-hidden="true" className="letter-pocket">
                <i />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
