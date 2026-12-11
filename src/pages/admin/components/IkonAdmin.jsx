const PATH = {
  ringkasan: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 8h6V4h-6z',
  peta: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  aspek: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  kantor: 'M3 10l9-6 9 6v10H3zM9 20v-6h6v6',
  ulasan: 'M4 5h16v11H8l-4 4z',
  data: 'M4 4v6h6M20 20v-6h-6M5.5 15a7.5 7.5 0 0 0 13.4 1.5M18.5 9A7.5 7.5 0 0 0 5.1 7.5',
  target:
    'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  moderasi: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  akun: 'M16 20v-1a4 4 0 0 0-8 0v1M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  log: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  keluar: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10',
  atas: 'M7 15l5-5 5 5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  unduh: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  filter: 'M4 6h16M7 12h10M10 18h4',
};

const IkonAdmin = ({ nama, ukuran = 18, tebal = 1.8, className = '' }) => (
  <svg
    aria-hidden="true"
    width={ukuran}
    height={ukuran}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={tebal}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`shrink-0 ${className}`}
  >
    <path d={PATH[nama]} />
  </svg>
);

export default IkonAdmin;
