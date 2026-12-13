import Books from '@/components/Books';

export const metadata = { title: 'Books | Andrew Udell' };

export default function BooksPage() {
  return (
    <main>
      <h1>Books</h1>
      <Books />
    </main>
  );
}
