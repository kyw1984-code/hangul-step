import fs from 'node:fs';
import path from 'node:path';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  filename: string;
  title: string;
}

const LEGAL_DIR = path.join(process.cwd(), '..', 'docs', 'legal');

export function LegalDoc({ filename, title }: Props) {
  const source = fs.readFileSync(path.join(LEGAL_DIR, filename), 'utf8');

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16">
      <a
        href="/"
        className="text-sm font-semibold text-brand-600 hover:text-brand-600/80"
      >
        ← Back to Hangul Step
      </a>
      <h1 className="mt-6 text-4xl font-black text-slate-900">{title}</h1>
      <article className="prose prose-slate mt-8 max-w-none prose-headings:font-bold prose-a:text-brand-600 prose-table:text-sm">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{source}</ReactMarkdown>
      </article>
    </main>
  );
}
