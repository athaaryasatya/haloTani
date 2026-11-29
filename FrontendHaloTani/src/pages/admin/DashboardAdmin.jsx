import { Card } from '../../components/ui.jsx';

export default function DashboardAdmin() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">Beranda Admin</h1>

      <Card title="Ringkasan">
        <p className="text-sm text-gray-500">Kartu statistik akan muncul di sini.</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="5 Tanaman Paling Sering Dikeluhkan">
          <p className="text-sm text-gray-500">Grafik tanaman akan muncul di sini.</p>
        </Card>
        <Card title="Sebaran Tingkat Urgensi">
          <p className="text-sm text-gray-500">Grafik urgensi akan muncul di sini.</p>
        </Card>
      </div>

      <Card title="Pantauan Keluhan Petani">
        <p className="text-sm text-gray-500">Tabel keluhan akan muncul di sini.</p>
      </Card>
    </div>
  );
}