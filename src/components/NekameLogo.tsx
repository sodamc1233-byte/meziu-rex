function resolveChristmasLogoSrc(): string {
  if (typeof window !== 'undefined') {
    const inlineMap = (window as unknown as { __INLINE_ASSETS__?: Record<string, string> }).__INLINE_ASSETS__;
    if (inlineMap?.['./logo-xmas.png']) {
      return inlineMap['./logo-xmas.png'];
    }
  }
  return './logo-xmas.png';
}

interface MeziuChompBadgeProps {
  size?: number;
  className?: string;
}

/**
 * Christmas event publisher/app emblem: Meziu Rex in Santa hat with snowy golden "N".
 * Reads Base64 inline asset when exported as a standalone offline HTML file.
 */
export function MeziuChompBadge({ size = 36, className = '' }: MeziuChompBadgeProps) {
  return (
    <img
      src={resolveChristmasLogoSrc()}
      alt="Logo Meziu Rex Giáng sinh — Nekame"
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
      className={`object-contain select-none ${className}`}
    />
  );
}

interface NekameLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showPublisherText?: boolean;
}

export function NekameLogo({ size = 'md', showPublisherText = true }: NekameLogoProps) {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 46 : 36;
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <MeziuChompBadge size={iconDim} className="shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]" />
      {showPublisherText && (
        <div className="flex flex-col leading-none">
          <span className="text-[10px] tracking-[0.18em] uppercase text-[#a8b39a] font-medium">
            Phát hành bởi
          </span>
          <span className="font-display text-sm md:text-base font-extrabold tracking-[0.12em] text-[#e7d28b]">
            NEKAME
          </span>
        </div>
      )}
    </div>
  );
}
