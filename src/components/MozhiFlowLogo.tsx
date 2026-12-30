interface MozhiFlowLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function MozhiFlowLogo({ onClick, size = 'md' }: MozhiFlowLogoProps) {
  const iconBox = size === 'sm' ? 'h-9 w-9 rounded-xl text-base' : 'h-10 w-10 rounded-2xl text-lg';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violetBrand rounded-xl"
      aria-label="MozhiFlow Home"
    >
      <div
        className={`relative grid place-items-center font-display font-extrabold text-white bg-gradient-to-br from-indigoDeep via-violetBrand to-mintAccent shadow-glow transition-transform duration-200 group-hover:scale-105 ${iconBox}`}
      >
        <span>M</span>
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-white" />
      </div>
      <div className="leading-tight">
        <span className={`font-display font-extrabold tracking-tight text-indigoDeep ${textSize}`}>
          Mozhi<span className="text-violetBrand">Flow</span>
        </span>
      </div>
    </button>
  );
}
