import Image from 'next/image';
import styles from './Books.module.css';

const books = [
  {
    id: 'atelier',
    title: 'The Cook’s Atelier',
    author: 'Marjorie Taylor & Kendall Smith Franchini',
    width: 920,
    height: 1115,
  },
  {
    id: 'color',
    title: 'Interaction of Color',
    author: 'Josef Albers',
    width: 620,
    height: 951,
  },
  {
    id: 'carle',
    title: 'The Very Hungry Caterpillar',
    author: 'Eric Carle',
    width: 450,
    height: 320,
  },
  {
    id: 'macaulay',
    title: 'The Way Things Work',
    author: 'David Macaulay',
    width: 350,
    height: 475,
  },
];

export default function Books() {
  return (
    <ul className={styles.books}>
      {books.map(({ id, title, author, width, height }) => (
        <li key={id}>
          <div className={styles.cover}>
            <Image
              src={'/books/' + id + '.jpg'}
              alt={title}
              width={width}
              height={height}
              unoptimized
            />
          </div>
          <span>{author}</span>
        </li>
      ))}
    </ul>
  );
}
