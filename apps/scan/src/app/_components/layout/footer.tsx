import Link from 'next/link';
import Image from 'next/image';
import { Logo } from '@/components/logo';

export function Footer() {
  return (
    <footer className="w-full border-t mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            {/* Left side - Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2 group">
                <Logo className="size-5" />
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors font-mono">
                  Avax402
                </span>
              </Link>
            </div>

            {/* Right side - Links */}
            <div className="flex items-center gap-4 md:gap-6 text-sm text-muted-foreground">
              <a
                href="https://github.com/TeneoProtocolAI/x402scan"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
                aria-label="GitHub"
              >
                <Image
                  src="/github.png"
                  alt="GitHub"
                  width={16}
                  height={16}
                  className="size-4 dark:invert"
                />
              </a>

              <Link
                href="/privacy"
                className="hover:text-foreground transition-colors"
              >
                Privacy
              </Link>

              <Link
                href="/tos"
                className="hover:text-foreground transition-colors"
              >
                Terms
              </Link>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Forked from{' '}
            <a
              href="https://github.com/Merit-Systems/x402scan"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              Merit Systems x402scan
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
