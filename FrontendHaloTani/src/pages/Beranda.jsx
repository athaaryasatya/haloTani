import { useAuth } from '../context/AuthContext.jsx';
import Dashboard from './Dashboard.jsx';
import DashboardAdmin from './admin/DashboardAdmin.jsx';

export default function Beranda() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <DashboardAdmin />;
  return <Dashboard />;
}