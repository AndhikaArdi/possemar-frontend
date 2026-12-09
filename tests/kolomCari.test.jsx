import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import * as publik from '@apis/publik';
import queryClient from '@apis/queryClient';
import KolomCari from '@components/KolomCari';
import { bacaParamCari } from '@helpers/filterPencarian';

const tampil = (props = {}) => {
  const onCari = vi.fn();
  const onBukaKantor = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <KolomCari onCari={onCari} onBukaKantor={onBukaKantor} {...props} />
    </QueryClientProvider>,
  );
  return { onCari, onBukaKantor };
};

const isian = () => screen.getByRole('combobox', { name: 'Cari kantor pos' });

describe('KolomCari: saran saat mengetik', () => {
  it('Enter tanpa memilih saran membuka /cari?q=', async () => {
    const user = userEvent.setup();
    const { onCari } = tampil();
    await user.type(isian(), 'banyumanik{Enter}');
    expect(onCari).toHaveBeenCalledWith('/cari?q=banyumanik');
  });

  it('saran: kecamatan dulu; panah bawah + Enter memilih kecamatan', async () => {
    const user = userEvent.setup();
    const { onCari } = tampil();
    await user.type(isian(), 'banyu');
    const daftar = await screen.findByRole('listbox', { name: 'Saran pencarian' });
    const opsi = within(daftar).getAllByRole('option');
    expect(opsi[0]).toHaveTextContent(/^Kec\. Banyumanik/);
    expect(opsi.length).toBeLessThanOrEqual(5);
    expect(isian()).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowDown}');
    expect(isian()).toHaveAttribute('aria-activedescendant', opsi[0].id);
    expect(opsi[0]).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Enter}');
    expect(onCari).toHaveBeenCalledWith('/cari?kecamatan=1');
  });

  it('klik saran kantor pos membuka Detail Lokasi; Esc menutup saran', async () => {
    const user = userEvent.setup();
    const ringkasan = (await publik.ringkasanKantor()).data;
    const { onBukaKantor } = tampil();
    await user.type(isian(), 'banyu');
    const daftar = await screen.findByRole('listbox', { name: 'Saran pencarian' });
    const kantor = within(daftar)
      .getAllByRole('option')
      .find((o) => !/^Kec\./.test(o.textContent));
    const harapan = ringkasan.find((k) => kantor.textContent.startsWith(k.nama));
    await user.click(kantor);
    expect(onBukaKantor).toHaveBeenCalledWith(harapan.id);

    await user.clear(isian());
    await user.type(isian(), 'banyu');
    await screen.findByRole('listbox', { name: 'Saran pencarian' });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(isian()).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('KolomCari: panel filter', () => {
  it('tamu: Terdekat nonaktif "perlu masuk"; aspek memunculkan Terbaik/Terburuk; Cari membawa filter', async () => {
    const user = userEvent.setup();
    const { onCari } = tampil({ varian: 'hero' });
    await user.type(isian(), 'pos');
    await user.click(screen.getByRole('button', { name: 'Buka filter' }));
    const panel = screen.getByRole('dialog', { name: 'Filter pencarian' });

    expect(
      within(panel).getByRole('option', { name: 'Terdekat dari lokasi tersimpan (perlu masuk)' }),
    ).toBeDisabled();
    expect(within(panel).getByRole('checkbox', { name: /Cukup data/ })).toBeDisabled();

    await user.selectOptions(within(panel).getByLabelText('Aspek'), 'fasilitas_parkir');
    const urutan = within(panel).getByRole('radiogroup', { name: 'Urutan aspek' });
    await user.click(within(urutan).getByRole('radio', { name: 'Terburuk' }));
    await user.click(within(panel).getByRole('checkbox', { name: /Cukup data/ }));
    await user.selectOptions(within(panel).getByLabelText('Jam buka'), 'sekarang');
    await user.click(within(panel).getByRole('button', { name: 'Cari' }));

    expect(onCari).toHaveBeenCalledWith(
      '/cari?q=pos&aspek=fasilitas_parkir&buka=sekarang&cukup=1&urutan=terburuk',
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('jumlah filter aktif tampil di tombol; Hapus filter mengosongkan', async () => {
    const user = userEvent.setup();
    tampil();
    await user.click(screen.getByRole('button', { name: 'Buka filter' }));
    const panel = screen.getByRole('dialog', { name: 'Filter pencarian' });
    await user.selectOptions(within(panel).getByLabelText('Wilayah'), '15');
    await user.selectOptions(within(panel).getByLabelText('Rating minimal'), '4');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Buka filter, 2 aktif' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Buka filter, 2 aktif' }));
    await user.click(
      within(screen.getByRole('dialog', { name: 'Filter pencarian' })).getByRole('button', {
        name: 'Hapus filter',
      }),
    );
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Buka filter' })).toBeInTheDocument();
  });

  it('user login: Terdekat aktif bila lokasi tersimpan, "simpan lokasi dulu" bila belum', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <QueryClientProvider client={queryClient}>
        <KolomCari onCari={vi.fn()} onBukaKantor={vi.fn()} login adaLokasi />
      </QueryClientProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Buka filter' }));
    expect(
      screen.getByRole('option', { name: 'Terdekat dari lokasi tersimpan' }),
    ).not.toBeDisabled();
    unmount();

    tampil({ login: true });
    await user.click(screen.getByRole('button', { name: 'Buka filter' }));
    expect(
      screen.getByRole('option', { name: 'Terdekat dari lokasi tersimpan (simpan lokasi dulu)' }),
    ).toBeDisabled();
  });

  it('nilai awal dari alamat mengisi kolom dan filter', () => {
    tampil({ awal: bacaParamCari(new URLSearchParams('q=pos&kecamatan=15&rating=3')) });
    expect(isian()).toHaveValue('pos');
    expect(screen.getByRole('button', { name: 'Buka filter, 2 aktif' })).toBeInTheDocument();
  });

  it('layar penuh ponsel: filter tampil di bawah kolom, bukan dialog', async () => {
    const user = userEvent.setup();
    const { onCari } = tampil({ filterSebaris: true });
    const tombol = screen.getByRole('button', { name: 'Buka filter' });
    expect(tombol).toHaveAttribute('aria-expanded', 'false');
    await user.click(tombol);
    expect(tombol).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Wilayah'), '3');
    await user.click(screen.getByRole('button', { name: 'Cari' }));
    expect(onCari).toHaveBeenCalledWith('/cari?kecamatan=3');
  });
});
