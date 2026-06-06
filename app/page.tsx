"use client";

import React, { useState, useEffect } from "react";

// 定義與 API 相同的 TravelItem 介面
interface TravelItem {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  rating: number;
  cost: number;
  category: string;
  coverImage: string;
  notes: string;
  createdAt: string;
}

// 內建精美封面圖庫，方便使用者一鍵選取
const PRESET_IMAGES = [
  {
    name: "日本古都 (京都/神社)",
    url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "大自然秘境 (高山/湖泊)",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "熱帶渡假 (海灘/夕陽)",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "繁華都會 (城市/夜景)",
    url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "悠閒綠林 (森林/木屋)",
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "文青時光 (咖啡廳/美食)",
    url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
  },
];

// 分類與其對應的漂亮 Tailwind 顏色設定
const CATEGORY_COLORS: { [key: string]: { bg: string; text: string; border: string } } = {
  美食: { bg: "bg-rose-50 dark:bg-rose-950/30", text: "text-rose-600 dark:text-rose-400", border: "border-rose-200 dark:border-rose-800" },
  文化: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-700 dark:text-amber-400", border: "border-amber-200 dark:border-amber-800" },
  冒險: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-800" },
  放鬆: { bg: "bg-sky-50 dark:bg-sky-950/30", text: "text-sky-600 dark:text-sky-400", border: "border-sky-200 dark:border-sky-800" },
  其它: { bg: "bg-purple-50 dark:bg-purple-950/30", text: "text-purple-600 dark:text-purple-400", border: "border-purple-200 dark:border-purple-800" },
};

// 預設表單狀態
const INITIAL_FORM = {
  title: "",
  destination: "",
  startDate: "",
  endDate: "",
  rating: 5,
  cost: 0,
  category: "放鬆",
  coverImage: PRESET_IMAGES[0].url,
  notes: "",
};

export default function TravelJournal() {
  // 狀態管理
  const [items, setItems] = useState<TravelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 搜尋、篩選與排序狀態
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [sortBy, setSortBy] = useState("date-desc"); // date-desc, date-asc, rating-desc, cost-desc

  // 彈出視窗 (Modal) 狀態
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TravelItem | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // 通知提示 (Toast) 狀態
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // 自動關閉通知提示
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // 載入所有資料
  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error("讀取資料失敗");
      const data = await res.json();
      setItems(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "無法連線至 API 端點");
      showToast(err.message || "讀取資料失敗", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // 顯示通知提示的輔助函式
  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
  };

  // 開啟新增表單
  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData(INITIAL_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  // 開啟編輯表單
  const handleOpenEdit = (item: TravelItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      destination: item.destination,
      startDate: item.startDate,
      endDate: item.endDate,
      rating: item.rating,
      cost: item.cost,
      category: item.category,
      coverImage: item.coverImage,
      notes: item.notes,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  // 刪除紀錄
  const handleDelete = async (id: string) => {
    if (!confirm("確定要刪除這筆精彩的旅遊紀錄嗎？此動作無法復原喔！")) return;

    try {
      const res = await fetch(`/api/items?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "刪除失敗");
      }
      showToast("旅遊回憶已成功刪除 🧹", "success");
      fetchItems();
    } catch (err: any) {
      showToast(err.message || "刪除失敗", "error");
    }
  };

  // 提交表單 (新增 / 編輯)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // 基本欄位驗證
    if (!formData.title.trim()) return setFormError("請填寫『旅程主題』");
    if (!formData.destination.trim()) return setFormError("請填寫『目的地』");
    if (!formData.startDate) return setFormError("請選取『啟程日期』");
    if (!formData.endDate) return setFormError("請選取『回程日期』");
    
    // 日期先後順序驗證
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      return setFormError("『回程日期』不能比『啟程日期』早喔！");
    }

    try {
      const isEdit = !!editingItem;
      const url = "/api/items";
      const method = isEdit ? "PUT" : "POST";
      const payload = isEdit ? { ...formData, id: editingItem.id } : formData;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "儲存失敗");
      }

      showToast(isEdit ? "旅程紀錄已更新完成 ✨" : "成功建立新的旅遊回憶！✈️", "success");
      setIsModalOpen(false);
      fetchItems();
    } catch (err: any) {
      setFormError(err.message || "發生錯誤，請稍後再試");
    }
  };

  // 統計數據計算
  const totalTrips = items.length;
  const totalCost = items.reduce((acc, curr) => acc + curr.cost, 0);
  const avgRating = totalTrips > 0 ? (items.reduce((acc, curr) => acc + curr.rating, 0) / totalTrips).toFixed(1) : "0.0";
  
  // 計算最愛的分類
  const getFavoriteCategory = () => {
    if (totalTrips === 0) return "無";
    const counts: { [key: string]: number } = {};
    items.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    let fav = "無";
    let maxCount = 0;
    Object.entries(counts).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        fav = cat;
      }
    });
    return fav;
  };
  const favoriteCategory = getFavoriteCategory();

  // 篩選與排序邏輯
  const filteredAndSortedItems = items
    .filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.notes.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchCategory = selectedCategory === "全部" || item.category === selectedCategory;
      
      return matchSearch && matchCategory;
    })
    .sort((a, b) => {
      if (sortBy === "date-desc") {
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      }
      if (sortBy === "date-asc") {
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      }
      if (sortBy === "rating-desc") {
        return b.rating - a.rating;
      }
      if (sortBy === "cost-desc") {
        return b.cost - a.cost;
      }
      if (sortBy === "cost-asc") {
        return a.cost - b.cost;
      }
      return 0;
    });

  // 各分類的花費統計 (用於製作純 CSS/Tailwind 長條圖)
  const categoryExpenses = Object.keys(CATEGORY_COLORS).map((cat) => {
    const cost = items.filter((item) => item.category === cat).reduce((sum, item) => sum + item.cost, 0);
    return { name: cat, cost };
  });
  const maxCategoryExpense = Math.max(...categoryExpenses.map((c) => c.cost), 1);

  return (
    <div className="flex-1 bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 font-sans pb-16 transition-colors duration-300">
      
      {/* 頂部精美橫幅 Banner */}
      <header className="relative overflow-hidden bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-800 py-16 text-white shadow-lg">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_60%)]"></div>
        <div className="container mx-auto px-6 max-w-7xl relative">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <span className="bg-indigo-500/30 text-indigo-100 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider border border-indigo-400/30 backdrop-blur-sm">
                ✈️ Travel Journal
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-3">
                我的旅跡紀錄
              </h1>
              <p className="text-indigo-200 mt-2 text-lg max-w-xl">
                用文字與相片，將散落在世界各地的冒險刻印成永恆的記憶。
              </p>
            </div>
            <div>
              <button
                onClick={handleOpenAdd}
                className="flex items-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 active:scale-95 font-bold px-6 py-3.5 rounded-xl shadow-md transition-all"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                新增旅程回憶
              </button>
            </div>
          </div>

          {/* 數據看板區塊 (Stats Dashboard) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-sm hover:bg-white/15 transition duration-300">
              <div className="text-white/70 text-sm font-medium">🌍 探索足跡</div>
              <div className="text-2xl md:text-3xl font-extrabold mt-1">{totalTrips} 次旅程</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-sm hover:bg-white/15 transition duration-300">
              <div className="text-white/70 text-sm font-medium">💰 累積花費</div>
              <div className="text-2xl md:text-3xl font-extrabold mt-1">
                ${totalCost.toLocaleString()} <span className="text-sm font-medium text-white/70">元</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-sm hover:bg-white/15 transition duration-300">
              <div className="text-white/70 text-sm font-medium">🌟 平均體驗</div>
              <div className="text-2xl md:text-3xl font-extrabold mt-1 flex items-center gap-1.5">
                {avgRating} <span className="text-yellow-300 text-xl">★</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-sm hover:bg-white/15 transition duration-300">
              <div className="text-white/70 text-sm font-medium">🏷️ 最愛活動</div>
              <div className="text-2xl md:text-3xl font-extrabold mt-1">{favoriteCategory}</div>
            </div>
          </div>
        </div>
      </header>

      {/* 主體區塊 */}
      <main className="container mx-auto px-6 max-w-7xl mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* 左側：統計圖表與分類比例 (佔 1 欄) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                📊 分類消費比例
              </h2>
              {totalTrips === 0 ? (
                <p className="text-slate-400 text-sm">尚無旅程數據可以統計分析。</p>
              ) : (
                <div className="space-y-4">
                  {categoryExpenses.map((cat) => {
                    const pct = Math.round((cat.cost / maxCategoryExpense) * 100);
                    const colorData = CATEGORY_COLORS[cat.name] || CATEGORY_COLORS["其它"];
                    return (
                      <div key={cat.name} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-semibold flex items-center gap-1.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${colorData.text.replace("text-", "bg-")}`}></span>
                            {cat.name}
                          </span>
                          <span className="text-slate-500">${cat.cost.toLocaleString()} 元</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${colorData.text.replace("text-", "bg-")}`}
                            style={{ width: `${pct > 0 ? Math.max(pct, 5) : 0}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-400">
                    * 長條長度代表該分類佔最高消費項目的相對比例。
                  </div>
                </div>
              )}
            </div>

            {/* 旅行名言 / 裝飾卡片 */}
            <div className="bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950/20 dark:to-violet-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl p-6 relative overflow-hidden">
              <span className="text-5xl absolute -right-2 -bottom-2 opacity-15 select-none">🏖️</span>
              <p className="text-sm italic text-indigo-600 dark:text-indigo-400 font-medium">
                「旅行是一場靈魂的修行，讓我們在陌生的街角，與另一個真實的自己不期而遇。」
              </p>
              <p className="text-xs text-indigo-500 mt-2 text-right">— 旅行教練推薦</p>
            </div>
          </div>

          {/* 右側：主內容 (搜尋、篩選與卡片牆，佔 2 欄) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 搜尋、篩選與排序控制面板 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* 搜尋框 */}
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜尋主題、目的地或札記內容..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition"
                  />
                </div>
                {/* 排序下拉選單 */}
                <div className="sm:w-48">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  >
                    <option value="date-desc">日期：新到舊</option>
                    <option value="date-asc">日期：舊到新</option>
                    <option value="rating-desc">滿意度：高到低</option>
                    <option value="cost-desc">費用：高到低</option>
                    <option value="cost-asc">費用：低到高</option>
                  </select>
                </div>
              </div>

              {/* 分類篩選按鈕列 */}
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">活動分類:</span>
                {["全部", "美食", "文化", "冒險", "放鬆", "其它"].map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
                        isActive
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 列表載入與錯誤狀態 */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500 border-t-transparent"></div>
                <p className="mt-4 text-slate-500 text-sm">正在載入專屬旅行日記...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-6 rounded-2xl text-center">
                <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
                <button
                  onClick={fetchItems}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition"
                >
                  重新整理
                </button>
              </div>
            )}

            {/* 旅遊紀錄卡片牆 */}
            {!loading && !error && (
              <>
                {filteredAndSortedItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6">
                    <span className="text-6xl mb-4">🧭</span>
                    <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">沒有找到任何旅程紀錄</h3>
                    <p className="text-slate-400 text-sm mt-2 max-w-sm">
                      試試看清除關鍵字、更換篩選分類，或是立刻動手「新增第一筆旅程紀錄」吧！
                    </p>
                    <button
                      onClick={handleOpenAdd}
                      className="mt-6 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition"
                    >
                      開始寫日記 ✏️
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredAndSortedItems.map((item) => {
                      const colorTheme = CATEGORY_COLORS[item.category] || CATEGORY_COLORS["其它"];
                      
                      // 計算旅行天數
                      const days = Math.max(
                        Math.round((new Date(item.endDate).getTime() - new Date(item.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1,
                        1
                      );

                      return (
                        <div
                          key={item.id}
                          className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
                        >
                          {/* 封面圖片與卡片頂部 */}
                          <div className="relative h-48 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                              onError={(e) => {
                                // 載入失敗時提供一個預設的美景圖
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80";
                              }}
                            />
                            {/* 分類標籤 */}
                            <div className="absolute top-4 left-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md shadow-sm ${colorTheme.bg} ${colorTheme.text} ${colorTheme.border}`}>
                                {item.category}
                              </span>
                            </div>
                            
                            {/* 預算標籤 */}
                            <div className="absolute bottom-4 right-4 bg-slate-900/70 backdrop-blur-md text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-sm">
                              ${item.cost.toLocaleString()} 元
                            </div>
                          </div>

                          {/* 卡片內容區 */}
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 flex items-center gap-1">
                                  📍 {item.destination}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {days} 天行程
                                </span>
                              </div>

                              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-2 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {item.title}
                              </h3>

                              <div className="flex items-center gap-1.5 mt-2">
                                {/* 滿意度星星 */}
                                <div className="flex text-yellow-400 text-sm">
                                  {Array.from({ length: 5 }).map((_, idx) => (
                                    <span key={idx}>{idx < item.rating ? "★" : "☆"}</span>
                                  ))}
                                </div>
                                <span className="text-xs text-slate-400">({item.rating} 星)</span>
                              </div>

                              <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 line-clamp-3 leading-relaxed">
                                {item.notes || "這趟旅程還沒有寫下任何筆記感想喔...點擊編輯按鈕開始記錄吧！"}
                              </p>
                            </div>

                            {/* 卡片底部操作列 */}
                            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                              <span>
                                {item.startDate.replace(/-/g, "/")} ~ {item.endDate.replace(/-/g, "/").slice(5)}
                              </span>
                              
                              <div className="flex gap-2.5">
                                <button
                                  onClick={() => handleOpenEdit(item)}
                                  className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold flex items-center gap-1"
                                >
                                  ✏️ 編輯
                                </button>
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  className="text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
                                >
                                  🗑️ 刪除
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* 新增 / 編輯旅遊紀錄彈出式視窗 (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col">
            
            {/* Modal 標題區 */}
            <div className="px-6 py-4 bg-indigo-600 dark:bg-indigo-700 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingItem ? "✏️ 編輯旅程回憶" : "✈️ 記錄全新旅程"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/80 hover:text-white rounded-lg p-1.5 hover:bg-white/10 transition"
              >
                <svg className="w-5.5 h-5.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal 表單內容 */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              
              {/* 表單錯誤提示 */}
              {formError && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-4 py-2.5 rounded-xl text-red-600 dark:text-red-400 text-xs font-semibold">
                  ⚠️ {formError}
                </div>
              )}

              {/* 兩欄排版 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* 旅程主題 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">旅程主題 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：京都古都漫步與抹茶巡禮"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>

                {/* 目的地 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">目的地 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：日本京都 或 台灣花蓮"
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>

                {/* 啟程日期 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">啟程日期 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>

                {/* 回程日期 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">回程日期 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>

                {/* 分類選擇 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">活動分類 <span className="text-red-500">*</span></label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  >
                    <option value="放鬆">放鬆 (度假/渡假村/自由行)</option>
                    <option value="美食">美食 (吃貨必去/名店巡禮)</option>
                    <option value="文化">文化 (古蹟/博物館/在地民俗)</option>
                    <option value="冒險">冒險 (健行/攀岩/潛水/極限運動)</option>
                    <option value="其它">其它</option>
                  </select>
                </div>

                {/* 費用預算 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">花費金額 (NTD)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formData.cost || ""}
                    onChange={(e) => setFormData({ ...formData, cost: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              {/* 滿意度星星點選 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block">滿意度評分</label>
                <div className="flex gap-2 items-center">
                  <div className="flex gap-1 text-2xl text-yellow-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className="hover:scale-115 active:scale-95 transition-transform"
                      >
                        {star <= formData.rating ? "★" : "☆"}
                      </button>
                    ))}
                  </div>
                  <span className="text-sm text-slate-400 font-semibold">({formData.rating} 星評分)</span>
                </div>
              </div>

              {/* 精美封面選取器 */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block">精美封面相片</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PRESET_IMAGES.map((img, idx) => {
                    const isSelected = formData.coverImage === img.url;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({ ...formData, coverImage: img.url })}
                        className={`group relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                          isSelected ? "border-indigo-600 scale-95 ring-2 ring-indigo-500/25" : "border-transparent hover:scale-98"
                        }`}
                        title={img.name}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.url}
                          alt={img.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/45 group-hover:bg-black/30 flex items-center justify-center text-[10px] text-white text-center font-bold px-1 select-none">
                          {img.name.split(" ")[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 自訂圖片 URL */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-semibold text-slate-400 block">或是貼上自訂的封面圖片網址 (URL):</span>
                  <input
                    type="url"
                    placeholder="https://example.com/your-photo.jpg"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              {/* 旅遊札記 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">旅遊札記 & 心得日記</label>
                <textarea
                  rows={4}
                  placeholder="寫下這趟旅程令人難忘的瞬間、品嚐過的美食、或是給未來的旅行攻略..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition leading-relaxed"
                ></textarea>
              </div>

              {/* Modal 按鈕操作列 */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-750 transition active:scale-98"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition active:scale-98 shadow-md"
                >
                  儲存紀錄
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 全域淡入淡出通知提示 (Toast) */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border text-sm font-bold ${
            toast.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
              : "bg-red-50 dark:bg-red-950/80 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800"
          }`}>
            <span>{toast.type === "success" ? "✅" : "❌"}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
