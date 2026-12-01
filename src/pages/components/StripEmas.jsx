const StripEmas = ({ tinggi = 6 }) => (
  <div
    aria-hidden="true"
    className="shrink-0"
    style={{
      height: `${tinggi}px`,
      background:
        'repeating-linear-gradient(90deg, var(--color-emas) 0 18px, transparent 18px 26px)',
    }}
  />
);

export default StripEmas;
