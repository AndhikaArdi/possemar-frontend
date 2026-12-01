import Tombol from './Tombol';

const MuatLagi = ({ adaLagi, memuat = false, onMuat, label = 'Muat lagi' }) => {
  if (!adaLagi) return null;
  return (
    <div className="flex justify-center">
      <Tombol varian="sekunder" memproses={memuat} onClick={onMuat}>
        {label}
      </Tombol>
    </div>
  );
};

export default MuatLagi;
