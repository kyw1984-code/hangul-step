import type { Metadata } from 'next';
import { LegalDoc } from '@/components/legal-doc';

export const metadata: Metadata = {
  title: 'Terms of Service — Hangul Step',
  description: 'The terms that govern your use of Hangul Step.',
};

export default function TermsPage() {
  return <LegalDoc filename="terms-of-service.md" title="Terms of Service" />;
}
