const RATA = { kiri: 'text-left', kanan: 'text-right', tengah: 'text-center' };

const Kepala = ({ k, urut, onUrut }) => {
  const aktif = urut?.kunci === k.kunci;
  const arahAria = aktif ? (urut.arah === 'naik' ? 'ascending' : 'descending') : undefined;
  const kelas = `px-3 py-2.5 align-bottom text-12 font-bold text-teks-2 ${RATA[k.rata ?? 'kiri']}`;
  if (!k.urut || !onUrut) {
    return (
      <th scope="col" className={kelas}>
        {k.judul}
      </th>
    );
  }
  return (
    <th scope="col" className={kelas} aria-sort={arahAria}>
      <button
        type="button"
        onClick={() => onUrut(k.kunci)}
        className={`inline-flex items-center gap-1 rounded-label hover:text-teks ${aktif ? 'text-teks' : ''}`}
      >
        {k.judul}
        <span aria-hidden="true">{aktif ? (urut.arah === 'naik' ? '↑' : '↓') : ''}</span>
      </button>
    </th>
  );
};

const Baris = ({ b, kolom, onPilih, terpilih, redup, kelas = '' }) => {
  const klik = onPilih
    ? (e) => {
        if (e.target.closest('button, a')) return;
        onPilih(b);
      }
    : undefined;
  return (
    <tr
      onClick={klik}
      className={`border-t border-garis-pemisah ${onPilih ? 'cursor-pointer hover:bg-gading' : ''} ${terpilih ? 'bg-gading' : ''} ${redup ? 'text-teks-2' : ''} ${kelas}`}
    >
      {kolom.map((k) => {
        const isi = k.isi ? k.isi(b) : b[k.kunci];
        return (
          <td
            key={k.kunci}
            className={`px-3 py-3 align-middle text-14 ${RATA[k.rata ?? 'kiri']} ${k.kelas ?? ''}`}
          >
            {k.utama && onPilih ? (
              <button
                type="button"
                onClick={() => onPilih(b)}
                className="text-left font-bold text-teks hover:underline"
              >
                {isi}
              </button>
            ) : (
              isi
            )}
          </td>
        );
      })}
    </tr>
  );
};

// Tabel angka admin: kepala bisa diurutkan (aria-sort), baris bisa dibuka lewat tombol di kolom
// `utama` (atau klik baris dengan mouse). Baris "Data kurang" di kelompok sendiri di bawah.
// kolom: [{kunci, judul, rata, urut, utama, isi(baris), kelas}] · kelasBaris(baris): kelas tambahan
// per baris (mis. sorot "baru saja")
const TabelData = ({
  judul,
  kolom,
  baris,
  kunciBaris = (b) => b.id,
  urut = null,
  onUrut,
  onPilihBaris,
  terpilih = null,
  barisKurang = [],
  judulKurang = 'Data kurang · tidak diurutkan bersama',
  kosong = 'Tidak ada data.',
  catatan,
  kelasBaris,
}) => (
  <div className="relative overflow-x-auto">
    <table className="w-full min-w-[640px] border-collapse tabular-nums">
      <caption className="sr-only">{judul}</caption>
      <thead className="bg-gading">
        <tr>
          {kolom.map((k) => (
            <Kepala key={k.kunci} k={k} urut={urut} onUrut={onUrut} />
          ))}
        </tr>
      </thead>
      <tbody>
        {baris.length === 0 && barisKurang.length === 0 && (
          <tr>
            <td colSpan={kolom.length} className="px-3 py-6 text-center text-14 text-teks-2">
              {kosong}
            </td>
          </tr>
        )}
        {baris.map((b) => (
          <Baris
            key={kunciBaris(b)}
            b={b}
            kolom={kolom}
            onPilih={onPilihBaris}
            terpilih={kunciBaris(b) === terpilih}
            kelas={kelasBaris?.(b)}
          />
        ))}
      </tbody>
      {barisKurang.length > 0 && (
        <tbody>
          <tr className="border-t border-garis bg-gading">
            <th
              scope="rowgroup"
              colSpan={kolom.length}
              className="px-3 py-2 text-left text-12 font-semibold text-teks-2"
            >
              {judulKurang}
            </th>
          </tr>
          {barisKurang.map((b) => (
            <Baris
              key={kunciBaris(b)}
              b={b}
              kolom={kolom}
              onPilih={onPilihBaris}
              terpilih={kunciBaris(b) === terpilih}
              redup
            />
          ))}
        </tbody>
      )}
    </table>
    {catatan && <p className="border-t border-garis px-3 py-3 text-13 text-teks-2">{catatan}</p>}
  </div>
);

export default TabelData;
