import type { Metadata } from 'next';
import { LegalDoc } from '@/components/legal-doc';

export const metadata: Metadata = {
  title: 'Privacy Policy — Hangul Step',
  description: 'How Hangul Step collects, uses, and protects your data.',
};

export default function PrivacyPage() {
  return <LegalDoc filename="privacy-policy.md" title="Privacy Policy" />;
}
