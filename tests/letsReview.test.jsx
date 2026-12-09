import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import klien from '@apis/client';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

const db = () => klien.defaults.adapter.db();
const kantorTembalang = () =>
  db().kantor.filter((k) => k.kecamatan_id === 15 && !k.disembunyikan_pada);
const kartu = async () => {
  await waitFor(() => expect(screen.getAllByRole('article').length).toBeGreaterThan(0));
  return screen.getAllByRole('article');
};
const idDariTautan = (a) => Number(a.getAttribute('href').match(/\/kantor-pos\/(\d+)/)[1]);

describe("Let's Review (tamu)", () => {
  it('hanya tab Acak; kartu membuka dialog Masuk yang kembali ke form ulasan', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/lets-review?tab=dekat');

    expect(await screen.findByRole('heading', { name: "Let's Review", level: 1 })).toBeVisible();
    const tablist = screen.getByRole('tablist', { name: 'Sumber saran' });
    expect(within(tablist).getAllByRole('tab')).toHaveLength(1);
    expect(within(tablist).getByRole('tab', { name: 'Acak' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.queryByRole('tab', { name: 'Dekat lokasi tersimpan' })).not.toBeInTheDocument();
    expect(
      screen.getByText(/Tab "Dekat lokasi tersimpan" muncul setelah kamu masuk/),
    ).toBeVisible();

    const semua = await kartu();
    expect(semua).toHaveLength(8);
    expect(within(semua[0]).queryByRole('link')).not.toBeInTheDocument();
    const nama = within(semua[0]).getByRole('heading', { level: 2 }).textContent;
    const kantor = db().kantor.find((k) => k.nama === nama);
    const tombol = within(semua[0]).getByRole('button', { name: `Tulis ulasan untuk ${nama}` });
    expect(within(semua[0]).getByText('acak')).toBeInTheDocument();

    await user.click(tombol);
    const dialog = await screen.findByRole('dialog', { name: 'Masuk untuk menulis ulasan' });
    expect(dialog).toHaveTextContent(
      `Setelah masuk, kamu langsung dibawa ke bagian ulasan ${nama}.`,
    );
    expect(within(dialog).getByRole('link', { name: 'Masuk / Daftar' })).toHaveAttribute(
      'href',
      `/masuk?kembali=%2Fkantor-pos%2F${kantor.id}%3Ftulis%3D1`,
    );
    expect(
      within(dialog).getByRole('link', { name: 'Lihat kantor pos tanpa masuk' }),
    ).toHaveAttribute('href', `/kantor-pos/${kantor.id}`);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tombol).toHaveFocus();

    await user.click(tombol);
    const lagi = await screen.findByRole('dialog', { name: 'Masuk untuk menulis ulasan' });
    const tutup = within(lagi).getAllByRole('button', { name: 'Tutup' });
    await user.click(tutup[tutup.length - 1]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe("Let's Review (login)", () => {
  it('Acak: kartu menuju form ulasan, tanpa kantor pos yang sudah diulas; Acak lagi', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/lets-review');

    expect(await screen.findByRole('tab', { name: 'Dekat lokasi tersimpan' })).toBeVisible();
    expect(
      screen.getByText('Acak dari semua kantor pos Kota Semarang yang belum kamu ulas.'),
    ).toBeVisible();
    const semua = await kartu();
    expect(semua).toHaveLength(8);
    const sudahDiulas = new Set(
      db()
        .ulasan.filter((u) => u.pengguna_id === 7)
        .map((u) => u.kantor_id),
    );
    semua.forEach((k) => {
      const tautan = within(k).getByRole('link', { name: /^Tulis ulasan untuk/ });
      expect(tautan.getAttribute('href')).toMatch(/^\/kantor-pos\/\d+\?tulis=1$/);
      expect(sudahDiulas.has(idDariTautan(tautan))).toBe(false);
    });

    await user.click(screen.getByRole('button', { name: 'Acak lagi' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(8));
  });

  it('Dekat: kantor pos di kecamatan tersimpan; kurang dari 8 → catatan jumlah', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/lets-review');

    await user.click(await screen.findByRole('tab', { name: 'Dekat lokasi tersimpan' }));
    await waitFor(() => expect(router.state.location.search).toBe('?tab=dekat'));
    expect(
      screen.getByText('Dari kecamatan yang kamu simpan di profil: Kec. Tembalang.'),
    ).toBeVisible();

    const sudah = new Set(
      db()
        .ulasan.filter((u) => u.pengguna_id === 7)
        .map((u) => u.kantor_id),
    );
    const belum = kantorTembalang().filter((k) => !sudah.has(k.id));
    await waitFor(() =>
      expect(screen.getAllByRole('article')).toHaveLength(Math.min(8, belum.length)),
    );
    screen.getAllByRole('article').forEach((k) => {
      expect(within(k).getByText('di Kec. Tembalang')).toBeInTheDocument();
    });
    if (belum.length < 8) {
      expect(
        screen.getByText(
          `Hanya ${belum.length} kantor pos di Kec. Tembalang yang belum kamu ulas.`,
        ),
      ).toBeVisible();
    }
  });

  it('Dekat tanpa lokasi tersimpan: ajakan ke /profil/lokasi', async () => {
    const user = userEvent.setup();
    db().pengguna.find((p) => p.id === 7).lokasi_kecamatan_id = null;
    await masukUserUji();
    tampilkanRute(ruteUser, '/lets-review?tab=dekat');

    expect(await screen.findByText('Lokasi tersimpan belum diatur')).toBeVisible();
    expect(
      screen.getByText('Simpan kecamatanmu di profil untuk melihat kantor pos terdekat.'),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Atur lokasi tersimpan' })).toHaveAttribute(
      'href',
      '/profil/lokasi',
    );
    expect(screen.getByRole('button', { name: 'Acak lagi' })).toBeDisabled();
    await user.click(screen.getByRole('tab', { name: 'Acak' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(8));
  });

  it('semua sudah diulas → ucapan terima kasih (Dekat lalu Acak)', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const contoh = db().ulasan.find((u) => u.id === 4001);
    db()
      .kantor.filter((k) => !k.disembunyikan_pada)
      .forEach((k) => {
        if (db().ulasan.some((u) => u.pengguna_id === 7 && u.kantor_id === k.id)) return;
        db().ulasan.push({
          ...contoh,
          id: 9000 + k.id,
          kantor_id: k.id,
          foto: [],
          membantu: new Set(),
        });
      });
    tampilkanRute(ruteUser, '/lets-review?tab=dekat');

    expect(
      await screen.findByText(
        'Kamu sudah mengulas semua kantor pos di Kec. Tembalang. Terima kasih!',
      ),
    ).toBeVisible();
    expect(screen.getByText('Coba tab Acak untuk kantor pos di kecamatan lain.')).toBeVisible();
    expect(screen.queryAllByRole('article')).toHaveLength(0);

    await user.click(screen.getByRole('tab', { name: 'Acak' }));
    expect(
      await screen.findByText('Kamu sudah mengulas semua kantor pos. Terima kasih!'),
    ).toBeVisible();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
});
