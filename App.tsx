
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  LogOut, 
  TrendingUp, 
  AlertTriangle,
  Plus,
  Search,
  ChevronDown
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Role, User, Part, Sale, PartnerConfig, CATEGORIES } from './types';
import { USERS, INITIAL_PARTNERS } from './constants';
import { dataService } from './services/dataService';

// Helper Components
const StatCard = ({ title, value, icon: Icon, color }: { title: string, value: string, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
    <div>
      <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
    </div>
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'inventory' | 'sales' | 'partners'>('dashboard');
  const [parts, setParts] = useState<Part[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [partners] = useState<PartnerConfig[]>(INITIAL_PARTNERS);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [showAddPart, setShowAddPart] = useState(false);
  const [newPart, setNewPart] = useState<Partial<Part>>({
    category: CATEGORIES[0],
    partnerId: INITIAL_PARTNERS[0].id
  });

  const [showAddSale, setShowAddSale] = useState(false);
  const [newSale, setNewSale] = useState<Partial<Sale>>({});

  useEffect(() => {
    setParts(dataService.getParts());
    setSales(dataService.getSales());
  }, []);

  const handleLogin = (username: string) => {
    const user = USERS.find(u => u.username === username);
    if (user) setCurrentUser(user);
    else alert('Login xato!');
  };

  const handleLogout = () => setCurrentUser(null);

  const addPart = () => {
    if (!newPart.name || !newPart.quantity || !newPart.costPrice || !newPart.salePrice) return;
    const part: Part = {
      id: Date.now().toString(),
      name: newPart.name,
      category: newPart.category || CATEGORIES[0],
      quantity: Number(newPart.quantity),
      costPrice: Number(newPart.costPrice),
      salePrice: Number(newPart.salePrice),
      addedDate: new Date().toISOString(),
      partnerId: newPart.partnerId || INITIAL_PARTNERS[0].id
    };
    const updated = [...parts, part];
    setParts(updated);
    dataService.saveParts(updated);
    setShowAddPart(false);
    setNewPart({ category: CATEGORIES[0], partnerId: INITIAL_PARTNERS[0].id });
  };

  const addSale = () => {
    const part = parts.find(p => p.id === newSale.partId);
    if (!part || !newSale.quantity || Number(newSale.quantity) > part.quantity) {
      alert("Omborda yetarli mahsulot yo'q yoki noto'g'ri tanlov!");
      return;
    }

    const qty = Number(newSale.quantity);
    const sale: Sale = {
      id: Date.now().toString(),
      partId: part.id,
      partName: part.name,
      quantity: qty,
      salePrice: part.salePrice,
      totalAmount: qty * part.salePrice,
      costPrice: part.costPrice,
      profit: (part.salePrice - part.costPrice) * qty,
      date: new Date().toISOString()
    };

    const updatedParts = parts.map(p => 
      p.id === part.id ? { ...p, quantity: p.quantity - qty } : p
    );
    const updatedSales = [...sales, sale];

    setParts(updatedParts);
    setSales(updatedSales);
    dataService.saveParts(updatedParts);
    dataService.saveSales(updatedSales);
    setShowAddSale(false);
    setNewSale({});
  };

  // Calculations
  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((acc, s) => acc + s.totalAmount, 0);
    const totalProfit = sales.reduce((acc, s) => acc + s.profit, 0);
    const inventoryValue = parts.reduce((acc, p) => acc + (p.quantity * p.costPrice), 0);
    const lowStockCount = parts.filter(p => p.quantity < 5).length;

    return { totalRevenue, totalProfit, inventoryValue, lowStockCount };
  }, [sales, parts]);

  const partnerProfits = useMemo(() => {
    return partners.map(p => ({
      name: p.name,
      value: (stats.totalProfit * p.sharePercentage) / 100
    }));
  }, [stats.totalProfit, partners]);

  const salesData = useMemo(() => {
    // Last 7 days aggregation
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return days.map(day => ({
      name: day.split('-').slice(1).join('/'),
      amount: sales
        .filter(s => s.date.startsWith(day))
        .reduce((acc, s) => acc + s.totalAmount, 0)
    }));
  }, [sales]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-blue-600 p-4 rounded-2xl mb-4">
              <Package size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 text-center">AutoParts Pro</h1>
            <p className="text-slate-500">Tizimga kirish</p>
          </div>
          <div className="space-y-4">
            {USERS.map(user => (
              <button
                key={user.id}
                onClick={() => handleLogin(user.username)}
                className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all group"
              >
                <div className="text-left">
                  <p className="font-semibold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{user.role}</p>
                </div>
                <div className="bg-white p-2 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Plus size={20} />
                </div>
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-slate-400 mt-8">Barcha huquqlar himoyalangan &copy; 2025</p>
        </div>
      </div>
    );
  }

  const isSeller = currentUser.role === Role.SELLER;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white fixed h-full hidden lg:flex flex-col z-50">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Package size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight">AutoParts</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Panel</span>
          </button>
          <button 
            onClick={() => setView('inventory')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'inventory' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Package size={20} />
            <span className="font-medium">Ombor</span>
          </button>
          <button 
            onClick={() => setView('sales')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'sales' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <ShoppingCart size={20} />
            <span className="font-medium">Sotuvlar</span>
          </button>
          {!isSeller && (
            <button 
              onClick={() => setView('partners')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'partners' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              <Users size={20} />
              <span className="font-medium">Hamkorlar</span>
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 p-2">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-blue-400">
              {currentUser.name[0]}
            </div>
            <div>
              <p className="text-sm font-semibold truncate w-32">{currentUser.name}</p>
              <p className="text-xs text-slate-500 uppercase">{currentUser.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              {view === 'dashboard' && 'Boshqaruv Paneli'}
              {view === 'inventory' && 'Ombor Holati'}
              {view === 'sales' && 'Sotuvlar Tarixi'}
              {view === 'partners' && 'Hamkorlik Hisoboti'}
            </h2>
            <p className="text-slate-500">Xush kelibsiz, {currentUser.name}!</p>
          </div>
          
          <div className="flex gap-3">
            {isSeller && (
              <>
                <button 
                  onClick={() => setShowAddPart(true)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all font-medium shadow-sm"
                >
                  <Plus size={18} />
                  <span>Kirim qilish</span>
                </button>
                <button 
                  onClick={() => setShowAddSale(true)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-medium shadow-sm"
                >
                  <ShoppingCart size={18} />
                  <span>Sotuv qilish</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Dashboard View */}
        {view === 'dashboard' && (
          <div className="space-y-8">
            {/* Stat Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                title="Umumiy Sotuv" 
                value={`${stats.totalRevenue.toLocaleString()} so'm`} 
                icon={TrendingUp} 
                color="bg-emerald-500" 
              />
              <StatCard 
                title="Sof Foyda" 
                value={`${stats.totalProfit.toLocaleString()} so'm`} 
                icon={TrendingUp} 
                color="bg-blue-500" 
              />
              <StatCard 
                title="Ombor Qiymati" 
                value={`${stats.inventoryValue.toLocaleString()} so'm`} 
                icon={Package} 
                color="bg-amber-500" 
              />
              <StatCard 
                title="Kam qolgan" 
                value={`${stats.lowStockCount} dona`} 
                icon={AlertTriangle} 
                color="bg-rose-500" 
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h4 className="text-lg font-bold text-slate-900 mb-6">Oxirgi 7 kunlik sotuvlar</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                        cursor={{fill: '#f8fafc'}}
                      />
                      <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h4 className="text-lg font-bold text-slate-900 mb-6">Foyda taqsimoti</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={partnerProfits}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {partnerProfits.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#8b5cf6'} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6">
                  {partnerProfits.map((p, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-blue-500' : 'bg-purple-500'}`} />
                      <span className="text-sm text-slate-600 font-medium">{p.name}: {p.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inventory View */}
        {view === 'inventory' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  placeholder="Zapchast qidirish..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-4">Zapchast nomi</th>
                    <th className="px-6 py-4">Kategoriya</th>
                    <th className="px-6 py-4">Qolgan dona</th>
                    <th className="px-6 py-4">Kelish narxi</th>
                    <th className="px-6 py-4">Sotish narxi</th>
                    <th className="px-6 py-4">Jami qiymat</th>
                    <th className="px-6 py-4">Hamkor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parts
                    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(part => (
                      <tr key={part.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{part.name}</td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium uppercase">
                            {part.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`font-bold ${part.quantity < 5 ? 'text-rose-600' : 'text-slate-900'}`}>
                            {part.quantity} dona
                          </span>
                          {part.quantity < 5 && (
                            <div className="text-[10px] text-rose-500 font-bold uppercase mt-0.5">Kam qolgan!</div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-600">{part.costPrice.toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-900 font-semibold">{part.salePrice.toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-900">{(part.quantity * part.costPrice).toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-500">
                          {partners.find(p => p.id === part.partnerId)?.name}
                        </td>
                      </tr>
                    ))}
                  {parts.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">Hali zapchast kiritilmagan</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sales View */}
        {view === 'sales' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-4">Sana</th>
                    <th className="px-6 py-4">Zapchast</th>
                    <th className="px-6 py-4">Miqdor</th>
                    <th className="px-6 py-4">Sotuv narxi</th>
                    <th className="px-6 py-4">Jami summa</th>
                    <th className="px-6 py-4">Foyda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sales.slice().reverse().map(sale => (
                    <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {new Date(sale.date).toLocaleDateString()} {new Date(sale.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">{sale.partName}</td>
                      <td className="px-6 py-4 text-slate-900 font-semibold">{sale.quantity} dona</td>
                      <td className="px-6 py-4 text-slate-600">{sale.salePrice.toLocaleString()}</td>
                      <td className="px-6 py-4 text-slate-900 font-bold">{sale.totalAmount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-emerald-600 font-bold">{sale.profit.toLocaleString()}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">Hali sotuv amalga oshirilmagan</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Partners View */}
        {view === 'partners' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {partners.map(partner => {
              const partnerInventoryValue = parts
                .filter(p => p.partnerId === partner.id)
                .reduce((acc, p) => acc + (p.quantity * p.costPrice), 0);
              
              const shareOfProfit = (stats.totalProfit * partner.sharePercentage) / 100;

              return (
                <div key={partner.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">{partner.name}</h3>
                      <p className="text-slate-500">Hamkorlik ulushi: {partner.sharePercentage}%</p>
                    </div>
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold text-2xl">
                      {partner.name[0]}
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-1">Mavjud mollar qiymati</p>
                      <h4 className="text-xl font-bold text-slate-900">{partnerInventoryValue.toLocaleString()} so'm</h4>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-2xl">
                      <p className="text-emerald-600 text-xs uppercase tracking-widest font-bold mb-1">Jami foyda ulushi</p>
                      <h4 className="text-xl font-bold text-emerald-700">{shareOfProfit.toLocaleString()} so'm</h4>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modals */}
        {showAddPart && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-xl rounded-3xl p-8 shadow-2xl space-y-6">
              <h3 className="text-2xl font-bold text-slate-900">Yangi mahsulot (Kirim)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="col-span-1 sm:col-span-2 space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Zapchast nomi</label>
                  <input 
                    type="text" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Masalan: Tormoz kolodkasi"
                    value={newPart.name || ''}
                    onChange={e => setNewPart({...newPart, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Kategoriya</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20"
                    value={newPart.category}
                    onChange={e => setNewPart({...newPart, category: e.target.value})}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Hamkor</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20"
                    value={newPart.partnerId}
                    onChange={e => setNewPart({...newPart, partnerId: e.target.value})}
                  >
                    {partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Miqudor (dona)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                    value={newPart.quantity || ''}
                    onChange={e => setNewPart({...newPart, quantity: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Kelish narxi (1 dona uchun)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                    value={newPart.costPrice || ''}
                    onChange={e => setNewPart({...newPart, costPrice: e.target.value})}
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-600">Sotish narxi (1 dona uchun)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                    value={newPart.salePrice || ''}
                    onChange={e => setNewPart({...newPart, salePrice: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setShowAddPart(false)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button 
                  onClick={addPart}
                  className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800"
                >
                  Saqlash
                </button>
              </div>
            </div>
          </div>
        )}

        {showAddSale && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl space-y-6">
              <h3 className="text-2xl font-bold text-slate-900">Sotuv qilish (Chiqim)</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Zapchastni tanlang</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                    onChange={e => setNewSale({...newSale, partId: e.target.value})}
                  >
                    <option value="">Tanlang...</option>
                    {parts.filter(p => p.quantity > 0).map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.quantity} dona bor)</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600">Sotilgan miqdor</label>
                  <input 
                    type="number" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                    placeholder="Masalan: 2"
                    value={newSale.quantity || ''}
                    onChange={e => setNewSale({...newSale, quantity: e.target.value})}
                  />
                </div>
                {newSale.partId && (
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="flex justify-between items-center text-sm mb-2">
                      <span className="text-blue-600 font-medium">Sotish narxi:</span>
                      <span className="font-bold text-blue-900">{parts.find(p => p.id === newSale.partId)?.salePrice.toLocaleString()} so'm</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold border-t border-blue-200 pt-2">
                      <span className="text-blue-700">Jami:</span>
                      <span className="text-blue-900">
                        {((Number(newSale.quantity) || 0) * (parts.find(p => p.id === newSale.partId)?.salePrice || 0)).toLocaleString()} so'm
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setShowAddSale(false)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button 
                  onClick={addSale}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700"
                >
                  Sotishni yakunlash
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
