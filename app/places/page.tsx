import styles from './places.module.css';

export const metadata = {
  title: 'Places | Andrew Udell',
};

// Pin positions in the 1000 × 590 Albers projection of atlas.svg.
const places = [
  {
    name: 'New York City',
    note: 'I grew up on the Upper West Side and now live in Carroll Gardens.',
    x: 828,
    y: 214,
  },
  {
    name: 'San Francisco',
    note: 'I lived in SF on and off for eight years.',
    x: 111,
    y: 254,
  },
  {
    name: 'The Mountain School',
    note: 'In high school, I spent a semester in Vershire, Vermont. It was a formative experience for me, and I’m always down to talk about it at length.',
    x: 836,
    y: 147,
    url: 'https://www.mountainschool.org/',
  },
];

export default function Places() {
  return (
    <main>
      <h1>Places</h1>
      <ol className={styles.atlas}>
        {places.map(({ name, note, x, y, url }, i) => {
          const title = (
            <>
              <span
                aria-hidden="true"
                className={styles.pin}
                style={{ left: x / 10 + '%', top: y / 10 + 'cqw' }}
              >
                {i + 1}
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
    </main>
  );
}
