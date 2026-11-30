import { useLayoutEffect } from 'react';
import { Outlet } from 'react-router';

const LayoutAdmin = () => {
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.sisi = 'admin';
    return () => {
      delete html.dataset.sisi;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-krem text-14 tabular-nums">
      <main id="konten-admin" tabIndex={-1} className="flex flex-1 flex-col p-6 focus:outline-none">
        <Outlet />
      </main>
    </div>
  );
};

export default LayoutAdmin;
