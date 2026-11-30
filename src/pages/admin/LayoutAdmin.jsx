import { Outlet } from 'react-router';

const LayoutAdmin = () => (
  <div className="flex min-h-screen flex-col bg-krem text-14 tabular-nums">
    <main id="konten-admin" tabIndex={-1} className="flex flex-1 flex-col p-6 focus:outline-none">
      <Outlet />
    </main>
  </div>
);

export default LayoutAdmin;
