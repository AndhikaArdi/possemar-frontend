const PitaBatik = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`block h-[7px] shrink-0 ${className}`}
    style={{
      background:
        'repeating-linear-gradient(135deg, var(--color-sogan) 0 10px, var(--color-gading-2) 10px 16px, var(--color-emas) 16px 26px, var(--color-gading-2) 26px 32px)',
    }}
  />
);

export default PitaBatik;
