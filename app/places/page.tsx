import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import styles from './places.module.css';

export const metadata = {
  title: 'Places | Andrew Udell',
};

// Include the local map in the static HTML so pins and geography arrive together.
const atlas = readFileSync(join(process.cwd(), 'public', 'atlas.svg'), 'utf8');

// Pin positions in the 1000 × 590 Albers projection of atlas.svg.
const places = [
  {
    name: 'New York City',
    note: 'I grew up on the Upper West Side and now live in Carroll Gardens.',
    x: 828,
    y: 214,
    side: 'south',
  },
  {
    name: 'San Francisco',
    note: 'I lived in SF on and off for eight years. Loved it there, but happy to be back in NYC for now.',
    x: 111,
    y: 254,
  },
  {
    name: 'The Mountain School',
    note: 'In high school, I spent a semester at the Mountain School in Vershire, Vermont. It was a formative experience for me, academically and socially!',
    x: 836,
    y: 147,
    side: 'north',
    url: 'https://www.mountainschool.org/',
  },
  {
    name: 'Williams College',
    note: 'I went to college in Williamstown, Massachusetts, where I studied computational social science.',
    x: 830.3,
    y: 173.3,
    side: 'west',
    url: 'https://www.williams.edu/',
  },
];

export default function Places() {
  return (
    <main>
      <h1>Places</h1>
      <div className={styles.atlas}>
        <div
          className={styles.map}
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: atlas }}
        />
        <ol>
          {places.map(({ name, note, x, y, side, url }, i) => {
            const title = (
              <>
                <span
                  aria-hidden="true"
                  className={styles.marker}
                  data-side={side}
                  style={{ left: x / 10 + '%', top: y / 10 + 'cqw' }}
                >
                  <span className={styles.pin}>{i + 1}</span>
                </span>
                <span className={styles.index} aria-hidden="true">
                  {i + 1}
                </span>
                {name}
              </>
            );
            return (
              <li key={name}>
                <h2>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      {title}
                    </a>
                  ) : (
                    title
                  )}
                </h2>
                <p>{note}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
