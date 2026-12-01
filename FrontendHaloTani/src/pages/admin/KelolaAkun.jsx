import {Alert, Button, Card, Modal, Spinner, inputCls}from'../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatTanggal} from '../../lib/format.js';
import { api } from '../../lib/api.js';
import { useEffect, useState } from 'react';

export default function KelolaAkun() {
  const {user} = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sukses, setSukses] = useState("");
  const [hapus, setHapus] = useState(null);

  useEffect(() => {
    api.adminListPengguna({search})
      .then((hasil) => setData(hasil))
      .catch((error) => setError(error.message));
  }, [search]);

  const hapusAkun = () => {
    api.adminHapusPengguna(hapus.id)
      .then((hasil) => {
        setSukses(hasil.message);
        setError("");
        setHapus(null);
        return api.adminListPengguna({search});
      })
      .then((hasil) => setData(hasil))
      .catch((error) => {
        setError(error.message);
        setSukses("");
        setHapus(null);
      });
  };

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold">Kelola Akun</h1>
        <Alert>{error}</Alert>
        {!error && <Spinner />}
      </div>
    );
  }

  const summary = data.summary;
  const akun = data.data;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">Kelola Akun</h1>
      <Alert>{error}</Alert>
      <Alert type="success">{sukses}</Alert>

    
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Akun</p>
          <p className="mt-1 text-3xl font-bold text-brand">{summary.total}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Petani</p>
          <p className="mt-1 text-3xl font-bold text-brand">{summary.petani}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Admin</p>
          <p className="mt-1 text-3xl font-bold text-brand">{summary.admin}</p>
        </div>
      </div>

      <Card title="Daftar Akun">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, atau alamat"
          className={inputCls + ' mb-4'}
        />

        {akun.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">Tidak ada akun.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="text-xs uppercase text-gray-500">
                <tr>
                  <th className="pb-2 pr-4">Nama</th>
                  <th className="pb-2 pr-4">Peran</th>
                  <th className="pb-2 pr-4">Kontak</th>
                  <th className="pb-2 pr-4">Alamat</th>
                  <th className="pb-2 pr-4">Keluhan</th>
                  <th className="pb-2 pr-4">Terdaftar</th>
                  <th className="pb-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {akun.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-4">
                      <p className="font-medium">{a.nama}</p>
                      <p className="text-xs text-gray-500">{a.email}</p>
                    </td>
                    <td className="py-2.5 pr-4 capitalize">{a.role}</td>
                    <td className="py-2.5 pr-4">{a.kontak || '-'}</td>
                    <td className="py-2.5 pr-4">{a.alamat || '-'}</td>
                    <td className="py-2.5 pr-4">{a.keluhan_count}</td>
                    <td className="py-2.5 pr-4">{formatTanggal(a.created_at)}</td>
                    <td className="py-2.5 text-right">
                      <Button
                        variant="outline"
                        disabled={a.id === user?.id}
                        onClick={() => setHapus(a)}
                      >
                        Hapus
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {hapus && (
        <Modal title="Hapus Akun?" onClose={() => setHapus(null)}>
          <p className="text-sm text-gray-600">
            Akun <b>{hapus.nama}</b> ({hapus.email}) beserta {hapus.keluhan_count} keluhannya akan dihapus permanen.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setHapus(null)}>Batal</Button>
            <Button onClick={hapusAkun}>Hapus Akun</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}