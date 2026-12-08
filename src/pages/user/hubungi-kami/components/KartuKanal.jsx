import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import IkonSosmed from '@components/IkonSosmed';
import { beritahu } from '@helpers/notifikasi';
import { pilihIsi, salinTeks } from '@helpers/salin';

const LAMA_DISALIN_MS = 2000;
const KELAS_TOMBOL =
  'inline-flex min-h-10 items-center rounded-tombol px-3 text-13 font-bold no-underline';
const KELAS_GARIS = `${KELAS_TOMBOL} border border-garis-isian text-teks hover:bg-gading`;

// Satu kanal kontak. Salin: papan klip; bila ditolak browser, teksnya dipilih untuk disalin
// manual. Nomor yang disamarkan baru tampil (dan bisa disalin) setelah "Lihat nomor".
const KartuKanal = ({ kanal }) => {
  const [terlihat, setTerlihat] = useState(!kanal.disamarkan);
  const [disalin, setDisalin] = useState(false);
  const [manual, setManual] = useState(false);
  const refNilai = useRef(null);
  const refSalin = useRef(null);
  const refFokusSalin = useRef(false);
  const idManual = useId();

  // Tombol "Lihat nomor" hilang setelah diklik; fokus pindah ke tombol Salin
  useEffect(() => {
    if (!terlihat || !refFokusSalin.current) return;
    refFokusSalin.current = false;
    refSalin.current?.focus();
  }, [terlihat]);

  useEffect(() => {
    if (!disalin) return undefined;
    const pewaktu = setTimeout(() => setDisalin(false), LAMA_DISALIN_MS);
    return () => clearTimeout(pewaktu);
  }, [disalin]);

  const salin = async () => {
    if (await salinTeks(kanal.akun)) {
      setManual(false);
      setDisalin(true);
      beritahu.berhasil('Disalin');
    } else {
      setManual(true);
      pilihIsi(refNilai.current);
    }
  };

  const teksSalin = disalin ? 'Disalin' : 'Salin';

  return (
    <li className="flex flex-wrap items-center gap-3.5 rounded-kotak border border-garis bg-putih p-4">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gelap text-emas-muda ring-2 ring-emas"
      >
        <IkonSosmed kunci={kanal.kunci} kode={kanal.kode} />
      </span>
      {/* Kartu bernomor tersamar punya dua tombol lebar: kolom nilainya selebar teks agar
          tombol tetap di samping. Kartu lain tetap 160 px. */}
      <div className={`min-w-0 ${kanal.disamarkan ? 'flex-[1_1_auto]' : 'flex-[1_1_160px]'}`}>
        <p className="text-13 text-teks-2">{kanal.nama}</p>
        <p className="text-15 font-bold break-all">
          {terlihat ? (
            <span ref={refNilai} className="select-all">
              {kanal.akun}
            </span>
          ) : (
            <>
              <span aria-hidden="true">{kanal.disamarkan}</span>
              <span className="sr-only">Nomor disembunyikan</span>
            </>
          )}
        </p>
        {manual && (
          <p id={idManual} role="status" className="mt-1 text-12 text-teks-2">
            Teks sudah dipilih. Salin dengan Ctrl+C, atau tahan lalu pilih Salin di ponsel.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {!terlihat && (
          <button
            type="button"
            onClick={() => {
              refFokusSalin.current = true;
              setTerlihat(true);
            }}
            aria-label={`Lihat nomor ${kanal.nama}`}
            className={KELAS_GARIS}
          >
            Lihat nomor
          </button>
        )}
        {terlihat && kanal.bisaSalin && (
          <button
            ref={refSalin}
            type="button"
            onClick={salin}
            aria-label={`${teksSalin} ${kanal.nama}`}
            aria-describedby={manual ? idManual : undefined}
            className={`${KELAS_GARIS} ${disalin ? 'bg-chip-aktif' : 'bg-putih'}`}
          >
            {teksSalin}
          </button>
        )}
        <Link
          to={kanal.ke}
          aria-label={kanal.labelBuka === 'Buka' ? `Buka ${kanal.nama}` : undefined}
          className={`${KELAS_TOMBOL} bg-sogan text-putih hover:bg-sogan-tua`}
        >
          {kanal.labelBuka}
        </Link>
      </div>
    </li>
  );
};

export default KartuKanal;
