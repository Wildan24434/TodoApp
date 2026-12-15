import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KUNCI = 'daftar-tugas';
const FILTER = {
  SEMUA: 'Semua',
  BELUM_SELESAI: 'Belum Selesai',
  SELESAI: 'Selesai',
};

export default function App() {
  const [teks, setTeks] = useState('');
  const [tugas, setTugas] = useState([]);
  const [siap, setSiap] = useState(false);
  const [filterAktif, setFilterAktif] = useState(FILTER.SEMUA);
  const [tugasDiedit, setTugasDiedit] = useState(null);
  const [judulEdit, setJudulEdit] = useState('');

  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) setTugas(JSON.parse(data));
      } catch (e) {
        console.log('Gagal memuat data', e);
      }
      setSiap(true);
    }
    muat();
  }, []);

  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify(tugas)).catch((e) =>
      console.log('Gagal menyimpan data', e)
    );
  }, [tugas, siap]);

  function tambah() {
    const bersih = teks.trim();
    if (bersih === '') return;
    const baru = { id: Date.now().toString(), judul: bersih, selesai: false };
    setTugas((sebelumnya) => [baru, ...sebelumnya]);
    setTeks('');
    Keyboard.dismiss();
  }

  function centang(id) {
    setTugas((sebelumnya) =>
      sebelumnya.map((t) => (t.id === id ? { ...t, selesai: !t.selesai } : t))
    );
  }

  function konfirmasiHapus(id) {
    Alert.alert('Hapus tugas?', 'Tugas ini akan dihapus secara permanen.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => setTugas((sebelumnya) => sebelumnya.filter((t) => t.id !== id)),
      },
    ]);
  }

  function hapusYangSelesai() {
    const jumlahSelesai = tugas.filter((t) => t.selesai).length;
    if (jumlahSelesai === 0) {
      Alert.alert('Tidak ada tugas selesai', 'Tugas yang selesai akan muncul di sini.');
      return;
    }

    Alert.alert(
      'Hapus tugas yang selesai?',
      `${jumlahSelesai} tugas selesai akan dihapus.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () =>
            setTugas((sebelumnya) => sebelumnya.filter((t) => !t.selesai)),
        },
      ]
    );
  }

  function mulaiEdit(item) {
    setTugasDiedit(item);
    setJudulEdit(item.judul);
  }

  function simpanEdit() {
    const bersih = judulEdit.trim();
    if (!bersih) {
      Alert.alert('Judul belum diisi', 'Masukkan judul tugas sebelum menyimpan.');
      return;
    }
    setTugas((sebelumnya) =>
      sebelumnya.map((t) =>
        t.id === tugasDiedit.id ? { ...t, judul: bersih } : t
      )
    );
    setTugasDiedit(null);
    setJudulEdit('');
  }

  const jumlahSelesai = tugas.filter((t) => t.selesai).length;
  const jumlahBelumSelesai = tugas.length - jumlahSelesai;
  const progress = tugas.length === 0 ? 0 : Math.round((jumlahSelesai / tugas.length) * 100);
  const tugasTerfilter = tugas.filter((item) => {
    if (filterAktif === FILTER.BELUM_SELESAI) return !item.selesai;
    if (filterAktif === FILTER.SELESAI) return item.selesai;
    return true;
  });

  const headerList = (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerEyebrow}>RUANG PRODUKTIF</Text>
        <View style={styles.headerMain}>
          <View style={styles.headerCopy}>
            <Text style={styles.judul}>My Tasks</Text>
            <Text style={styles.subjudul}>Stay productive, stay focused.</Text>
          </View>
          <View style={styles.gloveBadge}>
            <Text style={styles.gloveIcon}>🥊</Text>
          </View>
        </View>
      </View>

      <View style={styles.ringkasan}>
        <View style={[styles.kartuRingkasan, styles.kartuSemua]}>
          <Text style={[styles.ikonRingkasan, styles.ikonTerang]}>▦</Text>
          <Text style={[styles.angkaRingkasan, styles.teksRingkasanTerang]}>{tugas.length}</Text>
          <Text style={[styles.labelRingkasan, styles.teksRingkasanTerang]}>Semua</Text>
        </View>
        <View style={[styles.kartuRingkasan, styles.kartuBelum]}>
          <Text style={[styles.ikonRingkasan, styles.ikonPending]}>◷</Text>
          <Text style={styles.angkaRingkasan}>{jumlahBelumSelesai}</Text>
          <Text style={styles.labelRingkasan}>Belum selesai</Text>
        </View>
        <View style={[styles.kartuRingkasan, styles.kartuSelesai]}>
          <Text style={[styles.ikonRingkasan, styles.ikonTerang]}>✓</Text>
          <Text style={[styles.angkaRingkasan, styles.teksRingkasanTerang]}>{jumlahSelesai}</Text>
          <Text style={[styles.labelRingkasan, styles.teksRingkasanTerang]}>Selesai</Text>
        </View>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressJudul}>Progress hari ini</Text>
          <Text style={styles.progressPersen}>{progress}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.progressIsi, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressInfo}>
          {jumlahSelesai} dari {tugas.length} tugas selesai
        </Text>
      </View>

      <View style={styles.barisInput}>
        <TextInput
          style={styles.input}
          value={teks}
          onChangeText={setTeks}
          placeholder="Tulis tugas baru..."
          placeholderTextColor={WARNA.teksSekunder}
          returnKeyType="done"
          onSubmitEditing={tambah}
        />
        <TouchableOpacity
          style={styles.tombolTambah}
          onPress={tambah}
          accessibilityRole="button"
          accessibilityLabel="Tambah tugas"
        >
          <Text style={styles.teksIkonTambah}>＋</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.barisFilter}>
        {Object.values(FILTER).map((filter) => {
          const aktif = filterAktif === filter;
          return (
            <TouchableOpacity
              key={filter}
              style={[styles.tombolFilter, aktif && styles.filterAktif]}
              onPress={() => setFilterAktif(filter)}
              accessibilityRole="button"
              accessibilityState={{ selected: aktif }}
            >
              <Text style={[styles.teksFilter, aktif && styles.teksFilterAktif]}>
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.judulDaftarBaris}>
        <Text style={styles.judulDaftar}>Daftar tugas</Text>
        <TouchableOpacity onPress={hapusYangSelesai}>
          <Text style={styles.hapusSelesai}>Hapus yang Selesai</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={WARNA.deep} />
      <FlatList
        data={tugasTerfilter}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={headerList}
        ListEmptyComponent={
          <View style={styles.kosong}>
            <Text style={styles.ikonKosong}>{tugas.length === 0 ? '✦' : '✓'}</Text>
            <Text style={styles.teksKosong}>
              {tugas.length === 0
                ? 'Belum ada tugas. Yuk, mulai produktif!'
                : 'Tidak ada tugas di filter ini.'}
            </Text>
            {tugas.length === 0 && (
              <Text style={styles.petunjukKosong}>Tambahkan tugas pertamamu di atas.</Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.item, item.selesai && styles.itemSelesai]}>
            <TouchableOpacity
              style={[styles.checkbox, item.selesai && styles.checkboxAktif]}
              onPress={() => centang(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.selesai }}
              accessibilityLabel={`Tandai ${item.judul} ${item.selesai ? 'belum selesai' : 'selesai'}`}
            >
              {item.selesai && <Text style={styles.centang}>✓</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.itemTeks}
              onPress={() => centang(item.id)}
              onLongPress={() => mulaiEdit(item)}
              delayLongPress={350}
              accessibilityRole="button"
              accessibilityHint="Tekan untuk mengubah status, tekan lama untuk mengedit judul"
            >
              <Text style={[styles.judulItem, item.selesai && styles.teksSelesai]}>
                {item.judul}
              </Text>
              <Text style={styles.petunjukItem}>
                {item.selesai ? 'Selesai' : 'Tekan lama untuk mengedit'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => konfirmasiHapus(item.id)}
              style={styles.tombolHapus}
              accessibilityRole="button"
              accessibilityLabel={`Hapus ${item.judul}`}
            >
              <Text style={styles.teksHapus}>×</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.kontenList}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      <Modal
        visible={tugasDiedit !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setTugasDiedit(null)}
      >
        <View style={styles.lapisanModal}>
          <View style={styles.kartuModal}>
            <Text style={styles.judulModal}>Edit tugas</Text>
            <Text style={styles.infoModal}>Perbarui judul tugasmu.</Text>
            <TextInput
              style={styles.inputEdit}
              value={judulEdit}
              onChangeText={setJudulEdit}
              placeholder="Judul tugas"
              placeholderTextColor={WARNA.teksSekunder}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={simpanEdit}
              selectTextOnFocus
            />
            <View style={styles.aksiModal}>
              <TouchableOpacity
                style={styles.tombolBatal}
                onPress={() => {
                  setTugasDiedit(null);
                  setJudulEdit('');
                }}
              >
                <Text style={styles.teksBatal}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tombolSimpan} onPress={simpanEdit}>
                <Text style={styles.teksSimpan}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const WARNA = {
  burgundy: '#D62839',
  deep: '#102A43',
  soft: '#2F6FB2',
  background: '#EAF1F9',
  card: '#FFFFFF',
  teks: '#172B4D',
  teksSekunder: '#718096',
  sukses: '#1D5F9E',
  bahaya: '#C6283D',
  garis: '#DCE4EF',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WARNA.background },
  kontenList: { paddingBottom: 28 },
  header: {
    backgroundColor: WARNA.deep,
    paddingHorizontal: 24,
    paddingTop: 62,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerEyebrow: {
    color: '#D7E8FA',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
  },
  headerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCopy: { flex: 1 },
  judul: { fontSize: 32, fontWeight: '700', color: WARNA.card, letterSpacing: 0.2 },
  subjudul: { fontSize: 14, color: '#D7E2EF', marginTop: 5 },
  gloveBadge: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: WARNA.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    elevation: 4,
    shadowColor: WARNA.burgundy,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  gloveIcon: { fontSize: 35 },
  ringkasan: {
    flexDirection: 'row',
    paddingHorizontal: 18,
    marginTop: -15,
    gap: 9,
  },
  kartuRingkasan: {
    flex: 1,
    minHeight: 103,
    backgroundColor: WARNA.card,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 11,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: WARNA.deep,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  kartuSemua: { backgroundColor: WARNA.burgundy },
  kartuBelum: { backgroundColor: WARNA.card },
  kartuSelesai: { backgroundColor: WARNA.soft },
  ikonRingkasan: { color: WARNA.burgundy, fontSize: 17, fontWeight: '700' },
  ikonTerang: { color: WARNA.card },
  ikonPending: { color: WARNA.soft },
  ikonSelesai: { color: WARNA.sukses },
  angkaRingkasan: { color: WARNA.teks, fontSize: 22, fontWeight: '700', marginTop: 3 },
  labelRingkasan: { color: WARNA.teksSekunder, fontSize: 10, marginTop: 2, textAlign: 'center' },
  teksRingkasanTerang: { color: WARNA.card },
  progressCard: {
    backgroundColor: WARNA.card,
    marginHorizontal: 20,
    marginTop: 17,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: WARNA.deep,
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressJudul: { color: WARNA.teks, fontWeight: '600', fontSize: 13 },
  progressPersen: { color: WARNA.burgundy, fontSize: 13, fontWeight: '700' },
  track: { height: 7, backgroundColor: '#E5EBF3', borderRadius: 8, overflow: 'hidden' },
  progressIsi: { height: '100%', backgroundColor: WARNA.soft, borderRadius: 8 },
  progressInfo: { color: WARNA.teksSekunder, fontSize: 11, marginTop: 8 },
  barisInput: { flexDirection: 'row', marginHorizontal: 20, marginTop: 20, gap: 10 },
  input: {
    flex: 1,
    minHeight: 50,
    backgroundColor: WARNA.card,
    borderWidth: 1,
    borderColor: WARNA.garis,
    borderRadius: 14,
    paddingHorizontal: 15,
    color: WARNA.teks,
    fontSize: 14,
  },
  tombolTambah: {
    width: 52,
    height: 50,
    borderRadius: 14,
    backgroundColor: WARNA.burgundy,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: WARNA.burgundy,
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  teksIkonTambah: { color: WARNA.card, fontSize: 29, lineHeight: 32, fontWeight: '300' },
  barisFilter: { flexDirection: 'row', marginHorizontal: 20, marginTop: 21, gap: 8 },
  tombolFilter: {
    flex: 1,
    minHeight: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARNA.garis,
    backgroundColor: WARNA.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  filterAktif: { backgroundColor: WARNA.burgundy, borderColor: WARNA.burgundy },
  teksFilter: { fontSize: 11, fontWeight: '600', color: WARNA.teksSekunder },
  teksFilterAktif: { color: WARNA.card },
  judulDaftarBaris: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 22,
    marginTop: 25,
    marginBottom: 12,
  },
  judulDaftar: { fontSize: 17, fontWeight: '700', color: WARNA.teks },
  hapusSelesai: { fontSize: 11, color: WARNA.bahaya, fontWeight: '600' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: WARNA.card,
    borderWidth: 1,
    borderColor: '#E4EAF2',
    elevation: 2,
    shadowColor: WARNA.deep,
    shadowOpacity: 0.045,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  itemSelesai: { backgroundColor: '#F3F7FC' },
  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#AAB8C9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxAktif: { backgroundColor: WARNA.sukses, borderColor: WARNA.sukses },
  centang: { color: WARNA.card, fontSize: 14, fontWeight: '700' },
  itemTeks: { flex: 1, paddingVertical: 2 },
  judulItem: { color: WARNA.teks, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  teksSelesai: { color: WARNA.teksSekunder, textDecorationLine: 'line-through' },
  petunjukItem: { color: WARNA.teksSekunder, fontSize: 10, marginTop: 3 },
  tombolHapus: {
    width: 32,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },
  teksHapus: { color: WARNA.bahaya, fontSize: 24, lineHeight: 27, fontWeight: '300' },
  kosong: { alignItems: 'center', paddingHorizontal: 30, paddingTop: 28, paddingBottom: 24 },
  ikonKosong: {
    color: WARNA.soft,
    fontSize: 31,
    backgroundColor: '#EAF1F9',
    width: 62,
    height: 62,
    borderRadius: 22,
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
    marginBottom: 13,
  },
  teksKosong: { color: WARNA.teks, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  petunjukKosong: { color: WARNA.teksSekunder, fontSize: 12, marginTop: 6, textAlign: 'center' },
  lapisanModal: {
    flex: 1,
    backgroundColor: 'rgba(16, 42, 67, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  kartuModal: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: WARNA.card,
    padding: 22,
    borderRadius: 20,
    elevation: 8,
  },
  judulModal: { color: WARNA.teks, fontSize: 20, fontWeight: '700' },
  infoModal: { color: WARNA.teksSekunder, fontSize: 13, marginTop: 5, marginBottom: 18 },
  inputEdit: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: WARNA.garis,
    borderRadius: 12,
    paddingHorizontal: 13,
    color: WARNA.teks,
    fontSize: 14,
  },
  aksiModal: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  tombolBatal: {
    minWidth: 85,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 11,
    backgroundColor: '#EDF2F8',
    alignItems: 'center',
  },
  teksBatal: { color: WARNA.teksSekunder, fontSize: 13, fontWeight: '600' },
  tombolSimpan: {
    minWidth: 95,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 11,
    backgroundColor: WARNA.burgundy,
    alignItems: 'center',
  },
  teksSimpan: { color: WARNA.card, fontSize: 13, fontWeight: '600' },
});
