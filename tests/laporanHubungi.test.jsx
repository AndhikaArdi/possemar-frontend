import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { AKUN_CONTOH } from '@apis/mock/db';
import { KANAL_KONTAK, KONTAK, samarkanNomor } from '@data/kanal';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

const db = () => klien.defaults.adapter.db();
const PESAN = '  Jam buka Kantor Pos Contoh Tembalang 1 di peta tidak sesuai.  ';

const isiForm = async (user, { topik = 'Data kantor pos salah', pesan = PESAN } = {}) => {
  await user.selectOptions(screen.getByRole('combobox', { name: 'Topik' }), topik);
  await user.type(screen.getByRole('textbox', { name: /^Pesan/ }), pesan);
};

describe('Laporan & Saran', () => {
  it('tamu: pembuka terbaca, form diburamkan tanpa data, Masuk kembali ke halaman ini', async () => {
    tampilkanRute(ruteUser, '/laporan-saran');
    expect(
      await screen.findByRole('heading', { name: 'Bantu kami membuat PosSemar lebih baik' }),
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Cara membaca balasan dari tim' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Popular Topics di Hubungi Kami' })).toHaveAttribute(
      'href',
      '/hubungi-kami#topik-populer',
    );
    expect(screen.getByRole('heading', { name: 'Laporan & Saran', level: 2 })).toBeVisible();

    expect(await screen.findByText('Masuk untuk mengirim laporan atau saran.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Masuk / Daftar' })).toHaveAttribute(
      'href',
      '/masuk?kembali=%2Flaporan-saran',
    );
    const panel = screen.getByRole('region', { name: 'Laporan & Saran' });
    expect(within(panel).queryByRole('textbox')).not.toBeInTheDocument();
    expect(within(panel).queryByRole('combobox')).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(AKUN_CONTOH.email);
  });

  it('login: nama dan email dari akun, penghitung, validasi, terkirim lalu form kosong', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/laporan-saran');

    const nama = await screen.findByRole('textbox', { name: 'Nama' });
    expect(nama).toHaveValue('Budi Santoso');
    expect(nama).toHaveAttribute('readonly');
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue(AKUN_CONTOH.email);
    expect(nama).toHaveAccessibleDescription('Diambil dari akun Anda, tidak bisa diubah di sini.');
    expect(screen.getByText('0 / 2000')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Kirim' }));
    expect(screen.getByText('Pilih topik.')).toBeVisible();
    expect(screen.getByText('Wajib diisi.')).toBeVisible();
    expect(screen.getByRole('combobox', { name: 'Topik' })).toHaveFocus();

    await user.type(screen.getByRole('textbox', { name: /^Pesan/ }), 'pendek');
    await user.click(screen.getByRole('button', { name: 'Kirim' }));
    expect(screen.getByText('Minimal 10 karakter.')).toBeVisible();

    const pesan = screen.getByRole('textbox', { name: /^Pesan/ });
    await user.clear(pesan);
    await isiForm(user);
    expect(screen.getByText(`${PESAN.trim().length} / 2000`)).toBeInTheDocument();
    const sebelum = db().laporanSaran.length;
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    expect(
      await screen.findByText('Terima kasih, laporan Anda sudah terkirim.'),
    ).toBeInTheDocument();
    expect(db().laporanSaran).toHaveLength(sebelum + 1);
    expect(db().laporanSaran.at(-1)).toMatchObject({
      pengguna_id: 7,
      topik: 'data_kantor_pos',
      pesan: PESAN.trim(),
    });
    expect(screen.getByRole('textbox', { name: /^Pesan/ })).toHaveValue('');
    expect(screen.getByRole('combobox', { name: 'Topik' })).toHaveValue('');
    expect(screen.getByText('0 / 2000')).toBeInTheDocument();
  });

  it('lebih dari 2000 karakter ditolak sebelum dikirim', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/laporan-saran');
    const pesan = await screen.findByRole('textbox', { name: /^Pesan/ });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Topik' }), 'Saran fitur');
    await user.click(pesan);
    await user.paste('a'.repeat(2001));
    expect(screen.getByText('2001 / 2000')).toBeInTheDocument();
    const sebelum = db().laporanSaran.length;
    await user.click(screen.getByRole('button', { name: 'Kirim' }));
    expect(screen.getByText('Maksimal 2000 karakter.')).toBeVisible();
    expect(pesan).toHaveFocus();
    expect(db().laporanSaran).toHaveLength(sebelum);
  });

  it('429: pesan batas tampil di form, isian tetap ada', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    db().terlaluSering = true;
    tampilkanRute(ruteUser, '/laporan-saran');
    await screen.findByRole('textbox', { name: 'Nama' });
    await isiForm(user);
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const panel = screen.getByRole('region', { name: 'Laporan & Saran' });
    expect(await within(panel).findByRole('alert')).toHaveTextContent(
      'Kamu sudah mencapai batas 5 laporan & saran dalam 24 jam. Coba lagi nanti.',
    );
    expect(screen.getByRole('textbox', { name: /^Pesan/ })).toHaveValue(PESAN);
  });

  it('sesi berakhir saat mengirim: ke Masuk, lalu draf kembali setelah masuk lagi', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/laporan-saran');
    await screen.findByRole('textbox', { name: 'Nama' });
    await isiForm(user, { topik: 'Saran fitur' });
    window.localStorage.setItem('possemar.token.user', 'contoh-user-7-v99');
    const sebelum = db().laporanSaran.length;
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    await waitFor(() =>
      expect(`${router.state.location.pathname}${router.state.location.search}`).toBe(
        '/masuk?kembali=%2Flaporan-saran',
      ),
    );
    expect(db().laporanSaran).toHaveLength(sebelum);

    await masukUserUji();
    await router.navigate('/laporan-saran');
    const pesan = await screen.findByRole('textbox', { name: /^Pesan/ });
    expect(pesan).toHaveValue(PESAN);
    expect(screen.getByRole('combobox', { name: 'Topik' })).toHaveValue('saran_fitur');
    expect(
      screen.getByText(
        'Pesan yang tadi belum terkirim sudah dikembalikan. Periksa lalu kirim lagi.',
      ),
    ).toBeVisible();
    expect(window.sessionStorage.getItem('possemar.draf.laporanSaran')).toBeNull();
  });
});

describe('Hubungi Kami', () => {
  it('Popular Topics: topik pertama terbuka, lainnya bisa dibuka bersamaan', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/hubungi-kami');
    expect(await screen.findByRole('heading', { name: 'Hubungi Kami', level: 1 })).toBeVisible();

    const pertama = screen.getByRole('button', {
      name: 'Dari mana data rating dan ulasan berasal?',
    });
    expect(pertama).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/^Dari dua sumber: ulasan Google Maps/)).toBeVisible();

    const kurang = screen.getByRole('button', { name: 'Kenapa ada tulisan "Data kurang"?' });
    expect(kurang).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(/^Skor baru ditampilkan bila ada minimal 5 ulasan/)).not.toBeVisible();
    kurang.focus();
    await user.keyboard('{Enter}');
    expect(kurang).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/^Skor baru ditampilkan bila ada minimal 5 ulasan/)).toBeVisible();
    expect(pertama).toHaveAttribute('aria-expanded', 'true');

    await user.click(pertama);
    expect(pertama).toHaveAttribute('aria-expanded', 'false');
    const bagian = screen.getByRole('region', { name: 'Popular Topics' });
    expect(within(bagian).getAllByRole('button', { expanded: false })).toHaveLength(7);
  });

  it('kanal: Salin berhasil, nomor WhatsApp setelah Lihat nomor, Buka ke /kanal/…', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/hubungi-kami');
    await screen.findByRole('heading', { name: 'Kontak dan media sosial' });
    expect(screen.getByText('Nama akun, email, dan nomor di bawah adalah contoh.')).toBeVisible();

    const salinEmail = screen.getByRole('button', { name: 'Salin Email' });
    await user.click(salinEmail);
    expect(await navigator.clipboard.readText()).toBe('possemar@example.com');
    expect(salinEmail).toHaveTextContent('Disalin');
    expect(salinEmail).toHaveAccessibleName('Disalin Email');

    expect(screen.queryByText('+62 800 0000 0000')).not.toBeInTheDocument();
    expect(screen.getByText('+62 8•• ••••')).toBeVisible();
    expect(screen.getByText('Nomor disembunyikan')).toHaveClass('sr-only');
    expect(screen.queryByRole('button', { name: 'Salin WhatsApp' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Lihat nomor WhatsApp' }));
    expect(screen.getByText('+62 800 0000 0000')).toBeVisible();
    const salinWa = screen.getByRole('button', { name: 'Salin WhatsApp' });
    expect(salinWa).toHaveFocus();
    await user.click(salinWa);
    expect(await navigator.clipboard.readText()).toBe('+62 800 0000 0000');

    expect(screen.queryByRole('button', { name: 'Salin YouTube' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kirim email' })).toHaveAttribute(
      'href',
      '/kanal/email',
    );
    expect(screen.getByRole('link', { name: 'Buka WhatsApp' })).toHaveAttribute(
      'href',
      '/kanal/whatsapp',
    );
    expect(screen.getByRole('link', { name: 'Buka Instagram' })).toHaveAttribute(
      'href',
      '/kanal/instagram',
    );
    expect(screen.getByRole('link', { name: 'Buka Laporan & Saran' })).toHaveAttribute(
      'href',
      '/laporan-saran',
    );
  });

  it('nomor tersamar pendek dan berpanjang tetap; hanya kartu WhatsApp yang kolomnya selebar teks', async () => {
    expect(samarkanNomor('+62 800 0000 0000')).toBe('+62 8•• ••••');
    expect(samarkanNomor('+62 812-3456-7890-1234')).toBe('+62 8•• ••••');
    expect(samarkanNomor('0812 3456 7890')).toBe('08•• ••••');
    expect(KONTAK.whatsapp.disamarkan).toBe(samarkanNomor(KONTAK.whatsapp.nomor));
    expect(KANAL_KONTAK.filter((k) => k.disamarkan).map((k) => k.kunci)).toEqual(['whatsapp']);

    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/hubungi-kami');
    const kartuWa = (await screen.findByText('WhatsApp', { selector: 'p' })).closest('li');
    const kartuIg = screen.getByText('Instagram', { selector: 'p' }).closest('li');
    const kolom = (kartu) => kartu.querySelector('p').parentElement;
    expect(kolom(kartuWa)).toHaveClass('flex-[1_1_auto]');
    expect(kolom(kartuIg)).toHaveClass('flex-[1_1_160px]');

    await user.click(within(kartuWa).getByRole('button', { name: 'Lihat nomor WhatsApp' }));
    expect(within(kartuWa).getByText('+62 800 0000 0000')).toBeVisible();
    expect(within(kartuWa).getByRole('button', { name: 'Salin WhatsApp' })).toHaveFocus();
  });

  it('kanal: bila papan klip ditolak, teks dipilih untuk disalin manual', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/hubungi-kami');
    const salinIg = await screen.findByRole('button', { name: 'Salin Instagram' });
    const tolak = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockRejectedValue(new Error('ditolak'));

    await user.click(salinIg);
    const petunjuk = await screen.findByText(/^Teks sudah dipilih\. Salin dengan Ctrl\+C/);
    expect(petunjuk).toBeVisible();
    expect(salinIg).toHaveAccessibleDescription(petunjuk.textContent);
    expect(salinIg).toHaveTextContent('Salin');
    expect(window.getSelection().toString()).toBe('@possemar');
    tolak.mockRestore();
  });

  it('tautan #topik-populer menggulir ke Popular Topics', async () => {
    const gulir = vi.fn();
    window.Element.prototype.scrollIntoView = gulir;
    tampilkanRute(ruteUser, '/hubungi-kami#topik-populer');
    await screen.findByRole('heading', { name: 'Popular Topics' });
    await waitFor(() => expect(gulir).toHaveBeenCalled());
    expect(gulir.mock.contexts[0]).toBe(document.getElementById('topik-populer'));
    const bagian = document.getElementById('topik-populer');
    expect(within(bagian).getAllByRole('button')).toHaveLength(8);
    delete window.Element.prototype.scrollIntoView;
  });
});
