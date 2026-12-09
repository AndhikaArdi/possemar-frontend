import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BatangSkor from '@components/BatangSkor';
import Bintang from '@components/Bintang';
import FotoOrang from '@components/FotoOrang';
import Logo from '@components/Logo';
import SkorAspek from '@components/SkorAspek';
import { indeksWarnaAvatar, inisial } from '@helpers/avatar';
import { warnaSkor } from '@helpers/warnaSkor';

describe('FotoOrang', () => {
  it('menampilkan foto bila URL ada', () => {
    const { container } = render(
      <FotoOrang src="https://contoh.invalid/a.jpg" nama="Siti Rahma" />,
    );
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://contoh.invalid/a.jpg');
  });

  it('jatuh ke inisial saat URL gagal dimuat', () => {
    const { container } = render(
      <FotoOrang src="https://contoh.invalid/rusak.jpg" nama="Siti Rahma" id={1} />,
    );
    fireEvent.error(container.querySelector('img'));
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('SR')).toBeInTheDocument();
  });

  it('mencoba URL berikutnya (unggahan -> Google) sebelum inisial', () => {
    const { container } = render(
      <FotoOrang
        src={['https://contoh.invalid/unggahan.jpg', 'https://contoh.invalid/google.jpg']}
        nama="Budi Santoso"
      />,
    );
    fireEvent.error(container.querySelector('img'));
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://contoh.invalid/google.jpg',
    );
    fireEvent.error(container.querySelector('img'));
    expect(screen.getByText('BS')).toBeInTheDocument();
  });

  it('tanpa URL langsung inisial, dengan warna id mod 6', () => {
    render(<FotoOrang nama="Dewi" id={8} />);
    expect(screen.getByText('D')).toHaveClass('bg-avatar-3');
  });

  it('label membuat foto berdiri sendiri terbaca pembaca layar', () => {
    render(<FotoOrang nama="Budi Santoso" label="Foto profil Budi Santoso" />);
    expect(screen.getByRole('img', { name: 'Foto profil Budi Santoso' })).toHaveTextContent('BS');
  });
});

describe('helpers/avatar', () => {
  it.each([
    ['Siti Rahma', 'SR'],
    ['budi', 'B'],
    ['  Nama   Reviewer Google ', 'NR'],
    ['', '?'],
    [null, '?'],
  ])('inisial(%j) = %s', (nama, hasil) => {
    expect(inisial(nama)).toBe(hasil);
  });

  it('indeks warna = id mod 6; id bukan angka -> 0', () => {
    expect(indeksWarnaAvatar(0)).toBe(0);
    expect(indeksWarnaAvatar(7)).toBe(1);
    expect(indeksWarnaAvatar(12)).toBe(0);
    expect(indeksWarnaAvatar(undefined)).toBe(0);
  });
});

describe('warnaSkor dan BatangSkor (ambang P-02)', () => {
  it.each([
    [100, 'skor-tinggi'],
    [70, 'skor-tinggi'],
    [69, 'skor-sedang'],
    [50, 'skor-sedang'],
    [49, 'skor-rendah'],
    [0, 'skor-rendah'],
    [null, 'garis-tombol'],
  ])('skor %j -> %s', (skor, token) => {
    expect(warnaSkor(skor)).toBe(token);
  });

  it('BatangSkor memakai warna ambang dan lebar sesuai skor', () => {
    render(<BatangSkor label="Parkir" skor={45} keterangan="Dibahas 12 ulasan" />);
    const isi = screen.getByTestId('isi-batang');
    expect(isi).toHaveAttribute('data-warna', 'skor-rendah');
    expect(isi).toHaveStyle({ width: '45%' });
    expect(screen.getByText('45')).toBeInTheDocument();
  });

  it('BatangSkor netral (panel Peta Wilayah) memakai sogan, bukan warna teks (D-92)', () => {
    render(<BatangSkor label="Parkir" skor={45} netral />);
    expect(screen.getByTestId('isi-batang')).toHaveAttribute('data-warna', 'sogan');
  });

  it('BatangSkor tanpa skor: batang kosong + "—"', () => {
    render(<BatangSkor label="Layanan keuangan" skor={null} />);
    expect(screen.getByTestId('isi-batang')).toHaveStyle({ width: '0%' });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('BatangSkor sebaris (panel Peta Wilayah): label, batang sogan, angka atau "Data kurang"', () => {
    const { rerender } = render(<BatangSkor label="Parkir" skor={63} netral sebaris />);
    expect(screen.getByText('Parkir')).toBeInTheDocument();
    expect(screen.getByText('63')).toBeInTheDocument();
    expect(screen.getByTestId('isi-batang')).toHaveAttribute('data-warna', 'sogan');
    rerender(<BatangSkor label="Parkir" skor={null} netral sebaris teksKosong="Data kurang" />);
    expect(screen.getByText('Data kurang')).toBeInTheDocument();
    expect(screen.getByTestId('isi-batang')).toHaveStyle({ width: '0%' });
  });
});

describe('SkorAspek, Bintang, Logo', () => {
  it('SkorAspek menampilkan angka atau "Data kurang"', () => {
    const { rerender } = render(<SkorAspek skor={86} />);
    expect(screen.getByText('Skor aspek 86')).toBeInTheDocument();
    rerender(<SkorAspek skor={null} />);
    expect(screen.getByText('Data kurang')).toBeInTheDocument();
  });

  it('Bintang ulasan terbaca "Rating n dari 5"', () => {
    render(<Bintang nilai={4} />);
    expect(screen.getByRole('img', { name: 'Rating 4 dari 5' })).toHaveTextContent('★★★★☆');
  });

  it('Bintang ringkas memakai format Indonesia "4,3" dan "1.284"', () => {
    render(<Bintang nilai={4.3} jumlah={1284} ringkas />);
    expect(screen.getByText('4,3')).toBeInTheDocument();
    expect(screen.getByText(/1\.284/)).toBeInTheDocument();
  });

  it('Logo menulis wordmark PosSemar', () => {
    const { container } = render(<Logo />);
    expect(container).toHaveTextContent('PosSemar');
  });
});
