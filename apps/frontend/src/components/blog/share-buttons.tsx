'use client';

import { useState } from 'react';
import { Linkedin, Twitter, Link2, Check } from 'lucide-react';

/** Social sharing for an article (X, LinkedIn, copy link). */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent(url);
  const encT = encodeURIComponent(title);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };
  const btn = 'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-brand-400/50 hover:text-white';
  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 text-xs font-medium text-slate-500">Share</span>
      <a className={btn} href={`https://twitter.com/intent/tweet?url=${enc}&text=${encT}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><Twitter className="h-4 w-4" /></a>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><Linkedin className="h-4 w-4" /></a>
      <button className={btn} onClick={copy} aria-label="Copy link">{copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Link2 className="h-4 w-4" />}</button>
    </div>
  );
}
