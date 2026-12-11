import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import * as apiLaporan from '@apis/admin/laporan';
import klien from '@apis/client';
import { labelTopik } from '@data/laporan';
import { tanggalPanjang } from '@helpers/format';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.12: kriteria "selesai bila" (Kirim nonaktif bila < 10 karakter atau ada [...]; dua
// klik cepat hanya membuat satu balasan) dan logika penting: template + Hal, laporan terhapus,
// saringan dan Riwayat balasan. Tampilan dicek lewat tangkapan layar.

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/moderasi?tab=laporan-saran';

beforeAll(() => muatHalamanAdmin(), 60_000);

const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
// Masuk dulu (API admin butuh token), lalu ambil satu tiket yang belum dibalas
const tiketBelum = async () => {
  await masukAdminUji('admin');
  return (await apiLaporan.laporanSaran({ dibalas: 'belum' })).data[0];
};

const bukaTiket = async (id) => {
  const router = tampilkanRute(RUTE, `${ALAMAT}&buka=${id}`);
  await screen.findByRole('heading', { name: 'Tulis balasan' }, LAZY);
  return router;
};
const tombolKirim = () => screen.getByRole('button', { name: 'Kirim balasan' });
const isian = () => screen.getByRole('textbox', { name: /^Isi balasan untuk/ });

describe('Moderasi: Laporan & Saran', () => {
  it('Kirim nonaktif bila isi < 10 karakter atau ada [ … ]; template mengisi judul dan {nama}/{tanggal}/{hal}', async () => {
    const user = userEvent.setup();
    const t = await tiketBelum();
    const detail = (await apiLaporan.detailLaporanSaran(t.id)).data;
    await bukaTiket(t.id);
    const hal = (labelTopik(detail.topik) ?? detail.topik).toLowerCase();

    expect(screen.getByRole('textbox', { name: 'Hal' })).toHaveValue(hal);
    expect(screen.getByRole('textbox', { name: 'Judul' })).toHaveValue(
      `Tanggapan atas laporan Anda: ${hal}`,
    );
    expect(tombolKirim()).toBeDisabled();
    await user.type(isian(), 'Terima ka');
    expect(tombolKirim()).toBeDisabled();
    await user.type(isian(), 's');
    expect(tombolKirim()).toBeEnabled();

    await user.clear(screen.getByRole('textbox', { name: 'Hal' }));
    await user.type(screen.getByRole('textbox', { name: 'Hal' }), 'peta di ponsel');
    expect(screen.getByRole('textbox', { name: 'Judul' })).toHaveValue(
      'Tanggapan atas laporan Anda: peta di ponsel',
    );

    await user.click(screen.getByRole('button', { name: 'Laporan ditindaklanjuti' }));
    expect(screen.getByRole('textbox', { name: 'Judul' })).toHaveValue(
      'Laporan Anda sudah kami tindak lanjuti',
    );
    expect(isian().value).toContain(`Halo ${detail.pelapor.nama_tampilan},`);
    expect(isian().value).toContain(
      `pada ${tanggalPanjang(detail.dibuat_pada)} mengenai peta di ponsel`,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Lengkapi dulu bagian dalam tanda');
    expect(tombolKirim()).toBeDisabled();

    const tanpaKurung = isian().value.replace(/\[[^\]]*\]/, 'Peta sudah kami perbaiki.');
    fireEvent.change(isian(), { target: { value: tanpaKurung } });
    expect(screen.queryByText(/Lengkapi dulu bagian dalam tanda/)).toBeNull();
    expect(tombolKirim()).toBeEnabled();
  });

  it('dua klik cepat "Kirim balasan" = satu balasan; tiket dan daftar diperbarui', async () => {
    const t = await tiketBelum();
    const db = klien.defaults.adapter.db();
    const sebelum = db.balasan.length;
    await bukaTiket(t.id);
    fireEvent.change(isian(), { target: { value: 'Terima kasih, laporan Anda sudah kami cek.' } });
    fireEvent.click(tombolKirim());
    fireEvent.click(tombolKirim());

    expect(await screen.findByRole('status', {}, LAZY)).toHaveTextContent('Balasan terkirim.');
    expect(db.balasan.length).toBe(sebelum + 1);
    expect(
      await screen.findByRole('article', { name: /^Balasan admin: Tanggapan atas laporan Anda:/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Balasan terkirim · 1')).toBeInTheDocument();
    const daftar = screen.getByRole('region', { name: 'Daftar Laporan & Saran' });
    await waitFor(() =>
      expect(
        within(daftar)
          .getAllByRole('button', { pressed: true })
          .find((b) => b.closest('li')),
      ).toHaveTextContent('Sudah dibalas'),
    );
    expect(isian()).toHaveValue('');
  });

  it('laporan sudah terhapus saat dikirim → "Laporan ini sudah tidak ada." dan form terkunci', async () => {
    const t = await tiketBelum();
    const db = klien.defaults.adapter.db();
    await bukaTiket(t.id);
    db.laporanSaran.splice(
      db.laporanSaran.findIndex((l) => l.id === t.id),
      1,
    );
    fireEvent.change(isian(), { target: { value: 'Balasan untuk laporan yang terhapus.' } });
    fireEvent.click(tombolKirim());
    expect(await screen.findByRole('alert', {}, LAZY)).toHaveTextContent(
      'Laporan ini sudah tidak ada.',
    );
    expect(tombolKirim()).toBeDisabled();
    expect(isian()).toBeDisabled();
  });

  it('saringan Belum dibalas dan topik di URL dipakai A-51; Riwayat balasan: saring admin dan buka baris', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const router = tampilkanRute(RUTE, ALAMAT);
    const daftar = await screen.findByRole('region', { name: 'Daftar Laporan & Saran' }, LAZY);
    await user.click(within(daftar).getByRole('button', { name: /^Belum dibalas/ }));
    await waitFor(() => expect(cari(router).dibalas).toBe('belum'));
    await user.selectOptions(
      within(daftar).getByRole('combobox', { name: 'Topik' }),
      'Saran fitur',
    );
    await waitFor(() =>
      expect(cari(router)).toEqual({
        tab: 'laporan-saran',
        dibalas: 'belum',
        topik: 'saran_fitur',
      }),
    );
    const harap = (await apiLaporan.laporanSaran({ dibalas: 'belum', topik: 'saran_fitur' })).data;
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'Daftar Laporan & Saran' }))
          .queryAllByRole('button')
          .filter((b) => b.closest('li')),
      ).toHaveLength(harap.length),
    );

    // Balasan dari admin kedua, agar saringan admin benar-benar menyaring
    const db = klien.defaults.adapter.db();
    const lain = db.admin.find((x) => x.id !== db.balasan[0].admin_id && x.peran !== 'pemantau');
    db.balasan.push({ ...db.balasan[0], id: 99_001, admin_id: lain.id, kunci_idempoten: null });
    await user.click(screen.getByRole('tab', { name: 'Riwayat balasan' }));
    await waitFor(() => expect(cari(router).bagian).toBe('riwayat'));
    const semua = (await apiLaporan.balasanLaporan({})).data;
    const satu = semua.find((b) => b.admin.id === lain.id);
    const saring = await screen.findByRole('group', { name: 'Saring admin' }, LAZY);
    await user.click(await within(saring).findByRole('button', { name: satu.admin.nama }));
    await waitFor(() => expect(cari(router).admin).toBe(String(satu.admin.id)));
    const riwayat = screen.getByRole('region', { name: 'Riwayat balasan' });
    await waitFor(() => {
      const baris = within(riwayat).getAllByRole('button', { expanded: false });
      expect(baris).toHaveLength(semua.filter((b) => b.admin.id === satu.admin.id).length);
    });
    await user.click(within(riwayat).getAllByRole('button', { expanded: false })[0]);
    expect(await within(riwayat).findByText(/pesan asal dari/, {}, LAZY)).toBeInTheDocument();
  });
});
