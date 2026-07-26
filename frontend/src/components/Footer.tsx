'use client';

import Image from 'next/image';
import { Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.08] bg-white/[0.02] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-8 text-center sm:flex-row sm:justify-between sm:gap-4 sm:px-6 sm:text-left">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-white/15 ring-offset-2 ring-offset-slate-950">
            <Image
              src="/re.jpg"
              alt="Raihan Rimon"
              fill
              // Zoomed well past the 56px box, so fetch a sharper source than that.
              sizes="256px"
              className="object-cover"
              // The source is a wide landscape shot; frame the face.
              style={{ transform: 'scale(3.4)', transformOrigin: '58% 44%' }}
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-white/90">Raihan Rimon</p>
            <a
              href="mailto:raihanrimon853@gmail.com"
              className="mt-1 inline-flex items-center gap-1.5 text-xs text-white/50 transition-colors hover:text-blue-300"
            >
              <Mail size={12} />
              raihanrimon853@gmail.com
            </a>
          </div>
        </div>

        <p className="text-xs text-white/35">
          Built with Next.js · Live bdjobs sync
        </p>
      </div>
    </footer>
  );
}
