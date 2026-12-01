import BilahAtas from './BilahAtas';

const HalamanAdmin = ({ aksi, children, ...bilah }) => (
  <>
    <BilahAtas {...bilah}>{aksi}</BilahAtas>
    <main
      id="konten"
      tabIndex={-1}
      className="flex flex-1 flex-col gap-5 px-4 pt-6 pb-10 focus:outline-none sm:px-7"
    >
      {children}
    </main>
  </>
);

export default HalamanAdmin;
