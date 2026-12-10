import { useState } from 'react';

// "Beri tahu saya lewat notifikasi browser saat selesai" (fitur_admin_pembaruan_data.md 2.5).
// Hanya tampil selama izin belum diputuskan; notifikasinya dikirim useJudulPekerjaan.
const TautanNotifikasi = () => {
  const izin = typeof Notification !== 'undefined' ? Notification.permission : null;
  const [tampil, setTampil] = useState(izin === 'default');
  if (!tampil) return null;
  return (
    <button
      type="button"
      className="self-start text-13 font-bold text-sogan underline"
      onClick={async () => {
        await Notification.requestPermission();
        setTampil(false);
      }}
    >
      Beri tahu saya lewat notifikasi browser saat selesai
    </button>
  );
};

export default TautanNotifikasi;
