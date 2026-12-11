// Peringatan kuning di kartu kemajuan (biaya 80%, macet)
const PeringatanKemajuan = ({ children }) => (
  <p
    role="alert"
    className="rounded-isian border border-kuning-garis bg-kuning px-3.5 py-2.5 text-14 text-kuning-teks"
  >
    {children}
  </p>
);

export default PeringatanKemajuan;
