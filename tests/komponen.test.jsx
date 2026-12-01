import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import BadgeJumlah from '@components/BadgeJumlah';
import ChipPilihan from '@components/ChipPilihan';
import IsianTeks from '@components/IsianTeks';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import Modal from '@components/Modal';
import MuatLagi from '@components/MuatLagi';
import Tab from '@components/Tab';
import Tombol from '@components/Tombol';

const UjiModal = ({ tutupSaatKlikLuar }) => {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setBuka(true)}>
        Buka
      </button>
      <Modal
        terbuka={buka}
        onTutup={() => setBuka(false)}
        judul="Hapus akun?"
        tutupSaatKlikLuar={tutupSaatKlikLuar}
      >
        <IsianTeks label="Kata sandi" type="password" />
        <button type="button">Hapus</button>
      </Modal>
    </>
  );
};

const DAFTAR_TAB = [
  { nilai: 'masuk', label: 'Masuk' },
  { nilai: 'daftar', label: 'Daftar' },
  { nilai: 'lain', label: 'Lain' },
];

const UjiTab = () => {
  const [aktif, setAktif] = useState('masuk');
  return (
    <Tab label="Akun" daftar={DAFTAR_TAB} aktif={aktif} onGanti={setAktif}>
      <p>Isi {aktif}</p>
    </Tab>
  );
};

describe('Modal', () => {
  it('membuka dialog berlabel dan memfokuskan isian pertama', async () => {
    const user = userEvent.setup();
    render(<UjiModal />);
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    const dialog = screen.getByRole('dialog', { name: 'Hapus akun?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByLabelText('Kata sandi')).toHaveFocus();
  });

  it('mengunci fokus: Tab dan Shift+Tab berputar di dalam dialog', async () => {
    const user = userEvent.setup();
    render(<UjiModal />);
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    const isian = screen.getByLabelText('Kata sandi');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Hapus' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Tutup' })).toHaveFocus();
    await user.tab();
    expect(isian).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Tutup' })).toHaveFocus();
  });

  it('Esc menutup dialog dan fokus kembali ke pemicu', async () => {
    const user = userEvent.setup();
    render(<UjiModal />);
    const pemicu = screen.getByRole('button', { name: 'Buka' });
    await user.click(pemicu);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(pemicu).toHaveFocus();
  });

  it('klik di luar panel menutup, klik di dalam tidak', async () => {
    const user = userEvent.setup();
    render(<UjiModal />);
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    await user.click(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByTestId('lapisan-modal'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('klik di luar tidak menutup bila tutupSaatKlikLuar = false', async () => {
    const user = userEvent.setup();
    render(<UjiModal tutupSaatKlikLuar={false} />);
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    await user.click(screen.getByTestId('lapisan-modal'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('latar tidak bergulir selama dialog terbuka, lalu dipulihkan', async () => {
    const user = userEvent.setup();
    render(<UjiModal />);
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(document.body.style.overflow).toBe('');
  });
});

describe('Tab', () => {
  it('hanya tab aktif yang bisa dijangkau Tab; panel berlabel tab aktif', () => {
    render(<UjiTab />);
    expect(screen.getByRole('tab', { name: 'Masuk' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Daftar' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tabpanel', { name: 'Masuk' })).toHaveTextContent('Isi masuk');
  });

  it('panah kanan/kiri memindahkan fokus dan memilih tab, berputar di ujung', async () => {
    const user = userEvent.setup();
    render(<UjiTab />);
    await user.click(screen.getByRole('tab', { name: 'Masuk' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Daftar' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Daftar' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Isi daftar');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Lain' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Lain' })).toHaveAttribute('aria-selected', 'true');
  });

  it('Home dan End melompat ke tab pertama dan terakhir', async () => {
    const user = userEvent.setup();
    render(<UjiTab />);
    await user.click(screen.getByRole('tab', { name: 'Masuk' }));
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Lain' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Masuk' })).toHaveFocus();
  });
});

describe('Tombol', () => {
  it('memproses: nonaktif dan aria-busy', () => {
    render(<Tombol memproses>Simpan</Tombol>);
    const tombol = screen.getByRole('button', { name: 'Simpan' });
    expect(tombol).toBeDisabled();
    expect(tombol).toHaveAttribute('aria-busy', 'true');
  });

  it('ke = tautan internal, href = tautan luar', () => {
    render(
      <MemoryRouter>
        <Tombol ke="/lets-review">Tulis ulasan</Tombol>
        <Tombol href="https://www.openstreetmap.org/">OSM</Tombol>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Tulis ulasan' })).toHaveAttribute(
      'href',
      '/lets-review',
    );
    expect(screen.getByRole('link', { name: 'OSM' })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/',
    );
  });

  it('bawaan type="button" agar tidak mengirim form tanpa sengaja', () => {
    render(<Tombol>Batal</Tombol>);
    expect(screen.getByRole('button', { name: 'Batal' })).toHaveAttribute('type', 'button');
  });
});

describe('IsianTeks dan KolomPilihan', () => {
  it('label terhubung ke isian; galat menandai aria-invalid dan dibaca lewat aria-describedby', () => {
    render(
      <IsianTeks label="Email" keterangan="Dipakai untuk masuk" galat="Format email salah." />,
    );
    const isian = screen.getByLabelText('Email');
    expect(isian).toHaveAttribute('aria-invalid', 'true');
    expect(isian).toHaveAccessibleDescription('Dipakai untuk masuk Format email salah.');
  });

  it('multiBaris memakai textarea', () => {
    render(<IsianTeks label="Ulasan" multiBaris />);
    expect(screen.getByLabelText('Ulasan').tagName).toBe('TEXTAREA');
  });

  it('KolomPilihan merender pilihan dan bisa dipilih', async () => {
    const user = userEvent.setup();
    render(
      <KolomPilihan
        label="Kecamatan"
        pilihan={[
          { nilai: '1', label: 'Banyumanik' },
          { nilai: '15', label: 'Tembalang' },
        ]}
      />,
    );
    const kolom = screen.getByLabelText('Kecamatan');
    await user.selectOptions(kolom, '15');
    expect(kolom).toHaveValue('15');
  });
});

describe('ChipPilihan, BadgeJumlah, MuatLagi, KeadaanMuat', () => {
  it('ChipPilihan memakai aria-pressed', () => {
    render(<ChipPilihan terpilih>Web</ChipPilihan>);
    expect(screen.getByRole('button', { name: 'Web' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('chip yang bisa dihapus punya tombol "Hapus …"', async () => {
    const user = userEvent.setup();
    const onHapus = vi.fn();
    render(<ChipPilihan onHapus={onHapus}>Rating 4+</ChipPilihan>);
    await user.click(screen.getByRole('button', { name: 'Hapus Rating 4+' }));
    expect(onHapus).toHaveBeenCalledOnce();
  });

  it('BadgeJumlah: 0 tidak tampil, lebih dari 9 menjadi "9+"', () => {
    const { container, rerender } = render(<BadgeJumlah jumlah={0} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<BadgeJumlah jumlah={12} label="notifikasi belum dibaca" />);
    expect(screen.getByText('9+')).toBeInTheDocument();
    expect(screen.getByText('notifikasi belum dibaca')).toHaveClass('sr-only');
  });

  it('MuatLagi hanya tampil bila masih ada data', () => {
    const { rerender } = render(<MuatLagi adaLagi={false} onMuat={() => {}} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(<MuatLagi adaLagi onMuat={() => {}} />);
    expect(screen.getByRole('button', { name: 'Muat lagi' })).toBeInTheDocument();
  });

  it('KeadaanMuat galat: role alert + Coba lagi memanggil handler', async () => {
    const user = userEvent.setup();
    const cobaLagi = vi.fn();
    render(<KeadaanMuat jenis="galat" onCobaLagi={cobaLagi} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Data belum bisa dimuat');
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(cobaLagi).toHaveBeenCalledOnce();
  });

  it('KeadaanMuat disiapkan dan memuat diumumkan sebagai status', () => {
    const { rerender } = render(<KeadaanMuat jenis="disiapkan" />);
    expect(screen.getByRole('status')).toHaveTextContent('Server sedang disiapkan, mohon tunggu');
    rerender(<KeadaanMuat jenis="memuat" />);
    expect(screen.getByRole('status')).toHaveTextContent('Memuat…');
  });
});
