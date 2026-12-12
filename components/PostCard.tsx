import Link from 'next/link';
import { PostMetadata } from '@/types/post';
import { format, parseISO } from 'date-fns';

export default function PostCard({ post }: { post: PostMetadata }) {
  const formattedDate = format(parseISO(post.date), 'MMMM d, yyyy');

  return (
    <Link href={`/posts/${post.slug}`} className="group block">
      <article>
        <h2 className="text-xl font-bold mb-2 text-black">
          {post.title}
        </h2>
        <time className="text-xs text-gray-700 block mb-3 font-semibold">
          {formattedDate}
        </time>
        {post.excerpt && (
          <p className="text-black leading-snug text-sm">
            {post.excerpt}
          </p>
        )}
      </article>
    </Link>
  );
}
