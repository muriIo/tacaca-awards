const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const StarPath = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z';

export const ArrowRight = ({ size = 16 }: { size?: number }) => (
  <svg className="ic-arrow" width={size} height={size} viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const ArrowLeft = ({ size = 16 }: { size?: number }) => (
  <svg className="ic-arrow-left" width={size} height={size} viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} aria-hidden="true">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const Check = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} strokeWidth={3} aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const Cross = ({ size = 15 }: { size?: number }) => (
  <svg className="ic-x" width={size} height={size} viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const Retry = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} strokeWidth={1.9} aria-hidden="true">
    <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
  </svg>
);

export const Star = ({ size = 11, outline = false }: { size?: number; outline?: boolean }) =>
  outline ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" aria-hidden="true">
      <path d={StarPath} />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={StarPath} />
    </svg>
  );

export const Ornament = ({ wide = false }: { wide?: boolean }) => (
  <div className={wide ? 'ornament ornament--wide' : 'ornament'} aria-hidden="true">
    <span />
    <i />
    <span />
  </div>
);
