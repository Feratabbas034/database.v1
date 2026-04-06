import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Key, 
  Database, 
  FileText, 
  Settings, 
  Users, 
  Terminal, 
  LogOut, 
  Menu, 
  X, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  ShieldCheck,
  Activity,
  Zap,
  Lock,
  Globe,
  Code,
  Eye,
  Download,
  Image as ImageIcon,
  Video,
  File,
  Search,
  Filter,
  UserPlus,
  UserMinus,
  Star
} from 'lucide-react';
import { cn } from './lib/utils';

// --- Types ---
interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

interface APIKey {
  id: string;
  name: string;
  key: string;
  createdAt: string;
  lastUsed: string;
}

interface DataEntry {
  id: string;
  type: 'text' | 'file';
  name: string;
  content: string;
  size: string;
  createdAt: string;
}

// --- Mock Data ---
const MOCK_USER: User = { id: '1', email: 'user@example.com', role: 'user' };
const ADMIN_USER: User = { id: 'admin', email: 'jokerowners', role: 'admin' };

// --- Components ---

const Sidebar = ({ user, onLogout, isOpen, setIsOpen }: { user: User; onLogout: () => void; isOpen: boolean; setIsOpen: (v: boolean) => void }) => {
  const location = useLocation();
  
  const links = [
    { name: 'Panel', path: '/', icon: LayoutDashboard },
    { name: 'API Anahtarları', path: '/keys', icon: Key },
    { name: 'Veri Gezgini', path: '/data', icon: Database },
    { name: 'Sohbet Demosu', path: '/chat-demo', icon: Zap },
    { name: 'Dokümantasyon', path: '/docs', icon: FileText },
    { name: 'Özellikler', path: '/settings', icon: Plus },
  ];

  if (user.role === 'admin') {
    links.push({ name: 'Yönetici Paneli', path: '/admin', icon: ShieldCheck });
  }

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <div className={cn(
        "w-64 bg-zinc-950 border-r border-zinc-800 h-screen flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Zap className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">JokerAPI</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-zinc-500 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                location.pathname === link.path 
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20" 
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              )}
            >
              <link.icon className={cn("w-5 h-5", location.pathname === link.path ? "text-white" : "text-zinc-500 group-hover:text-orange-400")} />
              <span className="font-medium">{link.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
              {user.email[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.email}</p>
              <p className="text-xs text-zinc-500 capitalize">{user.role === 'admin' ? 'Yönetici' : 'Kullanıcı'}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Çıkış Yap</span>
          </button>
        </div>
      </div>
    </>
  );
};

const Card = ({ children, title, subtitle, icon: Icon, className }: any) => (
  <div className={cn("bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 transition-all group", className)}>
    <div className="flex items-start justify-between mb-4">
      <div>
        {title && <h3 className="text-lg font-semibold text-white">{title}</h3>}
        {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className="p-2 bg-zinc-800 rounded-lg group-hover:bg-orange-500/10 group-hover:text-orange-500 transition-colors">
          <Icon className="w-5 h-5 text-zinc-400 group-hover:text-orange-500" />
        </div>
      )}
    </div>
    {children}
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/v1/stats', {
          headers: { 'x-api-key': 'jk_live_demo_123' }
        });
        const json = await res.json();
        if (json.success) setStats(json.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Panel Özeti</h1>
          <p className="text-zinc-500 mt-1">Gerçek zamanlı performans ve sistem durumu.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-zinc-300 font-medium">Sistem Çevrimiçi</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title={stats?.totalEntries || "0"} subtitle="Kayıtlı Veriler" icon={Database} />
        <Card title={stats?.totalKeys || "0"} subtitle="Aktif Anahtarlar" icon={Key} />
        <Card title={stats?.storageUsed || "0 KB"} subtitle="Kullanılan Depolama" icon={Globe} />
        <Card title="99.9%" subtitle="Çalışma Süresi" icon={Zap} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Son Aktiviteler" className="lg:col-span-2">
          <div className="space-y-4 mt-4">
            {stats?.logs?.length > 0 ? (
              stats.logs.slice(0, 5).map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center">
                      <Terminal className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{log.action}</p>
                      <p className="text-xs text-zinc-500">{log.details} • {new Date(log.timestamp).toLocaleTimeString('tr-TR')}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2 py-1 rounded border border-zinc-800 uppercase">BAŞARILI</span>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-zinc-600 italic">Henüz aktivite yok.</div>
            )}
          </div>
        </Card>
        
        <Card title="Hızlı İşlemler">
          <div className="space-y-3 mt-4">
            <Link to="/keys" className="w-full flex items-center justify-between p-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all font-medium shadow-lg shadow-orange-500/20">
              <span>Anahtarları Yönet</span>
              <Plus className="w-5 h-5" />
            </Link>
            <Link to="/docs" className="w-full flex items-center justify-between p-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-all font-medium border border-zinc-700">
              <span>Dokümantasyonu Gör</span>
              <Code className="w-5 h-5" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

const APIKeys = () => {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  const fetchKeys = async () => {
    try {
      const res = await fetch('/api/keys');
      const json = await res.json();
      if (json.success) setKeys(json.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const createKey = async () => {
    if (!newKeyName) return;
    setIsCreating(true);
    try {
      const res = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: newKeyName })
      });
      const json = await res.json();
      if (json.success) {
        setKeys([...keys, json.data]);
        setNewKeyName('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const deleteKey = async (id: string) => {
    if (!confirm('Bu API anahtarını silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch(`/api/keys/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setKeys(keys.filter(k => k.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Kopyalandı!');
  };

  const testKey = async (key: string) => {
    try {
      const res = await fetch('/api/v1/stats', {
        headers: { 'x-api-key': key }
      });
      const json = await res.json();
      if (json.success) {
        alert('Bağlantı Başarılı! API anahtarı aktif.');
        fetchKeys(); // Refresh to show last used
      } else {
        alert('Bağlantı Başarısız: ' + (json.error || 'Bilinmeyen hata'));
      }
    } catch (err) {
      alert('Bağlantı Hatası: Sunucuya ulaşılamadı.');
    }
  };

  const copySDK = (key: string) => {
    const sdkCode = `// JokerAPI SDK Örneği
const JokerAPI = {
  apiKey: '${key}',
  baseUrl: '${window.location.origin}/api/v1',
  
  async store(type, name, content) {
    const res = await fetch(\`\${this.baseUrl}/store\`, {
      method: 'POST',
      headers: { 
        'content-type': 'application/json',
        'x-api-key': this.apiKey
      },
      body: JSON.stringify({ type, name, content })
    });
    return res.json();
  },
  
  async getEntries() {
    const res = await fetch(\`\${this.baseUrl}/entries\`, {
      headers: { 'x-api-key': this.apiKey }
    });
    return res.json();
  }
};

// Kullanım:
// JokerAPI.store('text', 'Merhaba', 'Dünya').then(console.log);`;
    copyToClipboard(sdkCode);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">API Anahtarları</h1>
          <p className="text-zinc-500 mt-1">Veritabanı API'nize erişimi yönetin.</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Anahtar İsmi..." 
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
          />
          <button 
            onClick={createKey}
            disabled={isCreating || !newKeyName}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all font-medium shadow-lg shadow-orange-500/20 disabled:opacity-50"
          >
            <Plus className="w-5 h-5" />
            <span>{isCreating ? 'Oluşturuluyor...' : 'Anahtar Oluştur'}</span>
          </button>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead>
            <tr className="border-bottom border-zinc-800 bg-zinc-900/80">
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">İsim</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Anahtar</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Oluşturulma</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Son Kullanım</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-zinc-500">Yükleniyor...</td>
              </tr>
            ) : keys.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-zinc-500">Henüz anahtar oluşturulmamış.</td>
              </tr>
            ) : keys.map((key) => (
              <tr key={key.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-white">{key.name}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono text-zinc-400 bg-zinc-950 px-2 py-1 rounded border border-zinc-800">{key.key}</code>
                    <button 
                      onClick={() => copyToClipboard(key.key)}
                      className="text-zinc-500 hover:text-white transition-colors"
                      title="Anahtarı Kopyala"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-400">{new Date(key.createdAt).toLocaleDateString('tr-TR')}</td>
                <td className="px-6 py-4 text-sm text-zinc-400">
                  {key.lastUsed === 'Hiç' ? 'Hiç' : new Date(key.lastUsed).toLocaleString('tr-TR')}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => testKey(key.key)}
                      className="p-2 text-zinc-500 hover:text-green-400 transition-colors"
                      title="Bağlantıyı Test Et"
                    >
                      <Activity className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => copySDK(key.key)}
                      className="p-2 text-zinc-500 hover:text-orange-400 transition-colors"
                      title="SDK Kodunu Kopyala"
                    >
                      <Zap className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => deleteKey(key.id)}
                      className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                      title="Anahtarı Sil"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Login = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const json = await res.json();
      if (json.success) {
        onLogin(json.user);
      } else {
        setError(json.error || 'Geçersiz bilgiler');
      }
    } catch (err) {
      setError('Bağlantı hatası. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/40 mx-auto mb-6">
            <Zap className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">JokerAPI'ye Hoş Geldiniz</h2>
          <p className="text-zinc-500 mt-2">API'nizi yönetmek için giriş yapın.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl space-y-6 shadow-2xl">
          {error && (
            <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-xl text-red-400 text-sm font-medium">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Kullanıcı Adı</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition-all"
              placeholder="Kullanıcı adınızı girin"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Şifre</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition-all"
              placeholder="Şifrenizi girin"
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
          >
            {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children }: any) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl"
        >
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg transition-colors">
              <X className="w-5 h-5 text-zinc-400" />
            </button>
          </div>
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const DataExplorer = () => {
  const [entries, setEntries] = useState<DataEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewEntry, setPreviewEntry] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchEntries = async () => {
    try {
      const res = await fetch('/api/v1/entries', {
        headers: { 'x-api-key': 'jk_live_demo_123' }
      });
      const json = await res.json();
      if (json.success) setEntries(json.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const filteredEntries = entries.filter(entry => 
    entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deleteEntry = async (id: string) => {
    if (!confirm('Bu veriyi silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch(`/api/v1/entries/${id}`, {
        method: 'DELETE',
        headers: { 'x-api-key': 'jk_live_demo_123' }
      });
      const json = await res.json();
      if (json.success) fetchEntries();
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'text': return FileText;
      case 'image': return ImageIcon;
      case 'video': return Video;
      default: return File;
    }
  };

  const handleDownload = (entry: any) => {
    const blob = new Blob([entry.content], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = entry.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Veri Gezgini</h1>
          <p className="text-zinc-500 mt-1">Saklanan verilerinizi tarayın ve yönetin.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Veri ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 pl-10 text-sm text-white focus:outline-none focus:border-orange-500 sm:w-64"
            />
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <button onClick={fetchEntries} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-all font-medium border border-zinc-700 text-sm">
            Yenile
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-zinc-500">Veriler yükleniyor...</div>
      ) : filteredEntries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEntries.map((entry) => {
            const Icon = getIcon(entry.type);
            return (
              <Card key={entry.id} className="relative group overflow-hidden">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center text-orange-500">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold truncate">{entry.name}</h3>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest">{entry.type} • {entry.size}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-6">
                  <button 
                    onClick={() => setPreviewEntry(entry)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm font-medium transition-all"
                  >
                    <Eye className="w-4 h-4" />
                    Önizle
                  </button>
                  <button 
                    onClick={() => handleDownload(entry)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 rounded-lg text-sm font-medium transition-all"
                  >
                    <Download className="w-4 h-4" />
                    İndir
                  </button>
                  <button 
                    onClick={() => deleteEntry(entry.id)}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[10px] text-zinc-600 mt-4 text-right">{new Date(entry.createdAt).toLocaleString('tr-TR')}</p>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800 border-dashed rounded-3xl">
          <Database className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-zinc-400">Henüz hiç veri kaydedilmemiş.</h3>
          <p className="text-sm text-zinc-600 mt-1">API üzerinden veri göndererek başlayın.</p>
        </div>
      )}

      <Modal 
        isOpen={!!previewEntry} 
        onClose={() => setPreviewEntry(null)} 
        title={previewEntry?.name || "Önizleme"}
      >
        {previewEntry?.type === 'text' && (
          <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-zinc-300 font-mono text-sm overflow-x-auto whitespace-pre-wrap">
            {previewEntry.content}
          </pre>
        )}
        {previewEntry?.type === 'image' && (
          <img src={previewEntry.content} alt={previewEntry.name} className="w-full rounded-xl shadow-2xl" />
        )}
        {previewEntry?.type === 'video' && (
          <video src={previewEntry.content} controls className="w-full rounded-xl shadow-2xl" />
        )}
        {previewEntry?.type === 'file' && (
          <div className="p-10 text-center">
            <File className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-400">Bu dosya tipi için önizleme desteklenmiyor.</p>
            <button 
              onClick={() => handleDownload(previewEntry)}
              className="mt-6 px-6 py-3 bg-orange-500 text-white rounded-xl font-bold"
            >
              Dosyayı İndir
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

const Documentation = () => {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [selectedKey, setSelectedKey] = useState('');
  const [consoleResponse, setConsoleResponse] = useState<any>(null);
  const [isConsoleLoading, setIsConsoleLoading] = useState(false);

  const runTest = async (endpoint: string, method: string, body: any) => {
    setIsConsoleLoading(true);
    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': selectedKey || 'jk_live_demo_123'
        },
        body: method !== 'GET' ? JSON.stringify(body) : undefined
      });
      const json = await res.json();
      setConsoleResponse(json);
      if (endpoint.includes('/tts') && json.audio) {
        const audio = new Audio(`data:audio/wav;base64,${json.audio}`);
        audio.play();
      }
    } catch (err) {
      setConsoleResponse({ error: 'Bağlantı hatası' });
    } finally {
      setIsConsoleLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/keys')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data.length > 0) {
          setKeys(json.data);
          setSelectedKey(json.data[0].key);
        }
      });
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Kopyalandı!');
  };

  const sdkCode = `// JokerAPI JavaScript SDK
const JokerAPI = {
  apiKey: '${selectedKey || 'SİZİN_ANAHTARINIZ'}',
  baseUrl: '${window.location.origin}/api/v1',
  
  async store(type, name, content) {
    const res = await fetch(\`\${this.baseUrl}/store\`, {
      method: 'POST',
      headers: { 
        'content-type': 'application/json',
        'x-api-key': this.apiKey
      },
      body: JSON.stringify({ type, name, content })
    });
    return res.json();
  },
  
  async getEntries() {
    const res = await fetch(\`\${this.baseUrl}/entries\`, {
      headers: { 'x-api-key': this.apiKey }
    });
    return res.json();
  },

  async tts(text, voice = 'Kore') {
    const res = await fetch(\`\${this.baseUrl}/tts\`, {
      method: 'POST',
      headers: { 
        'content-type': 'application/json',
        'x-api-key': this.apiKey
      },
      body: JSON.stringify({ text, voice })
    });
    const json = await res.json();
    if (json.audio) {
      const audio = new Audio(\`data:audio/wav;base64,\${json.audio}\`);
      audio.play();
    }
    return json;
  }
};`;

  const curlCode = `curl -X POST ${window.location.origin}/api/v1/store \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${selectedKey || 'SİZİN_ANAHTARINIZ'}" \\
  -d '{"type": "text", "name": "test", "content": "Merhaba Dünya"}'`;

  const pythonCode = `import requests

url = "${window.location.origin}/api/v1/store"
headers = {
    "Content-Type": "application/json",
    "x-api-key": "${selectedKey || 'SİZİN_ANAHTARINIZ'}"
}
data = {
    "type": "text",
    "name": "test",
    "content": "Merhaba Dünya"
}

response = requests.post(url, json=data, headers=headers)
print(response.json())`;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">API Dokümantasyonu</h1>
          <p className="text-zinc-500 mt-1">JokerAPI'yi projelerinize nasıl entegre edeceğinizi öğrenin.</p>
        </div>
        {keys.length > 0 && (
          <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 p-2 rounded-xl">
            <span className="text-xs font-bold text-zinc-500 uppercase ml-2">Aktif Anahtar:</span>
            <select 
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="bg-transparent text-sm text-orange-500 font-mono focus:outline-none cursor-pointer"
            >
              {keys.map(k => <option key={k.id} value={k.key}>{k.name}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Hızlı Başlangıç (SDK)">
          <div className="flex items-center gap-2 mb-4">
            <button className="px-3 py-1 bg-orange-500 text-white text-xs font-bold rounded-lg">JavaScript</button>
            <button onClick={() => copyToClipboard(pythonCode)} className="px-3 py-1 bg-zinc-800 text-zinc-400 text-xs font-bold rounded-lg hover:text-white transition-all">Python</button>
            <button onClick={() => copyToClipboard(curlCode)} className="px-3 py-1 bg-zinc-800 text-zinc-400 text-xs font-bold rounded-lg hover:text-white transition-all">cURL</button>
          </div>
          <p className="text-zinc-400 text-sm mb-4">Bu kodu kopyalayıp projenize yapıştırın. API anahtarınız otomatik olarak eklenmiştir.</p>
          <div className="relative group">
            <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-[10px] sm:text-xs text-orange-400 overflow-x-auto max-h-[300px]">
              {sdkCode}
            </pre>
            <button 
              onClick={() => copyToClipboard(sdkCode)}
              className="absolute top-3 right-3 p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all border border-zinc-800"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </Card>

        <Card title="Canlı API Konsolu">
          <p className="text-zinc-400 text-sm mb-4">API'yi doğrudan buradan test edin. (Anahtarınız otomatik kullanılır)</p>
          <div className="space-y-3">
            <div className="flex gap-2">
              <button 
                onClick={() => runTest('/api/v1/stats', 'GET', null)}
                className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-xs font-bold rounded-lg hover:bg-zinc-700 transition-all"
              >
                GET /stats
              </button>
              <button 
                onClick={() => runTest('/api/v1/entries', 'GET', null)}
                className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-xs font-bold rounded-lg hover:bg-zinc-700 transition-all"
              >
                GET /entries
              </button>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => runTest('/api/v1/store', 'POST', { type: 'text', name: 'test', content: 'Merhaba!' })}
                className="flex-1 py-2 bg-orange-500/10 text-orange-500 text-xs font-bold rounded-lg hover:bg-orange-500 hover:text-white transition-all"
              >
                POST /store (Test)
              </button>
              <button 
                onClick={() => runTest('/api/v1/tts', 'POST', { text: 'Joker API sistemine hoş geldiniz!' })}
                className="flex-1 py-2 bg-green-500/10 text-green-500 text-xs font-bold rounded-lg hover:bg-green-500 hover:text-white transition-all"
              >
                POST /tts (Sesli)
              </button>
            </div>
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Yanıt</span>
                {consoleResponse && (
                  <button onClick={() => setConsoleResponse(null)} className="text-[10px] text-zinc-500 hover:text-white">Temizle</button>
                )}
              </div>
              <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-[10px] text-green-400 overflow-x-auto min-h-[100px] max-h-[200px]">
                {isConsoleLoading ? 'İşleniyor...' : (consoleResponse ? JSON.stringify(consoleResponse, null, 2) : '// Yanıt burada görünecek')}
              </pre>
            </div>
          </div>
        </Card>

        <Card title="Kullanım Senaryoları">
          <div className="space-y-6">
            <div>
              <h3 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                Sohbet Sitesi (Chat App)
              </h3>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Mesajları depolamak için <code className="text-orange-400">/store</code> endpoint'ini kullanın. 
                <br/><br/>
                <strong>Örnek:</strong> <br/>
                <code className="text-zinc-400 text-[10px]">store("chat", "room_1", {`{ user: "Ali", msg: "Selam" }`})</code>
                <br/><br/>
                Daha sonra <code className="text-orange-400">/entries</code> ile tüm mesajları çekip filtreleyebilirsiniz.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Metin Okuma (TTS) Entegrasyonu
              </h3>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Uygulamanızdaki metinleri seslendirmek için <code className="text-orange-400">/tts</code> endpoint'ini kullanın. 
                Gelen Base64 verisini doğrudan Audio nesnesi ile oynatabilirsiniz.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                Veri Depolama (JSON Storage)
              </h3>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Kullanıcı ayarları, oyun skorları veya blog içerikleri gibi her türlü JSON verisini 
                JokerAPI üzerinde güvenle saklayabilirsiniz.
              </p>
            </div>
          </div>
        </Card>

        <Card title="API Limitleri & Güvenlik">
          <div className="space-y-4">
            <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-900">
              <span className="text-[10px] font-bold text-zinc-600 uppercase">Hız Sınırı</span>
              <p className="text-zinc-400 text-xs mt-1">Dakikada 60 istek (Ücretsiz plan için).</p>
            </div>
            <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-900">
              <span className="text-[10px] font-bold text-zinc-600 uppercase">Veri Boyutu</span>
              <p className="text-zinc-400 text-xs mt-1">İstek başına maksimum 5MB veri gönderilebilir.</p>
            </div>
            <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-900">
              <span className="text-[10px] font-bold text-zinc-600 uppercase">Güvenlik</span>
              <p className="text-zinc-400 text-xs mt-1">API anahtarınızı asla istemci tarafında (client-side) açıkta bırakmayın. Proxy kullanmanız önerilir.</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Kimlik Doğrulama">
          <p className="text-zinc-400 text-sm mb-4">Tüm istekler `x-api-key` başlığını içermelidir.</p>
          <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-orange-400 overflow-x-auto">
{`headers: {
  'x-api-key': '${selectedKey || 'SİZİN_ANAHTARINIZ'}',
  'Content-Type': 'application/json'
}`}
          </pre>
        </Card>

        <Card title="Veri Saklama (Store)">
          <p className="text-zinc-400 text-sm mb-4">Metin, görsel veya video saklayın.</p>
          <pre className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-green-400 overflow-x-auto">
{`POST /api/v1/store
{
  "type": "text", // "image", "video", "file"
  "name": "notlar.txt",
  "content": "Veri içeriği veya Base64"
}`}
          </pre>
        </Card>
      </div>

      <Card title="Gelişmiş Kullanım Rehberi">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
          <div className="space-y-4">
            <h4 className="text-white font-bold flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-orange-500" />
              Görsel ve Video Saklama
            </h4>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Görselleri ve videoları saklamak için veriyi **Base64** formatına çevirip `content` alanına göndermelisiniz. 
              JokerAPI bu veriyi otomatik olarak tanır ve Veri Gezgini'nde önizleme imkanı sunar.
            </p>
            <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl">
              <p className="text-xs text-orange-500 font-medium">İpucu: Büyük dosyalar için `limit: 50mb` sınırı bulunmaktadır.</p>
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              Güvenlik ve Performans
            </h4>
            <p className="text-sm text-zinc-400 leading-relaxed">
              API anahtarlarınızı asla istemci tarafında (frontend) açık bir şekilde paylaşmayın. 
              Sunucu tarafında (backend) kullanarak anahtarlarınızı gizli tutun.
            </p>
            <ul className="text-xs text-zinc-500 space-y-2 list-disc pl-4">
              <li>Anahtarlarınızı düzenli olarak yenileyin.</li>
              <li>Her proje için ayrı bir anahtar kullanın.</li>
              <li>Hatalı isteklerde 401 (Unauthorized) yanıtı alırsınız.</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

const Features = () => (
  <div className="space-y-8">
    <div>
      <h1 className="text-3xl font-bold text-white tracking-tight">Gelecek Özellikler</h1>
      <p className="text-zinc-500 mt-1">Platformumuzu geliştirmek için planladığımız 50+ yenilik.</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[
        { title: 'Dosya Sıkıştırma', desc: 'Yüklenen verileri otomatik sıkıştırarak yer tasarrufu sağlar.', icon: Zap },
        { title: 'CDN Entegrasyonu', desc: 'Görsel ve videoları küresel ağ üzerinden ışık hızında sunar.', icon: Globe },
        { title: 'Webhooks', desc: 'Veri değiştiğinde sistemlerinize anlık bildirim gönderir.', icon: Activity },
        { title: 'SDK Desteği', desc: 'Python, Go ve Java için resmi kütüphaneler.', icon: Code },
        { title: 'Gelişmiş Analiz', desc: 'Hangi anahtarın ne kadar trafik oluşturduğunu görün.', icon: LayoutDashboard },
        { title: 'Takım Çalışması', desc: 'Projelerinize iş arkadaşlarınızı davet edin.', icon: Users },
        { title: 'Özel Domain', desc: 'API endpointlerini kendi alan adınızda çalıştırın.', icon: Globe },
        { title: 'Versiyonlama', desc: 'Verilerinizin geçmiş sürümlerine tek tıkla dönün.', icon: Database },
        { title: 'SQL Desteği', desc: 'JSON verileriniz üzerinde SQL sorguları çalıştırın.', icon: Terminal },
        { title: 'Anlık Chat SDK', desc: 'Kendi uygulamanıza saniyeler içinde sohbet ekleyin.', icon: Zap },
        { title: 'Görsel İşleme', desc: 'Yüklenen resimleri API üzerinden boyutlandırın.', icon: ImageIcon },
        { title: 'Video Transcoding', desc: 'Videoları farklı formatlara otomatik dönüştürün.', icon: Video },
        { title: 'IP Kısıtlama', desc: 'API anahtarlarını sadece belirli IP adreslerine kilitleyin.', icon: ShieldCheck },
        { title: 'Kullanım Limitleri', desc: 'Kullanıcı bazlı günlük/aylık kota tanımlayın.', icon: Activity },
        { title: 'Otomatik Yedekleme', desc: 'Verileriniz her gün farklı bölgelere yedeklenir.', icon: Lock },
        { title: 'GraphQL API', desc: 'Daha esnek veri çekme işlemleri için GraphQL desteği.', icon: Code },
        { title: 'Mobil Uygulama', desc: 'Dashboard\'u cebinizden yönetmek için iOS/Android uygulaması.', icon: Settings },
        { title: 'Dark/Light Tema', desc: 'Arayüzü kendi zevkinize göre özelleştirin.', icon: Zap },
      ].map((f, i) => (
        <Card key={i} title={f.title} subtitle={f.desc} icon={f.icon} />
      ))}
    </div>
  </div>
);

const ChatDemo = () => {
  const [messages, setMessages] = useState<{id: string, text: string, sender: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/v1/entries', {
        headers: { 'x-api-key': 'jk_live_demo_123' }
      });
      const json = await res.json();
      if (json.success) {
        setMessages(json.data.filter((e: any) => e.name === 'chat_demo').map((e: any) => ({
          id: e.id,
          text: e.content,
          sender: 'Kullanıcı'
        })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    try {
      await fetch('/api/v1/store', {
        method: 'POST',
        headers: { 
          'x-api-key': 'jk_live_demo_123',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          type: 'text',
          name: 'chat_demo',
          content: input
        })
      });
      setInput('');
      fetchMessages();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Sohbet Demosu</h1>
        <p className="text-zinc-500 mt-1">Bu sohbet, mesajları saklamak için JokerAPI'yi kullanır.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col h-[500px] md:h-[600px] shadow-2xl">
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-600 italic">
              Henüz mesaj yok. Sohbeti başlatın!
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={msg.id} 
                className="flex flex-col items-end"
              >
                <div className="bg-orange-500 text-white px-4 py-2 rounded-2xl rounded-tr-none max-w-[85%] shadow-lg shadow-orange-500/20 break-words">
                  {msg.text}
                </div>
                <span className="text-[10px] text-zinc-600 mt-1 uppercase font-bold tracking-widest">{msg.sender}</span>
              </motion.div>
            ))
          )}
        </div>
        <form onSubmit={sendMessage} className="p-4 bg-zinc-950 border-t border-zinc-800 flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mesajınızı yazın..." 
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500 text-sm"
          />
          <button 
            disabled={loading}
            className="px-4 py-2 bg-orange-500 text-white rounded-xl font-bold disabled:opacity-50"
          >
            Gönder
          </button>
        </form>
      </div>
    </div>
  );
};

const AdminPanel = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', password: '', role: 'user', plan: 'Ücretsiz' });

  const clearLogs = async () => {
    if (!confirm('Tüm logları silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch('/api/admin/logs/clear', { 
        method: 'DELETE',
        headers: { 'x-api-key': 'jk_live_demo_123' }
      });
      const json = await res.json();
      if (json.success) {
        setStats((prev: any) => ({ ...prev, logs: [] }));
        alert('Loglar temizlendi.');
      }
    } catch (err) {
      alert('Hata oluştu.');
    }
  };

  const fetchData = async () => {
    try {
      const statsRes = await fetch('/api/v1/stats', { headers: { 'x-api-key': 'jk_live_demo_123' } });
      const statsJson = await statsRes.json();
      if (statsJson.success) setStats(statsJson.data);

      const usersRes = await fetch('/api/admin/users', { headers: { 'x-api-key': 'jk_live_demo_123' } });
      const usersJson = await usersRes.json();
      if (usersJson.success) setUsers(usersJson.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': 'jk_live_demo_123' },
        body: JSON.stringify(newUser)
      });
      const json = await res.json();
      if (json.success) {
        setUsers([...users, json.data]);
        setIsAddUserModalOpen(false);
        setNewUser({ email: '', password: '', role: 'user', plan: 'Ücretsiz' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Bu kullanıcıyı silmek istediğinizden emin misiniz?')) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'x-api-key': 'jk_live_demo_123' }
      });
      const json = await res.json();
      if (json.success) {
        setUsers(users.filter(u => u.id !== id));
      } else {
        alert(json.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleRole = async (user: any) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (newRole === 'user' && user.email === 'jokerowners') {
      alert('Ana yönetici rolü değiştirilemez!');
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', 'x-api-key': 'jk_live_demo_123' },
        body: JSON.stringify({ role: newRole })
      });
      const json = await res.json();
      if (json.success) {
        setUsers(users.map(u => u.id === user.id ? { ...u, role: newRole } : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const togglePremium = async (user: any) => {
    const newPlan = user.plan === 'Premium' ? 'Ücretsiz' : 'Premium';
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', 'x-api-key': 'jk_live_demo_123' },
        body: JSON.stringify({ plan: newPlan })
      });
      const json = await res.json();
      if (json.success) {
        setUsers(users.map(u => u.id === user.id ? { ...u, plan: newPlan } : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Yönetici Kontrol Merkezi</h1>
          <p className="text-zinc-500 mt-1">Küresel sistem yönetimi ve kullanıcı denetimi.</p>
        </div>
        <button 
          onClick={() => setIsAddUserModalOpen(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all font-medium shadow-lg shadow-orange-500/20"
        >
          <UserPlus className="w-5 h-5" />
          <span>Yeni Üye Ekle</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card title={users.length.toString()} subtitle="Kayıtlı Üye" icon={Users} />
        <Card title={stats?.storageUsed || "0 KB"} subtitle="Küresel Depolama" icon={Database} />
        <Card title="12%" subtitle="Sistem Yükü (CPU)" icon={Activity} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Kullanıcı Yönetimi">
          <div className="space-y-4 mt-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {users.map((u) => (
              <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-500 font-bold">
                    {u.email[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{u.email}</p>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded",
                        u.plan === 'Premium' ? "bg-yellow-500/10 text-yellow-500" : "bg-zinc-500/10 text-zinc-500"
                      )}>
                        {u.plan}
                      </span>
                      <span className="text-[10px] text-zinc-600">{new Date(u.createdAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <button 
                    onClick={() => toggleRole(u)}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      u.role === 'admin' ? "text-orange-500 bg-orange-500/10" : "text-zinc-500 hover:text-orange-500 hover:bg-orange-500/10"
                    )}
                    title={u.role === 'admin' ? "Yönetici Yetkisini Al" : "Yönetici Yap"}
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => togglePremium(u)}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      u.plan === 'Premium' ? "text-yellow-500 bg-yellow-500/10" : "text-zinc-500 hover:text-yellow-500 hover:bg-yellow-500/10"
                    )}
                    title={u.plan === 'Premium' ? "Premium'ı Al" : "Premium Ver"}
                  >
                    <Star className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(u.id)}
                    className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                    title="Kullanıcıyı Sil"
                  >
                    <UserMinus className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-all">
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Sistem Günlükleri (Logs)">
          <div className="flex justify-between items-center mb-4">
            <p className="text-zinc-500 text-sm">Sistem işlem kayıtları.</p>
            <button 
              onClick={clearLogs}
              className="px-3 py-1 bg-red-500/10 text-red-500 text-xs font-bold rounded-lg hover:bg-red-500 hover:text-white transition-all"
            >
              Logları Temizle
            </button>
          </div>
          <div className="space-y-3 mt-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {stats?.logs?.length > 0 ? (
              stats.logs.map((log: any) => (
                <div key={log.id} className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-orange-500 uppercase">{log.action}</span>
                    <span className="text-zinc-600">{new Date(log.timestamp).toLocaleString('tr-TR')}</span>
                  </div>
                  <p className="text-zinc-400">{log.details}</p>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-zinc-600 italic">Günlük kaydı bulunamadı.</div>
            )}
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={isAddUserModalOpen} 
        onClose={() => setIsAddUserModalOpen(false)} 
        title="Yeni Kullanıcı Ekle"
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">E-posta / Kullanıcı Adı</label>
            <input 
              type="text" 
              required
              value={newUser.email}
              onChange={(e) => setNewUser({...newUser, email: e.target.value})}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">Şifre</label>
            <input 
              type="password" 
              required
              value={newUser.password}
              onChange={(e) => setNewUser({...newUser, password: e.target.value})}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Rol</label>
              <select 
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="user">Kullanıcı</option>
                <option value="admin">Yönetici</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Plan</label>
              <select 
                value={newUser.plan}
                onChange={(e) => setNewUser({...newUser, plan: e.target.value})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="Ücretsiz">Ücretsiz</option>
                <option value="Premium">Premium</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
          </div>
          <button 
            type="submit"
            className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold mt-4 shadow-lg shadow-orange-500/20"
          >
            Kullanıcıyı Kaydet
          </button>
        </form>
      </Modal>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('joker_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('joker_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('joker_user');
  };

  if (loading) return null;

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row">
        <Sidebar user={user} onLogout={handleLogout} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
          <header className="lg:hidden h-16 border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <Zap className="text-orange-500 w-6 h-6" />
              <span className="font-bold text-white">JokerAPI</span>
            </div>
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-zinc-400 hover:text-white">
              <Menu className="w-6 h-6" />
            </button>
          </header>

          <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full lg:ml-64">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/keys" element={<APIKeys />} />
                <Route path="/data" element={<DataExplorer />} />
                <Route path="/docs" element={<Documentation />} />
                <Route path="/settings" element={<Features />} />
                <Route path="/admin" element={user.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />} />
                <Route path="/chat-demo" element={<ChatDemo />} />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </Router>
  );
}
