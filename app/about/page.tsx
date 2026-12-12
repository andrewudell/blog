import HyperCardField from '@/components/HyperCardField';

export const metadata = {
  title: 'About | Andrew Udell',
  description: 'About Andrew Udell',
};

export default function AboutPage() {
  return (
    <main>
      <h1 className="text-3xl font-bold mb-6">About Me</h1>
      <HyperCardField className="mb-6">
        <h2 className="text-xl font-bold mb-3">Andrew Udell</h2>
        <p id="work" className="mb-3 leading-relaxed">
          I’m the COO at Prowork. Before that, I worked in product and growth at
          Dropbox and invested in startups at Thrive Capital. I studied
          computational social science at Williams.
        </p>
        <p className="leading-relaxed">
          This blog is primarily motivated by having fun playing with LLMs, but
          I do want to start writing more about everything I&apos;ve learned
          running a startup!
        </p>
      </HyperCardField>
    </main>
  );
}
