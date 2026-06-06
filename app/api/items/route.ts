import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// 強制為動態路由，避免 Next.js 於編譯期間將 GET 請求靜態快取
export const dynamic = "force-dynamic";

// 定義旅遊紀錄的 TypeScript 介面
export interface TravelItem {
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

// 取得資料檔案的絕對路徑 (於專案根目錄下的 data 目錄)
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "data.json");

// 讀取 JSON 檔案內容的輔助函式
async function readData(): Promise<TravelItem[]> {
  try {
    // 檢查目錄是否存在，若不存在則建立
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // 讀取檔案
    const fileContent = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(fileContent);
  } catch (error: any) {
    // 若檔案不存在 (ENOENT)，則建立一個初始的空陣列檔案並回傳
    if (error.code === "ENOENT") {
      await fs.writeFile(DATA_FILE, "[]", "utf-8");
      return [];
    }
    console.error("讀取資料檔失敗:", error);
    throw new Error("無法讀取資料檔");
  }
}

// 寫入 JSON 檔案內容的輔助函式
async function writeData(data: TravelItem[]): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("寫入資料檔失敗:", error);
    throw new Error("無法儲存資料");
  }
}

// 1. GET: 取得所有旅遊紀錄
export async function GET() {
  try {
    const items = await readData();
    // 依據創建時間由新到舊排序
    const sortedItems = [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return NextResponse.json(sortedItems);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "伺服器發生錯誤" },
      { status: 500 }
    );
  }
}

// 2. POST: 新增一筆旅遊紀錄
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, destination, startDate, endDate, rating, cost, category, coverImage, notes } = body;

    // 必填欄位驗證
    if (!title || !destination || !startDate || !endDate || !category) {
      return NextResponse.json(
        { error: "請填寫所有必填欄位 (標題、目的地、啟程與回程日期、分類)" },
        { status: 400 }
      );
    }

    const items = await readData();
    
    // 建立新旅遊紀錄物件
    const newItem: TravelItem = {
      id: `trip-${Date.now()}`,
      title: String(title).trim(),
      destination: String(destination).trim(),
      startDate: String(startDate),
      endDate: String(endDate),
      rating: Number(rating) || 5,
      cost: Number(cost) >= 0 ? Number(cost) : 0,
      category: String(category).trim(),
      coverImage: String(coverImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80").trim(),
      notes: String(notes || "").trim(),
      createdAt: new Date().toISOString(),
    };

    items.push(newItem);
    await writeData(items);

    return NextResponse.json(newItem, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "新增紀錄失敗" },
      { status: 500 }
    );
  }
}

// 3. PUT: 修改一筆已存在的旅遊紀錄
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, title, destination, startDate, endDate, rating, cost, category, coverImage, notes } = body;

    if (!id) {
      return NextResponse.json(
        { error: "遺失必要的欄位: id" },
        { status: 400 }
      );
    }

    // 必填欄位驗證
    if (!title || !destination || !startDate || !endDate || !category) {
      return NextResponse.json(
        { error: "請填寫所有必填欄位 (標題、目的地、啟程與回程日期、分類)" },
        { status: 400 }
      );
    }

    const items = await readData();
    const itemIndex = items.findIndex((item) => item.id === id);

    if (itemIndex === -1) {
      return NextResponse.json(
        { error: "找不到該筆旅遊紀錄，無法更新" },
        { status: 404 }
      );
    }

    // 更新紀錄內容，保留原本的 id 與 createdAt
    const updatedItem: TravelItem = {
      ...items[itemIndex],
      title: String(title).trim(),
      destination: String(destination).trim(),
      startDate: String(startDate),
      endDate: String(endDate),
      rating: Number(rating) || 5,
      cost: Number(cost) >= 0 ? Number(cost) : 0,
      category: String(category).trim(),
      coverImage: String(coverImage || items[itemIndex].coverImage).trim(),
      notes: String(notes || "").trim(),
    };

    items[itemIndex] = updatedItem;
    await writeData(items);

    return NextResponse.json(updatedItem);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "更新紀錄失敗" },
      { status: 500 }
    );
  }
}

// 4. DELETE: 刪除一筆旅遊紀錄
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "遺失必要的參數: id" },
        { status: 400 }
      );
    }

    const items = await readData();
    const itemIndex = items.findIndex((item) => item.id === id);

    if (itemIndex === -1) {
      return NextResponse.json(
        { error: "找不到該筆旅遊紀錄，無法刪除" },
        { status: 404 }
      );
    }

    // 過濾掉該筆資料
    const filteredItems = items.filter((item) => item.id !== id);
    await writeData(filteredItems);

    return NextResponse.json({ success: true, message: "已成功刪除該筆旅遊紀錄" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "刪除紀錄失敗" },
      { status: 500 }
    );
  }
}
