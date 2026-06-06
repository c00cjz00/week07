# ✈️ 旅遊紀錄網站 Travel Journal

> 高中程式設計期末專題 — 使用 Next.js 16 + TypeScript + Tailwind CSS v4 打造的旅遊回憶管理平台

---

## 📌 專題簡介

「旅遊紀錄網站」是一個讓使用者能夠輕鬆記錄、管理與回顧每一段旅行回憶的全端網頁應用程式。  
不需要資料庫，資料儲存在本地的 JSON 檔案中，前後端以 Next.js App Router 整合於同一個專案內。

---

## ✨ 功能特色

| 功能 | 說明 |
|------|------|
| 📊 **數據統計看板** | 首頁顯示總旅程數、累積花費、平均滿意度與最愛分類 |
| 📈 **分類消費圖表** | 純 CSS 繪製各分類的消費比例長條圖，一目了然 |
| 🔍 **即時搜尋** | 即時搜尋旅程標題、目的地與旅遊日記內容 |
| 🏷️ **分類篩選** | 依「美食、文化、冒險、放鬆、其它」分類快速篩選 |
| ↕️ **多條件排序** | 依日期（新→舊 / 舊→新）、滿意度或花費進行排序 |
| ➕ **新增旅程** | 彈出表單輸入旅程所有資訊，含精美封面選取器 |
| ✏️ **編輯紀錄** | 點擊卡片上的編輯按鈕，修改任何已存旅程資料 |
| 🗑️ **刪除紀錄** | 含防呆確認視窗，安全刪除不需要的紀錄 |
| 🖼️ **精選封面圖庫** | 內建 6 款高畫質旅行風景圖，一鍵套用封面 |
| ⭐ **互動星等評分** | 點擊星星即可設定 1～5 星的旅程滿意度 |
| 🔔 **Toast 通知** | 新增、編輯、刪除時自動彈出成功 / 失敗的提示訊息 |

---

## 🛠️ 技術規格

| 項目 | 使用技術 |
|------|---------|
| 框架 | [Next.js 16](https://nextjs.org/) (App Router) |
| 語言 | [TypeScript 5](https://www.typescriptlang.org/) |
| 樣式 | [Tailwind CSS v4](https://tailwindcss.com/) |
| 資料儲存 | 本地 JSON 檔案 (`data/data.json`) |
| 執行環境 | Node.js (透過 Next.js 內建伺服器) |
| 套件管理 | npm |

---

## 📁 專案檔案結構

```
final-project/
├── app/
│   ├── api/
│   │   └── items/
│   │       └── route.ts      # API 路由 (GET / POST / PUT / DELETE)
│   ├── globals.css            # 全域樣式 (Tailwind CSS v4 設定)
│   ├── layout.tsx             # 根版面配置 (Geist 字型、HTML meta)
│   └── page.tsx               # 主頁面 (前端互動 UI，Client Component)
├── data/
│   └── data.json              # 資料儲存庫 (旅遊紀錄 JSON 陣列)
├── public/                    # 靜態資源
├── package.json               # 專案依賴設定
├── tsconfig.json              # TypeScript 設定
└── README.md                  # 本說明文件
```

---

## 📦 資料格式 (data/data.json)

每一筆旅遊紀錄包含以下欄位：

```json
{
  "id": "trip-1717663200000",
  "title": "京都古都漫步與抹茶巡禮",
  "destination": "日本京都",
  "startDate": "2026-04-10",
  "endDate": "2026-04-14",
  "rating": 5,
  "cost": 42000,
  "category": "文化",
  "coverImage": "https://images.unsplash.com/...",
  "notes": "穿著和服走在清水寺...",
  "createdAt": "2026-04-15T08:30:00.000Z"
}
```

| 欄位 | 型態 | 說明 |
|------|------|------|
| `id` | string | 唯一識別碼 (時間戳記自動產生) |
| `title` | string | 旅程主題標題 |
| `destination` | string | 目的地 (國家/城市) |
| `startDate` | string | 啟程日期 (YYYY-MM-DD) |
| `endDate` | string | 回程日期 (YYYY-MM-DD) |
| `rating` | number | 滿意度評分 (1～5) |
| `cost` | number | 花費金額 (新台幣) |
| `category` | string | 旅遊分類 (美食/文化/冒險/放鬆/其它) |
| `coverImage` | string | 封面圖片 URL |
| `notes` | string | 旅遊日記與心得 |
| `createdAt` | string | 紀錄建立時間 (ISO 8601) |

---

## 🔌 API 端點說明 (app/api/items/route.ts)

| 方法 | 路徑 | 說明 |
|------|------|------|
| `GET` | `/api/items` | 取得所有旅遊紀錄（依建立時間排序） |
| `POST` | `/api/items` | 新增一筆旅遊紀錄 |
| `PUT` | `/api/items` | 更新指定 ID 的旅遊紀錄 |
| `DELETE` | `/api/items?id={id}` | 刪除指定 ID 的旅遊紀錄 |

> **說明**：所有 API 透過 `fs/promises` 讀寫 `data/data.json`，不需要任何資料庫設定。若 `data` 目錄或 `data.json` 不存在，API 會自動建立。

---

## 🚀 本機啟動方式

### 1. 安裝依賴套件

```bash
npm install
```

### 2. 啟動開發伺服器

```bash
npm run dev
```

### 3. 開啟瀏覽器

```
http://localhost:3000
```

---

## 🧪 功能測試步驟

1. **新增旅程**：點擊右上角「新增旅程回憶」→ 填寫表單 → 點擊精美封面圖 → 儲存  
2. **搜尋旅程**：在搜尋框輸入目的地或關鍵字，卡片牆即時更新  
3. **分類篩選**：點擊分類按鈕（如「冒險」），只顯示該分類旅程  
4. **編輯旅程**：點擊任一旅程卡片的「✏️ 編輯」按鈕，修改後儲存  
5. **刪除旅程**：點擊「🗑️ 刪除」按鈕，確認後從資料庫移除  
6. **查看統計**：左側「分類消費比例」圖表會隨資料異動即時重算  

---

## 👨‍💻 專題資訊

- **專題名稱**：旅遊紀錄網站
- **開發環境**：Windows + VS Code
- **GitHub**：[https://github.com/c00cjz00/week07](https://github.com/c00cjz00/week07)
