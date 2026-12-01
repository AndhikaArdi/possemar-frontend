import { useId } from 'react';

const PolaKawung = ({ opasitas = 0.16, titikTengah = true, ukuran = 44 }) => {
  const id = `kawung-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const t = ukuran / 2;
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      className="pointer-events-none absolute inset-0"
      style={{ opacity: opasitas }}
    >
      <defs>
        <pattern id={id} width={ukuran} height={ukuran} patternUnits="userSpaceOnUse">
          <g className="fill-none stroke-emas-muda" strokeWidth="1.4">
            <ellipse cx={t} cy={t - 12} rx="5" ry="9" />
            <ellipse cx={t} cy={t + 12} rx="5" ry="9" />
            <ellipse cx={t - 12} cy={t} rx="9" ry="5" />
            <ellipse cx={t + 12} cy={t} rx="9" ry="5" />
          </g>
          {titikTengah && <circle cx={t} cy={t} r="1.6" className="fill-emas-muda" />}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};

export default PolaKawung;
