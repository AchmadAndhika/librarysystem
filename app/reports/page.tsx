"use client";

import { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import {
  BookOpen,
  CheckCircle,
  ArrowRightLeft,
  Clock,
  RefreshCw,
  Download,
  Search,
} from "lucide-react";

type Book = {
  isbn: string;
  title: string;
  cover: string | null;
  author: string;
  quantity: number;
};
type Borrow = {
  id: number;
  member_name: string;
  title: string;
  book_title: string;
  author: string;
  cover: string | null;
  book_cover: string | null;
  borrow_date: string;
  due_date: string;
  returned_date: string | null;
  status: string;
  user_id: string;
};

function parseLocalDate(dateStr: string): Date {
  const d = new Date(dateStr);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function getStatusStyle(borrow: Borrow) {
  if (borrow.status === "Returned")
    return { label: "Returned", className: "bg-green-100 text-green-700" };
  if (borrow.status === "Overdue")
    return { label: "Overdue", className: "bg-red-100 text-red-600" };
  if (new Date() > parseLocalDate(borrow.due_date))
    return { label: "Overdue", className: "bg-red-100 text-red-600" };
  return { label: "Active", className: "bg-blue-100 text-blue-700" };
}

// ─── Grouped Bar Chart ────────────────────────────────────────────────────────
function BarChart({
  data,
}: {
  data: { month: string; borrowed: number; returned: number }[];
}) {
  const [tooltip, setTooltip] = useState<{
    idx: number;
    month: string;
    borrowed: number;
    returned: number;
  } | null>(null);
  const maxVal = Math.max(...data.map((d) => d.borrowed), 1);

  return (
    <div className="relative h-56 mt-4 select-none">
      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6 pl-8">
        {[4, 3, 2, 1, 0].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-[10px] text-black text-gray-300 w-5 text-right flex-shrink-0 -ml-8">
              {Math.round((i / 4) * maxVal)}
            </span>
            <div className="flex-1 border-t border-dashed text-black border-gray-100" />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 flex items-end gap-2 pl-8 pb-6">
        {data.map((d, idx) => (
          <div
            key={d.month}
            className="flex-1 flex flex-col items-center gap-1 h-full justify-end cursor-pointer"
            onMouseEnter={() => setTooltip({ idx, ...d })}
            onMouseLeave={() => setTooltip(null)}
          >
            <div className="w-full flex items-end justify-center gap-0.5 flex-1">
              <div
                className="w-full rounded-t-md transition-all duration-500"
                style={{
                  height: `${(d.borrowed / maxVal) * 100}%`,
                  minHeight: d.borrowed > 0 ? "4px" : "0",
                  background:
                    tooltip?.idx === idx
                      ? "linear-gradient(to top, #1d4ed8, #60a5fa)"
                      : "linear-gradient(to top, #2563eb, #93c5fd)",
                }}
              />
              <div
                className="w-full rounded-t-md transition-all duration-500"
                style={{
                  height: `${(d.returned / maxVal) * 100}%`,
                  minHeight: d.returned > 0 ? "4px" : "0",
                  background:
                    tooltip?.idx === idx
                      ? "linear-gradient(to top, #059669, #6ee7b7)"
                      : "linear-gradient(to top, #10b981, #a7f3d0)",
                }}
              />
            </div>
            <span className="text-[10px] text-gray-400 font-semibold">
              {d.month}
            </span>
          </div>
        ))}
      </div>

      {tooltip !== null && (
        <div
          className="absolute z-20 bg-gray-900 text-white text-xs rounded-xl px-3 py-2.5 shadow-2xl pointer-events-none"
          style={{
            left: `calc(${(tooltip.idx / data.length) * 100}% + 16px)`,
            bottom: "52px",
          }}
        >
          <p className="font-extrabold mb-1.5 text-gray-200">{tooltip.month}</p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full text-black bg-blue-400 inline-block flex-shrink-0" />
            Borrowed <b className="ml-auto pl-4">{tooltip.borrowed}</b>
          </p>
          <p className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full text-black bg-emerald-400 inline-block flex-shrink-0" />
            Returned <b className="ml-auto pl-4">{tooltip.returned}</b>
          </p>
          <div className="absolute -bottom-1.5 left-4 w-3 h-3 bg-gray-900 rotate-45" />
        </div>
      )}
    </div>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({
  active,
  returned,
  overdue,
}: {
  active: number;
  returned: number;
  overdue: number;
}) {
  const total = active + returned + overdue || 1;
  const size = 148;
  const stroke = 24;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  const segments = [
    { value: returned, color: "#10b981", label: "Returned" },
    { value: active, color: "#3b82f6", label: "Active" },
    { value: overdue, color: "#ef4444", label: "Overdue" },
  ];

  let offset = 0;
  const arcs = segments.map((seg) => {
    const dash = (seg.value / total) * circ;
    const arc = { ...seg, dash, gap: circ - dash, offset };
    offset += dash;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#f3f4f6"
            strokeWidth={stroke}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeDasharray={`${arc.dash} ${arc.gap}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-gray-900">
            {active + returned + overdue}
          </span>
          <span className="text-xs text-gray-400 font-semibold">Total</span>
        </div>
      </div>
      <div className="w-full space-y-2">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: seg.color }}
              />
              <span className="text-gray-500 font-medium">{seg.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-20 bg-gray-100 rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full"
                  style={{
                    width: `${(seg.value / total) * 100}%`,
                    background: seg.color,
                  }}
                />
              </div>
              <span className="text-xs font-extrabold text-gray-800 w-4 text-right">
                {seg.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [booksRes, borrowsRes] = await Promise.all([
        fetch("/api/books"),
        fetch("/api/borrows"),
      ]);
      setBooks((await booksRes.json()).data ?? []);
      setBorrows((await borrowsRes.json()).data ?? []);
    } catch {
      console.error("Gagal fetch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const activeBorrows = borrows.filter((b) => b.status === "Active");
  const returnedBorrows = borrows.filter((b) => b.status === "Returned");
  const overdueBorrows = borrows.filter((b) => b.status === "Overdue");

  // Bar chart — 6 bulan terakhir
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthMap: Record<string, { borrowed: number; returned: number }> = {};
  borrows.forEach((b) => {
    const d = parseLocalDate(b.borrow_date);
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
    if (!monthMap[key]) monthMap[key] = { borrowed: 0, returned: 0 };
    monthMap[key].borrowed++;
    if (b.status === "Returned") monthMap[key].returned++;
  });
  const chartData = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([key, val]) => {
      const [year, month] = key.split("-").map(Number);
      return {
        month: `${monthNames[month]} '${String(year).slice(2)}`,
        ...val,
      };
    });

  const filteredBorrows = borrows.filter(
    (b) =>
      (b.member_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (b.book_title ?? b.title ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  const maxStock = Math.max(...books.map((b) => b.quantity), 1);

  // ── Export CSV ──────────────────────────────────────────────────────────────
  const handleExport = () => {
    if (filteredBorrows.length === 0) return;

    const headers = [
      "No",
      "Member",
      "User ID",
      "Book",
      "Author",
      "Borrow Date",
      "Due Date",
      "Returned Date",
      "Status",
    ];
    const rows = filteredBorrows.map((b, i) => {
      const bookTitle = (b.book_title ?? b.title ?? "-").replace(/,/g, " ");
      const author = (b.author ?? "-").replace(/,/g, " ");
      const memberName = (b.member_name ?? "-").replace(/,/g, " ");
      const borrowDate = parseLocalDate(b.borrow_date).toLocaleDateString(
        "id-ID",
      );
      const dueDate = parseLocalDate(b.due_date).toLocaleDateString("id-ID");
      const returnedDate = b.returned_date
        ? parseLocalDate(b.returned_date).toLocaleDateString("id-ID")
        : "-";
      const status = getStatusStyle(b).label;
      return [
        i + 1,
        memberName,
        b.user_id,
        bookTitle,
        author,
        borrowDate,
        dueDate,
        returnedDate,
        status,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `borrow-history-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Reports
            </h1>
            <p className="text-gray-500 mt-1">
              Library performance overview and statistics
            </p>
          </div>
          <button
            onClick={fetchAll}
            className="p-2.5 text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Total Books",
              value: books.length,
              icon: <BookOpen size={16} />,
              iconBg: "bg-blue-100 text-blue-600",
              sub: "in catalog",
            },
            {
              title: "Active Borrows",
              value: activeBorrows.length,
              icon: <ArrowRightLeft size={16} />,
              iconBg: "bg-orange-100 text-orange-500",
              sub: "ongoing",
            },
            {
              title: "Returned",
              value: returnedBorrows.length,
              icon: <CheckCircle size={16} />,
              iconBg: "bg-green-100 text-green-600",
              sub: "confirmed",
            },
            {
              title: "Overdue",
              value: overdueBorrows.length,
              icon: <Clock size={16} />,
              iconBg: "bg-red-100 text-red-500",
              sub: "need action",
            },
          ].map((s) => (
            <div
              key={s.title}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.iconBg}`}
              >
                {s.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 uppercase tracking-wide">
                    {s.title}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                    {s.sub}
                  </span>
                </div>
                <p className="text-xl font-bold text-gray-900 mt-1">
                  {loading ? "..." : s.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bar Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">
                  Borrow Activity
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Last 6 months — hover bars for details
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full text-black bg-blue-500 inline-block" />{" "}
                  Borrowed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full text-black bg-emerald-400 inline-block" />{" "}
                  Returned
                </span>
              </div>
            </div>
            {chartData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-gray-300 text-sm font-medium mt-4">
                No data yet
              </div>
            ) : (
              <BarChart data={chartData} />
            )}
          </div>

          {/* Donut Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col">
            <div className="mb-5">
              <h3 className="font-extrabold text-gray-900 text-base">
                Borrow Status
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">All time breakdown</p>
            </div>
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <RefreshCw size={24} className="animate-spin text-gray-300" />
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <DonutChart
                  active={activeBorrows.length}
                  returned={returnedBorrows.length}
                  overdue={overdueBorrows.length}
                />
              </div>
            )}
          </div>
        </div>

        {/* Book Stock */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-extrabold text-gray-900 text-base mb-5">
            Book Stock Overview
          </h3>
          <div className="space-y-3">
            {books.map((book) => (
              <div key={book.isbn} className="flex items-center gap-3">
                {book.cover ? (
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-7 h-10 object-cover rounded flex-shrink-0"
                  />
                ) : (
                  <div className="w-7 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                    <BookOpen size={10} className="text-gray-300" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-xs font-bold text-gray-800 truncate pr-2">
                      {book.title}
                    </p>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                        book.quantity > 3
                          ? "bg-green-100 text-green-700"
                          : book.quantity > 0
                            ? "bg-orange-100 text-orange-600"
                            : "bg-red-100 text-red-600"
                      }`}
                    >
                      {book.quantity} left
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-700 ${
                        book.quantity > 3
                          ? "bg-gradient-to-r from-green-400 to-emerald-300"
                          : book.quantity > 0
                            ? "bg-gradient-to-r from-orange-400 to-amber-300"
                            : "bg-gradient-to-r from-red-400 to-rose-300"
                      }`}
                      style={{ width: `${(book.quantity / maxStock) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Borrow History Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-50 bg-gray-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">
                Borrow History
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {filteredBorrows.length} records{search ? " (filtered)" : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search
                  size={13}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search member or book..."
                  className="pl-8 pr-3 py-2 border text-black placeholder:text-black border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-52"
                />
              </div>
              <button
                onClick={handleExport}
                disabled={filteredBorrows.length === 0}
                className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download size={15} /> Export CSV
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-400">
              <RefreshCw
                size={28}
                className="mx-auto mb-2 animate-spin opacity-40"
              />
              <p className="text-sm font-medium">Loading data...</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50 bg-gray-50/30">
                  {[
                    "Member",
                    "Book",
                    "Borrow Date",
                    "Due Date",
                    "Returned",
                    "Status",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredBorrows.map((borrow) => {
                  const s = getStatusStyle(borrow);
                  const bookTitle = borrow.book_title ?? borrow.title ?? "-";
                  const bookCover = borrow.book_cover ?? borrow.cover;
                  return (
                    <tr
                      key={borrow.id}
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">
                          {borrow.member_name}
                        </p>
                        <p className="text-xs text-gray-400">
                          ID: {borrow.user_id}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {bookCover && (
                            <img
                              src={bookCover}
                              alt={bookTitle}
                              className="w-7 h-10 object-cover rounded flex-shrink-0"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-gray-800 text-xs">
                              {bookTitle}
                            </p>
                            <p className="text-xs text-gray-400">
                              {borrow.author}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        {parseLocalDate(borrow.borrow_date).toLocaleDateString(
                          "id-ID",
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        {parseLocalDate(borrow.due_date).toLocaleDateString(
                          "id-ID",
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        {borrow.returned_date
                          ? parseLocalDate(
                              borrow.returned_date,
                            ).toLocaleDateString("id-ID")
                          : "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${s.className}`}
                        >
                          {s.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {!loading && filteredBorrows.length === 0 && (
            <div className="py-16 text-center text-gray-400">
              <ArrowRightLeft size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-bold">No borrow records found</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
