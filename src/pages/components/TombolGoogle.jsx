import { useEffect, useRef, useState } from 'react';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { muatSkripGoogle } from '@helpers/google';

const JENIS = {
  masuk: { label: 'Masuk dengan Google', gis: 'signin_with' },
  daftar: { label: 'Daftar dengan Google', gis: 'signup_with' },
  lanjut: { label: 'Lanjutkan dengan Google', gis: 'continue_with' },
  hubungkan: { label: 'Hubungkan Google', gis: 'continue_with' },
  konfirmasi: { label: 'Masuk ulang dengan Google', gis: 'signin_with' },
};

const KELAS_TOMBOL =
  'flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-garis-isian px-5 ' +
  'bg-putih text-15 font-bold text-teks hover:bg-gading disabled:cursor-not-allowed disabled:opacity-50';

const HurufG = () => (
  <span
    aria-hidden="true"
    className="flex size-[22px] items-center justify-center rounded-full border-[1.5px] border-teks-2 text-13 font-extrabold text-teks-isi"
  >
    G
  </span>
);

// Tanpa Client ID saat pengembangan: token contoh yang dikenali data tiruan (MSW)
const AKUN_CONTOH = [
  { token: 'contoh-sari', nama: 'Sari: akun Google yang sudah terdaftar' },
  { token: 'contoh-budi', nama: 'Budi: email sudah terdaftar dengan kata sandi' },
  { token: 'contoh-baru', nama: 'Akun Google baru' },
];

// Tombol resmi Google Identity Services; callback menerima ID token (credential)
const TombolGis = ({ clientId, jenis, onToken }) => {
  const wadah = useRef(null);
  const refOnToken = useRef(onToken);
  const [status, setStatus] = useState('memuat');

  useEffect(() => {
    refOnToken.current = onToken;
  });

  useEffect(() => {
    let batal = false;
    muatSkripGoogle().then(
      (google) => {
        if (batal || !wadah.current) return;
        google.accounts.id.initialize({
          client_id: clientId,
          callback: (jawaban) => refOnToken.current(jawaban.credential),
        });
        google.accounts.id.renderButton(wadah.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: JENIS[jenis].gis,
          locale: 'id',
          width: Math.min(400, wadah.current.offsetWidth || 400),
        });
        setStatus('siap');
      },
      () => {
        if (!batal) setStatus('gagal');
      },
    );
    return () => {
      batal = true;
    };
  }, [clientId, jenis]);

  if (status === 'gagal') {
    return (
      <p role="alert" className="text-center text-13 text-teks-2">
        Tombol Google tidak bisa dimuat. Gunakan email, atau muat ulang halaman.
      </p>
    );
  }
  return (
    <div className="relative min-h-11">
      <div ref={wadah} data-testid="tombol-gis" className="flex justify-center" />
      {status === 'memuat' && (
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-pulse rounded-full bg-kerangka"
        />
      )}
    </div>
  );
};

// Masuk/daftar dengan Google. onToken(idToken) dipanggil setelah user memilih akun.
const TombolGoogle = ({ jenis = 'masuk', onToken, memproses = false }) => {
  const [memilih, setMemilih] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const { label } = JENIS[jenis];

  if (clientId) {
    return (
      <div
        aria-busy={memproses || undefined}
        className={memproses ? 'pointer-events-none opacity-50' : ''}
      >
        <TombolGis clientId={clientId} jenis={jenis} onToken={onToken} />
      </div>
    );
  }

  // Build produksi tanpa Client ID: tombol nonaktif; bagian di bawahnya hanya ada saat pengembangan
  if (!import.meta.env.DEV) {
    return (
      <div className="flex flex-col gap-1.5">
        <button type="button" disabled className={KELAS_TOMBOL}>
          <HurufG />
          {label}
        </button>
        <p className="text-center text-12 text-teks-2">Masuk dengan Google belum tersedia.</p>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setMemilih(true)}
        disabled={memproses}
        aria-busy={memproses || undefined}
        className={KELAS_TOMBOL}
      >
        <HurufG />
        {label}
      </button>
      {memilih && (
        <Modal terbuka judul="Pilih akun Google contoh" onTutup={() => setMemilih(false)}>
          <p className="text-14 text-teks-2">
            Client ID Google belum diisi, jadi token contoh dikirim ke data tiruan.
          </p>
          <ul className="flex flex-col gap-2">
            {AKUN_CONTOH.map((a) => (
              <li key={a.token}>
                <Tombol
                  varian="sekunder"
                  lebarPenuh
                  onClick={() => {
                    setMemilih(false);
                    onToken(a.token);
                  }}
                >
                  {a.nama}
                </Tombol>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  );
};

export default TombolGoogle;
