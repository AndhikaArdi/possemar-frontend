import { Outlet } from 'react-router';

const lewatiKeKonten = (e) => {
  e.preventDefault();
  document.getElementById('konten')?.focus();
};

const LayoutUser = () => (
  <div className="latar-titik flex min-h-screen flex-col text-15">
    <a
      href="#konten"
      onClick={lewatiKeKonten}
      className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-tombol focus:bg-putih focus:px-4 focus:py-2 focus:font-bold focus:shadow-menu"
    >
      Lewati ke konten
    </a>
    <main id="konten" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
      <Outlet />
    </main>
  </div>
);

export default LayoutUser;
