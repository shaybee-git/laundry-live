import Image from 'next/image';
import { BrandSwatches, ThemeSwatches } from './swatches';
import { ThemeSwitcher } from './theme-switcher';
import { TokenSection } from './token-section';
import { StatusPills, TypeScale } from './type-and-status';

/**
 * Phase 1 check page: every design token in the active theme, so light and
 * dark can be compared. Replaced by the marketing site in Phase 5.
 */
export function TokenPreview() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-gutter py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Image src="/brand/dhulai-logo.svg" alt="Dhulai" width={166} height={48} priority />
        <div className="w-72">
          <ThemeSwitcher />
        </div>
      </header>
      <h1 className="font-display text-title text-ink">Design tokens</h1>
      <TokenSection title="Brand">
        <BrandSwatches />
      </TokenSection>
      <TokenSection title="Theme colours (light / dark)">
        <ThemeSwatches />
      </TokenSection>
      <TokenSection title="Status">
        <StatusPills />
      </TokenSection>
      <TokenSection title="Type">
        <TypeScale />
      </TokenSection>
      <TokenSection title="Radius">
        <div className="grid grid-cols-4 gap-3 text-caption font-normal text-muted">
          <div className="h-14 rounded-chip border border-rim bg-tint-1" />
          <div className="h-14 rounded-input border border-rim bg-tint-1" />
          <div className="h-14 rounded-card border border-rim bg-tint-1" />
          <div className="h-14 rounded-sheet border border-rim bg-tint-1" />
          <span>chip 10</span>
          <span>input 16</span>
          <span>card 24</span>
          <span>sheet 32</span>
        </div>
      </TokenSection>
    </main>
  );
}
