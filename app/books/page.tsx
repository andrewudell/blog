import Books from '@/components/Books';

export const metadata = { title: 'Books | Andrew Udell' };

export default function BooksPage() {
  return (
    <main>
      <h1>Books</h1>
      <p className="mb-6 leading-relaxed">
        Books that are meaningful to me...I need to come back and actually add
        here but a few to start, from childhood to a cookbook from a recent
        French cooking school I attended.
      </p>
      <Books />
    </main>
  );
}
