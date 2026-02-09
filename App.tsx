
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Store, 
  CreditCard, 
  History, 
  PlusCircle, 
  MapPin, 
  Phone, 
  Calendar, 
  Trash2, 
  CheckCircle2, 
  BrainCircuit,
  X,
  Camera,
  Package,
  ChevronLeft,
  Plus,
  Minus,
  AlertCircle,
  AlertTriangle,
  BellRing
} from 'lucide-react';
import { Market, OrderItem, Product } from './types';
import { getRoutePlan } from './services/geminiService';

// --- Types for Confirmation ---
interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  type: 'delete' | 'info';
}

// --- Helper Components ---

const Navbar = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'داشبۆرد' },
    { path: '/markets', icon: Store, label: 'مارکێتەکان' },
    { path: '/products', icon: Package, label: 'کاڵاکان' },
    { path: '/debts', icon: CreditCard, label: 'قەرزەکان' },
    { path: '/history', icon: History, label: 'مێژوو' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 flex justify-around py-3 px-2 z-50 shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-1 flex-1 transition-all duration-300 ${isActive ? 'text-blue-600 scale-105' : 'text-slate-400'}`}
          >
            <div className={`p-2 rounded-2xl transition-all ${isActive ? 'bg-blue-50 shadow-sm shadow-blue-100' : ''}`}>
              <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span className={`text-[9px] font-black ${isActive ? 'opacity-100' : 'opacity-70'}`}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

const Header = ({ title, showBack = false }: { title: string, showBack?: boolean }) => {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-800 text-white p-6 shadow-xl z-40 flex justify-between items-center rounded-b-[2.5rem] border-b border-white/10">
      <div className="flex items-center gap-3">
        {showBack && (
          <button onClick={() => navigate(-1)} className="bg-white/20 p-2 rounded-xl backdrop-blur-md active:scale-90 transition-transform">
            <ChevronLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-xl font-black tracking-tight leading-none">{title}</h1>
          <p className="text-[10px] text-blue-200 mt-1 font-bold flex items-center gap-1 uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            سیستمی ژیری بازرگان
          </p>
        </div>
      </div>
      <div className="bg-gradient-to-br from-white/20 to-white/5 p-3 rounded-2xl backdrop-blur-md border border-white/20 shadow-lg">
        <BrainCircuit size={20} className="text-white" />
      </div>
    </header>
  );
};

// --- Pages ---

const Dashboard = ({ markets, onDelete }: { markets: Market[], onDelete: (id: string) => void }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const stats = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();
    
    const startOfWeek = new Date();
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0,0,0,0);

    const todayMarkets = markets.filter(m => m.createdAt.startsWith(today));
    const weekMarkets = markets.filter(m => new Date(m.createdAt) >= startOfWeek);
    const monthMarkets = markets.filter(m => {
      const d = new Date(m.createdAt);
      return d.getMonth() === curMonth && d.getFullYear() === curYear;
    });

    return {
      today: todayMarkets.reduce((acc, m) => acc + m.totalAmount, 0),
      week: weekMarkets.reduce((acc, m) => acc + m.totalAmount, 0),
      month: monthMarkets.reduce((acc, m) => acc + m.totalAmount, 0),
      debt: markets.reduce((acc, m) => acc + m.debtAmount, 0),
    };
  }, [markets, today]);

  // Debt alerts: markets with debt due today or overdue
  const debtAlerts = useMemo(() => {
    return markets.filter(m => m.debtAmount > 0 && m.dueDate && m.dueDate <= today);
  }, [markets, today]);

  return (
    <div className="p-4 pb-28 space-y-6 animate-fadeIn">
      {/* Debt Alerts Section */}
      {debtAlerts.length > 0 && (
        <div className="bg-rose-50 border border-rose-100 p-5 rounded-[2.2rem] animate-pulse-subtle">
          <div className="flex items-center gap-2 text-rose-600 mb-3">
            <BellRing size={20} className="animate-bounce" />
            <h3 className="font-black text-sm">ئاگەداری وەرگرتنەوەی قەرز</h3>
          </div>
          <div className="space-y-2">
            {debtAlerts.map(m => (
              <div key={m.id} className="bg-white/80 p-3 rounded-2xl flex justify-between items-center border border-rose-100">
                <span className="text-xs font-black text-slate-700">{m.name}</span>
                <span className="text-xs font-black text-rose-600">${m.debtAmount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-400 to-teal-600 p-5 rounded-[2.2rem] shadow-lg shadow-emerald-100 text-white flex flex-col justify-between h-36 border border-white/10">
          <div className="bg-white/20 w-8 h-8 rounded-xl flex items-center justify-center"><CheckCircle2 size={16}/></div>
          <div>
            <span className="text-emerald-50 text-[10px] font-black uppercase tracking-widest block mb-1">ئەمڕۆ</span>
            <span className="text-2xl font-black">${stats.today.toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-700 p-5 rounded-[2.2rem] shadow-lg shadow-blue-100 text-white flex flex-col justify-between h-36 border border-white/10">
          <div className="bg-white/20 w-8 h-8 rounded-xl flex items-center justify-center"><Calendar size={16}/></div>
          <div>
            <span className="text-blue-50 text-[10px] font-black uppercase tracking-widest block mb-1">هەفتە</span>
            <span className="text-2xl font-black">${stats.week.toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-violet-500 to-purple-800 p-5 rounded-[2.2rem] shadow-lg shadow-purple-100 text-white flex flex-col justify-between h-36 border border-white/10">
          <div className="bg-white/20 w-8 h-8 rounded-xl flex items-center justify-center"><History size={16}/></div>
          <div>
            <span className="text-purple-50 text-[10px] font-black uppercase tracking-widest block mb-1">مانگ</span>
            <span className="text-2xl font-black">${stats.month.toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-rose-500 to-orange-600 p-5 rounded-[2.2rem] shadow-lg shadow-rose-100 text-white flex flex-col justify-between h-36 border border-white/10">
          <div className="bg-white/20 w-8 h-8 rounded-xl flex items-center justify-center"><AlertCircle size={16}/></div>
          <div>
            <span className="text-rose-50 text-[10px] font-black uppercase tracking-widest block mb-1">کۆی قەرز</span>
            <span className="text-2xl font-black">${stats.debt.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <PlusCircle size={20} className="text-blue-600" /> تۆمارەکانی ئەمڕۆ
          </h2>
          <Link to="/add" className="bg-blue-600 text-white p-2.5 rounded-2xl shadow-lg shadow-blue-100 active:scale-90 transition-transform">
             <Plus size={18} />
          </Link>
        </div>
        
        <div className="space-y-3">
          {markets.filter(m => m.createdAt.startsWith(today)).length === 0 ? (
            <div className="bg-white p-12 rounded-[2.5rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-slate-300">
               <Store size={48} className="mb-3 opacity-10" />
               <p className="text-sm font-bold">هیچ تۆمارێک نییە</p>
            </div>
          ) : (
            markets.filter(m => m.createdAt.startsWith(today)).map(m => (
              <div key={m.id} className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-50 flex justify-between items-center animate-slideUp">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center text-blue-600 font-black text-lg border border-slate-200 shadow-inner">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-sm leading-none">{m.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                       <span className="text-[10px] font-black text-slate-400 tracking-tighter">${m.totalAmount}</span>
                       <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${m.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                         {m.status === 'paid' ? 'نەقد' : 'قەرز'}
                       </span>
                    </div>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(m.id); }} 
                  className="w-10 h-10 flex items-center justify-center rounded-2xl text-rose-200 hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-90"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const ProductManager = ({ products, onAdd, onDelete }: { products: Product[], onAdd: (p: Product) => void, onDelete: (id: string) => void }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const handleAdd = () => {
    if (!name || !price) return;
    onAdd({ id: Date.now().toString(), name, defaultPrice: Number(price) });
    setName('');
    setPrice('');
  };

  return (
    <div className="p-4 pb-28 space-y-6 animate-fadeIn">
      <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-blue-50/50 border border-slate-50 space-y-4">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Package className="text-blue-600" size={22} /> تۆمارکردنی کاڵا
        </h2>
        <div className="space-y-3">
          <input 
            value={name} 
            onChange={e => setName(e.target.value)} 
            placeholder="ناوی کاڵا لێرە بنووسە" 
            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <input 
            type="number" 
            value={price} 
            onChange={e => setPrice(e.target.value)} 
            placeholder="نرخی فرۆشتن ($)" 
            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>
        <button onClick={handleAdd} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-100 active:scale-95 transition-all">
          <Plus size={20} /> زیادکردن بۆ لیست
        </button>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-black text-slate-800 px-3">هەموو کاڵاکان</h2>
        {products.length === 0 ? (
          <p className="text-center text-slate-300 py-10 italic font-bold">هیچ کاڵایەک نییە</p>
        ) : (
          products.map(p => (
            <div key={p.id} className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-50 flex justify-between items-center group active:scale-[0.98] transition-all">
               <div className="flex items-center gap-4">
                 <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-2xl text-blue-600 border border-slate-100">
                   <Package size={22} />
                 </div>
                 <div>
                   <h4 className="font-black text-slate-800">{p.name}</h4>
                   <span className="text-xs font-black text-emerald-500 tracking-tighter">${p.defaultPrice}</span>
                 </div>
               </div>
               <button 
                 type="button"
                 onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(p.id); }} 
                 className="w-12 h-12 flex items-center justify-center rounded-2xl text-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-90"
               >
                 <Trash2 size={20} />
               </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const AddMarket = ({ products, onAdd }: { products: Product[], onAdd: (m: Market) => void }) => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [dueDate, setDueDate] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [photo, setPhoto] = useState<string>('');
  const [showProductSelector, setShowProductSelector] = useState(false);

  const toggleProduct = (p: Product) => {
    const exists = selectedItems.find(i => i.productId === p.id);
    if (exists) {
      setSelectedItems(selectedItems.filter(i => i.productId !== p.id));
    } else {
      setSelectedItems([...selectedItems, { productId: p.id, name: p.name, quantity: 1, price: p.defaultPrice }]);
    }
  };

  const updateQty = (productId: string, delta: number) => {
    setSelectedItems(selectedItems.map(i => {
      if (i.productId === productId) {
        return { ...i, quantity: Math.max(1, i.quantity + delta) };
      }
      return i;
    }));
  };

  const totalAmount = selectedItems.reduce((acc, item) => acc + (item.quantity * item.price), 0);
  const debtAmount = totalAmount - paidAmount;

  const captureLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        alert('شوێن دیاریکرا!');
      });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || selectedItems.length === 0) return alert('تکایە ناو و کاڵا دیاری بکە');
    
    onAdd({
      id: Date.now().toString(),
      name,
      phone,
      location: location || { lat: 0, lng: 0 },
      photo,
      items: selectedItems,
      totalAmount,
      paidAmount,
      debtAmount,
      dueDate: debtAmount > 0 ? dueDate : undefined,
      status: debtAmount === 0 ? 'paid' : (paidAmount > 0 ? 'partial' : 'debt'),
      createdAt: new Date().toISOString()
    });
    navigate('/markets');
  };

  return (
    <div className="p-4 pb-28 space-y-4 animate-fadeIn">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-50 space-y-4">
          <h2 className="text-lg font-black text-slate-800">زانیاری مارکێت</h2>
          <div className="space-y-3">
            <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold" placeholder="ناوی مارکێت" />
            <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold" placeholder="ژمارەی تەلەفۆن" />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={captureLocation} className="flex-1 bg-slate-50 text-slate-500 p-4 rounded-2xl text-[11px] font-black flex items-center justify-center gap-2 border border-slate-100 active:bg-blue-50 active:text-blue-600 transition-all">
              <MapPin size={16} /> {location ? 'شوێن تۆمارکرا' : 'دیاریکردنی شوێن'}
            </button>
            <label className="flex-1 bg-slate-50 text-slate-500 p-4 rounded-2xl text-[11px] font-black flex items-center justify-center gap-2 border border-slate-100 cursor-pointer active:bg-blue-50 active:text-blue-600 transition-all">
              <Camera size={16} /> وێنە
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>
          {photo && <img src={photo} className="w-full h-44 object-cover rounded-[2rem] mt-2 shadow-lg border-2 border-white" alt="Preview" />}
        </div>

        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-100 border border-slate-50 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-lg font-black text-slate-800">کاڵاکان</h2>
            <button type="button" onClick={() => setShowProductSelector(true)} className="bg-blue-600 text-white px-5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg shadow-blue-100 active:scale-95 transition-all">
              <Plus size={16} /> هەڵبژاردن
            </button>
          </div>

          <div className="space-y-3 min-h-[80px]">
            {selectedItems.map(item => (
              <div key={item.productId} className="flex justify-between items-center bg-slate-50 p-4 rounded-[1.8rem] border border-slate-100">
                <div>
                  <h4 className="font-black text-slate-800 text-sm leading-none">{item.name}</h4>
                  <span className="text-[10px] font-black text-emerald-600 mt-1 block tracking-wider">${item.price}</span>
                </div>
                <div className="flex items-center gap-3">
                   <button type="button" onClick={() => updateQty(item.productId, -1)} className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm active:bg-slate-50"><Minus size={14}/></button>
                   <span className="font-black text-sm w-6 text-center text-slate-800">{item.quantity}</span>
                   <button type="button" onClick={() => updateQty(item.productId, 1)} className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-100 active:scale-90 transition-transform"><Plus size={14}/></button>
                </div>
              </div>
            ))}
            {selectedItems.length === 0 && (
              <div className="text-center py-6 text-slate-300">
                <p className="text-xs font-bold italic">تکایە کاڵا دیاری بکە</p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 space-y-4">
             <div className="flex justify-between items-center text-xl font-black text-slate-800 px-1">
               <span>کۆی گشتی:</span>
               <span className="text-blue-600 tracking-tighter animate-pulse">${totalAmount.toLocaleString()}</span>
             </div>
             <div className="space-y-4">
                <div>
                   <label className="text-[10px] font-black text-slate-400 block mb-2 px-1 uppercase tracking-widest">پارەی دراو</label>
                   <input type="number" value={paidAmount} onChange={e => setPaidAmount(Number(e.target.value))} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-black" placeholder="0" />
                </div>
                {debtAmount > 0 && (
                  <div className="animate-slideDown">
                    <label className="text-[10px] font-black text-slate-400 block mb-2 px-1 uppercase tracking-widest">بەرواری وەرگرتنەوەی قەرز</label>
                    <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-black" />
                  </div>
                )}
             </div>
          </div>
        </div>

        <button type="submit" className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 text-white p-5 rounded-[2.5rem] font-black text-lg shadow-2xl shadow-blue-200 active:scale-95 transition-all">
          تۆمارکردنی فرۆشتن
        </button>
      </form>

      {/* Product Selector Modal */}
      {showProductSelector && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => setShowProductSelector(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-[3rem] p-7 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-800">هەڵبژاردنی کاڵا</h2>
              <button onClick={() => setShowProductSelector(false)} className="bg-slate-100 p-2.5 rounded-2xl active:bg-slate-200 transition-colors"><X size={20}/></button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto space-y-3 pb-6 pr-1 custom-scrollbar">
              {products.map(p => {
                const isSelected = selectedItems.some(i => i.productId === p.id);
                return (
                  <div 
                    key={p.id} 
                    onClick={() => toggleProduct(p)}
                    className={`p-5 rounded-[2rem] border-2 transition-all cursor-pointer flex justify-between items-center active:scale-95 ${isSelected ? 'border-blue-500 bg-blue-50/50' : 'border-slate-50 bg-white'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${isSelected ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-slate-50 text-slate-400'}`}>
                         <Package size={20} />
                      </div>
                      <div>
                        <p className="font-black text-slate-800 text-sm">{p.name}</p>
                        <span className="text-[10px] font-black text-emerald-600">${p.defaultPrice}</span>
                      </div>
                    </div>
                    {isSelected && <div className="bg-blue-600 p-1.5 rounded-full text-white"><CheckCircle2 size={14} /></div>}
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowProductSelector(false)} className="w-full bg-slate-800 text-white p-5 rounded-[2rem] font-black mt-4 active:scale-95 transition-all">تەواو</button>
          </div>
        </div>
      )}
    </div>
  );
};

const MarketList = ({ markets, onCollectDebt, onDelete }: { markets: Market[], onCollectDebt: (id: string) => void, onDelete: (id: string) => void }) => {
  const [aiPlan, setAiPlan] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  const handlePlan = async () => {
    setLoadingAi(true);
    const plan = await getRoutePlan(markets);
    setAiPlan(plan);
    setLoadingAi(false);
  };

  return (
    <div className="p-4 pb-28 space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center mb-2 px-2">
        <h2 className="text-2xl font-black text-slate-800">مارکێتەکان</h2>
        <Link to="/add" className="bg-blue-600 text-white p-3.5 rounded-2xl shadow-xl shadow-blue-100 active:scale-90 transition-transform">
          <Plus size={24} />
        </Link>
      </div>

      <button 
        onClick={handlePlan}
        disabled={loadingAi}
        className="w-full bg-gradient-to-r from-indigo-600 to-blue-700 text-white p-5 rounded-[2.5rem] flex items-center justify-center gap-3 font-black shadow-2xl shadow-indigo-100 active:scale-95 transition-all disabled:opacity-50"
      >
        <BrainCircuit size={22} />
        {loadingAi ? 'خەریکی پلاندانانم...' : 'داڕشتنی پلانی سەردانی زیرەک'}
      </button>

      {aiPlan && (
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-[2.5rem] border border-indigo-100 relative animate-slideDown shadow-inner">
          <button onClick={() => setAiPlan('')} className="absolute top-5 left-5 text-indigo-300 hover:text-indigo-600"><X size={20}/></button>
          <h3 className="text-indigo-900 font-black mb-3 flex items-center gap-2">
             <BrainCircuit size={20} className="text-indigo-600" /> پێشنیاری ژیری دەستکرد
          </h3>
          <p className="text-sm text-indigo-800 whitespace-pre-line leading-relaxed italic font-bold">{aiPlan}</p>
        </div>
      )}

      <div className="space-y-6">
        {markets.length === 0 ? (
          <div className="text-center py-20 text-slate-300 bg-white rounded-[3rem] border-2 border-dashed border-slate-50">
             <p className="font-bold">لیستەکە بەتاڵە</p>
          </div>
        ) : (
          markets.map(m => (
            <div key={m.id} className="bg-white rounded-[3rem] overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all group animate-slideUp">
              {m.photo && <img src={m.photo} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" alt={m.name} />}
              <div className="p-6">
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h3 className="text-xl font-black text-slate-800 leading-tight">{m.name}</h3>
                    <div className="flex items-center gap-2 text-slate-400 text-[11px] font-black mt-2">
                       <Phone size={12} className="text-blue-500"/> {m.phone || 'بێ مۆبایل'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      type="button"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(m.id); }} 
                      className="w-12 h-12 flex items-center justify-center rounded-2xl text-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-90"
                    >
                      <Trash2 size={22}/>
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-inner">
                    <span className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-widest">کۆی پارە</span>
                    <span className="text-lg font-black text-slate-700 tracking-tighter">${m.totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-inner">
                    <span className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-widest">قەرز</span>
                    <span className="text-lg font-black text-rose-600 tracking-tighter">${m.debtAmount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  {m.location.lat !== 0 && (
                    <a 
                      href={`https://www.google.com/maps?q=${m.location.lat},${m.location.lng}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 bg-slate-100 text-slate-700 p-4 rounded-2xl text-center text-xs font-black flex items-center justify-center gap-2 active:bg-slate-200 transition-colors"
                    >
                      <MapPin size={16} className="text-blue-600" /> نەخشە
                    </a>
                  )}
                  {m.debtAmount > 0 && (
                    <button 
                      onClick={() => onCollectDebt(m.id)}
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-100 active:scale-95 transition-all"
                    >
                      <CheckCircle2 size={16} /> وەرگرتنەوە
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// --- Debt Management Page ---
const DebtList = ({ markets, onCollectDebt }: { markets: Market[], onCollectDebt: (id: string) => void }) => {
  const debtMarkets = useMemo(() => markets.filter(m => m.debtAmount > 0), [markets]);
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="p-4 pb-28 space-y-6 animate-fadeIn">
      <h2 className="text-2xl font-black text-slate-800 px-2 flex items-center gap-3">
        <CreditCard className="text-rose-500" size={28} /> لیستی قەرزەکان
      </h2>
      
      <div className="space-y-4">
        {debtMarkets.length === 0 ? (
          <div className="text-center py-24 text-slate-400 bg-white rounded-[3rem] border-2 border-dashed border-slate-50">
             <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} className="text-emerald-500" />
             </div>
             <p className="font-black text-lg text-slate-500">هەموو قەرزەکان وەرگیراون!</p>
          </div>
        ) : (
          debtMarkets.map(m => {
            const isOverdue = m.dueDate && m.dueDate < today;
            return (
              <div key={m.id} className={`bg-white p-6 rounded-[2.5rem] shadow-md border flex justify-between items-center transition-all ${isOverdue ? 'border-rose-200 bg-rose-50/20' : 'border-slate-50'}`}>
                <div className="space-y-1">
                  <h3 className="font-black text-slate-800 text-lg leading-tight">{m.name}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-rose-600 font-black text-base tracking-tighter">${m.debtAmount.toLocaleString()}</span>
                    <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${isOverdue ? 'text-rose-500' : 'text-slate-400'}`}>
                      <Calendar size={12} /> {m.dueDate || 'بێ بەروار'}
                    </div>
                  </div>
                  {isOverdue && <span className="text-[9px] font-black text-rose-600 uppercase">بەسەرچووە!</span>}
                </div>
                <button 
                  onClick={() => onCollectDebt(m.id)}
                  className="bg-emerald-500 text-white p-4 rounded-2xl shadow-lg shadow-emerald-100 active:scale-90 transition-all"
                >
                  <CheckCircle2 size={24} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// --- Confirm Modal Component ---

const ConfirmDialog = ({ confirm, setConfirm }: { confirm: ConfirmState, setConfirm: (c: ConfirmState) => void }) => {
  if (!confirm.isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setConfirm({ ...confirm, isOpen: false })}></div>
      <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl text-center animate-slideUp">
         <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 ${confirm.type === 'delete' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'}`}>
            <AlertTriangle size={32} />
         </div>
         <h3 className="text-xl font-black text-slate-800 mb-2">{confirm.title}</h3>
         <p className="text-slate-500 text-sm font-bold mb-8">{confirm.message}</p>
         <div className="flex gap-3">
            <button 
              onClick={() => setConfirm({ ...confirm, isOpen: false })}
              className="flex-1 bg-slate-100 text-slate-600 p-4 rounded-2xl font-black text-sm active:bg-slate-200 transition-all"
            >
              پەشیمانم
            </button>
            <button 
              onClick={() => { confirm.onConfirm(); setConfirm({ ...confirm, isOpen: false }); }}
              className={`flex-1 p-4 rounded-2xl font-black text-sm text-white shadow-lg transition-all active:scale-95 ${confirm.type === 'delete' ? 'bg-rose-500 shadow-rose-100' : 'bg-blue-600 shadow-blue-100'}`}
            >
              سڕینەوە
            </button>
         </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [markets, setMarkets] = useState<Market[]>(() => {
    try {
      const saved = localStorage.getItem('bazirgan_data');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('bazirgan_products');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [confirm, setConfirm] = useState<ConfirmState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'delete'
  });

  useEffect(() => {
    localStorage.setItem('bazirgan_data', JSON.stringify(markets));
  }, [markets]);

  useEffect(() => {
    localStorage.setItem('bazirgan_products', JSON.stringify(products));
  }, [products]);

  const addMarket = (m: Market) => setMarkets(prev => [m, ...prev]);
  const addProduct = (p: Product) => setProducts(prev => [...prev, p]);

  const deleteMarket = (id: string) => {
    setConfirm({
      isOpen: true,
      title: 'سڕینەوەی مارکێت',
      message: 'ئایا دڵنیای لە سڕینەوەی ئەم فرۆشتنە؟ ناگەڕێتەوە.',
      type: 'delete',
      onConfirm: () => {
        setMarkets(current => current.filter(m => m.id !== id));
      }
    });
  };

  const deleteProduct = (id: string) => {
    setConfirm({
      isOpen: true,
      title: 'سڕینەوەی کاڵا',
      message: 'ئایا دڵنیای لە سڕینەوەی ئەم کاڵایە لە لیستەکەدا؟',
      type: 'delete',
      onConfirm: () => {
        setProducts(current => current.filter(p => p.id !== id));
      }
    });
  };

  const collectDebt = (id: string) => {
    setMarkets(current => current.map(m => {
      if (m.id === id) {
        return { ...m, paidAmount: m.totalAmount, debtAmount: 0, status: 'paid' as const };
      }
      return m;
    }));
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-[#fcfcfd] max-w-md mx-auto shadow-[0_0_100px_rgba(0,0,0,0.1)] relative font-['Vazirmatn'] overflow-x-hidden">
        <Header title="بازرگان AI" />
        
        <Routes>
          <Route path="/" element={<Dashboard markets={markets} onDelete={deleteMarket} />} />
          <Route path="/markets" element={<MarketList markets={markets} onCollectDebt={collectDebt} onDelete={deleteMarket} />} />
          <Route path="/products" element={<ProductManager products={products} onAdd={addProduct} onDelete={deleteProduct} />} />
          <Route path="/add" element={<AddMarket products={products} onAdd={addMarket} />} />
          <Route path="/debts" element={<DebtList markets={markets} onCollectDebt={collectDebt} />} />
          <Route path="/history" element={<HistoryPage markets={markets} />} />
        </Routes>

        <Navbar />
        <ConfirmDialog confirm={confirm} setConfirm={setConfirm} />

        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
          @keyframes slideDown { from { transform: translateY(-10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
          @keyframes pulse-subtle { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
          .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
          .animate-slideUp { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-slideDown { animation: slideDown 0.3s ease-out forwards; }
          .animate-pulse-subtle { animation: pulse-subtle 2s infinite ease-in-out; }
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        `}} />
      </div>
    </HashRouter>
  );
}

const HistoryPage = ({ markets }: { markets: Market[] }) => {
  const months = useMemo(() => {
    const history: Record<string, Market[]> = {};
    markets.forEach(m => {
      const date = new Date(m.createdAt);
      const key = `${date.getFullYear()} - ${date.toLocaleString('ku-IQ', { month: 'long' })}`;
      if (!history[key]) history[key] = [];
      history[key].push(m);
    });
    return history;
  }, [markets]);

  const monthEntries = Object.entries(months) as [string, Market[]][];

  return (
    <div className="p-4 pb-28 space-y-8 animate-fadeIn">
      <h2 className="text-2xl font-black text-slate-800 px-2">مێژوو</h2>
      {monthEntries.length === 0 ? (
        <p className="text-center text-slate-300 py-20 font-bold">مێژوو بەتاڵە</p>
      ) : (
        monthEntries.map(([month, items]) => (
          <div key={month} className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">{month}</h3>
            <div className="space-y-3">
              {items.map(m => (
                <div key={m.id} className="bg-white p-5 rounded-3xl border border-slate-50 flex justify-between items-center shadow-sm">
                  <div>
                    <p className="font-black text-slate-800 text-sm leading-none">{m.name}</p>
                    <p className="text-[9px] text-slate-400 font-bold mt-2">{new Date(m.createdAt).toLocaleDateString('ku-IQ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-700 text-base tracking-tighter">${m.totalAmount.toLocaleString()}</p>
                    <p className={`text-[8px] font-black uppercase mt-1 ${m.status === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`}>{m.status === 'paid' ? 'نەقد' : 'قەرز'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
