import type { Metadata } from 'next';
import { LegalDoc } from '@/components/legal-doc';

export const metadata: Metadata = {
  title: "Children's Privacy Notice — Hangul Step",
  description: 'How Hangul Step handles data for teenagers and blocks under-13 users.',
};

export default function CoppaPage() {
  return <LegalDoc filename="coppa-notice.md" title="Children's Privacy Notice" />;
}
