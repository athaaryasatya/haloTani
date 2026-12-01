import { Alert, Button, Card, Modal, Spinner, inputCls, StatusBadge, UrgensiBadge } from '../../components/ui.jsx';
import { formatTanggal } from '../../lib/format.js';
import { api } from '../../lib/api.js';
import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';

export default function DashboardAdmin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [urgensi, setUrgensi] = useState("semua");
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    api.adminDashboard( {search, urgensi} )
      .then((hasil) => setData(hasil))
      .catch((error) => setError(error.message));
  }, [search, urgensi]);

  const hapusKeluhan = (id) => {
    api.adminHapusKeluhan(id)
      .then(() => api.adminDashboard({ search, urgensi }))
      .then((hasil) => setData(hasil))      
      .catch((error) => setError(error.message));
  };

  if (!data) {
    return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">Beranda Admin</h1>
      <Alert>{error}</Alert>
      {!error && <Spinner />}
    </div>
    );
  }
  const stats = data.stats;

  const persenSelesai = stats.total_keluhan === 0 ? 0 : Math.round((stats.keluhan_selesai / stats.total_keluhan) * 100);
  const persenProses = stats.total_keluhan === 0 ? 0 : 100 - persenSelesai;

  const komoditas = stats.komoditas_bulan_ini;
  const maxTanaman = Math.max(1, ...data.tren_tanaman.map((t) => t.jumlah));
  const maxUrgensi = Math.max(1, ...data.sebaran_urgensi.map((u) => u.jumlah));
  const warnaUrgensi = { Tinggi: 'bg-red-500', Sedang: 'bg-amber-500', Rendah: 'bg-sky-500' };
  const keluhan = data.keluhan.data || data.keluhan;

  return(
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">Beranda Admin</h1>
      <Alert>{error}</Alert>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Keluhan Masuk</p>
          <p className="mt-1 text-3xl font-bold text-brand">{stats.total_keluhan}</p>
          <p className="mt-1 text-xs text-gray-500">{stats.keluhan_bulan_ini} keluhan bulan ini</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Status Analisis</p>
          <p className="mt-1 text-3xl font-bold text-brand">
              {stats.total_keluhan === 0 ? '-' : persenSelesai + '% selesai'}
          </p>
          <p className="mt-1 text-xs text-gray-500">
              {stats.total_keluhan === 0
                ? 'Belum ada keluhan'
                : stats.keluhan_selesai + ' selesai dianalisis, ' + stats.keluhan_proses + ' masih proses (' + persenProses + '%)'}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Petani Terdaftar</p>
          <p className="mt-1 text-3xl font-bold text-brand">{stats.total_petani}</p>
          <p className="mt-1 text-xs text-gray-500"></p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Komoditas Terbanyak</p>
          <p className="mt-1 text-3xl font-bold text-brand">{komoditas ? komoditas.nama : '-'}</p>
          <p className="mt-1 text-xs text-gray-500">
            {komoditas ? komoditas.jumlah + ' keluhan bulan ini' : 'Belum ada keluhan bulan ini'}
          </p>
        </div>
      </div>

      {stats.urgensi_tinggi > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <b>Urgensi Tinggi:</b> ada {stats.urgensi_tinggi} keluhan yang perlu segera ditangani.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="5 Tanaman Paling Sering Dikeluhkan">
          {data.tren_tanaman.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada data.</p>
          ) : (
            <ul className="space-y-3">
              {data.tren_tanaman.map((t) => (
                <li key={t.nama}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{t.nama}</span>
                    <span className="text-gray-500">{t.jumlah}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-brand" style={{ width: (t.jumlah / maxTanaman) * 100 + '%' }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Sebaran Tingkat Urgensi">
          <ul className="space-y-3">
            {data.sebaran_urgensi.map((u) => (
              <li key={u.tingkat}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{u.tingkat}</span>
                  <span className="text-gray-500">{u.jumlah}</span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100">
                  <div className={'h-full rounded-full ' + warnaUrgensi[u.tingkat]} style={{ width: (u.jumlah / maxUrgensi) * 100 + '%' }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Pantauan Keluhan Petani">
         <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari keluhan, nama, atau email petani"
            className={inputCls}
          />
          <select value={urgensi} onChange={(e) => setUrgensi(e.target.value)} className={inputCls + ' sm:w-44'}>
            <option value="semua">Semua urgensi</option>
            <option value="Tinggi">Tinggi</option>
            <option value="Sedang">Sedang</option>
            <option value="Rendah">Rendah</option>
          </select>
        </div>

        {keluhan.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">Tidak ada keluhan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="text-xs uppercase text-gray-500">
                <tr>
                  <th className="pb-2 pr-4">Petani</th>
                  <th className="pb-2 pr-4">Tanaman</th>
                  <th className="pb-2 pr-4">Urgensi</th>
                  <th className="pb-2 pr-4">Tanggal</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {keluhan.map((k) => (
                  <tr key={k.id}>
                    <td className="py-2.5 pr-4">
                      <p className="font-medium">{k.petani?.nama}</p>
                      <p className="text-xs text-gray-500">{k.petani?.email}</p>
                    </td>
                    <td className="py-2.5 pr-4">{k.jenis_tanaman || '-'}</td>
                    <td className="py-2.5 pr-4"><UrgensiBadge urgensi={k.tingkat_urgensi} /></td>
                    <td className="py-2.5 pr-4">{formatTanggal(k.tanggal)}</td>
                    <td className="py-2.5 pr-4"><StatusBadge status={k.status} /></td>
                    <td className="py-2.5">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setDetail(k)}>Lihat Detail</Button>
                        <Button variant="outline" onClick={() => hapusKeluhan(k.id)}>Hapus</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {detail && (
        <Modal title="Detail Keluhan" onClose={() => setDetail(null)}>
          <p className="mb-4 text-xs text-gray-500">{detail.petani?.nama} · {formatTanggal(detail.tanggal)}</p>
          <div className="mb-4 rounded-lg bg-gray-50 p-4">
            <p className="mb-2 text-sm font-semibold">Isi Keluhan</p>
            <p className="whitespace-pre-line text-sm">{detail.teks_keluhan}</p>
          </div>
          <div className="rounded-lg bg-green-50 p-4">
            <p className="mb-2 text-sm font-semibold text-green-700">Jawaban AI</p>
            <div className="ai-content">
              <Markdown>{detail.hasil_analisis || 'Belum ada hasil analisis.'}</Markdown>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}