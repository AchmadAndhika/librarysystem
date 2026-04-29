"use client";

import { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  BookOpen,
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Hash,
  BookMarked,
} from "lucide-react";

type Book = {
  isbn: string;
  title: string;
  cover: string | null;
  author: string;
  quantity: number;
  synopsis: string | null;
};

type BorrowRecord = {
  id: number;
  user_id: number;
  isbn: string;
  borrow_date: string;
  due_date: string;
  returned_date: string | null;
  member_name?: string;
  member_id_code?: string;
  book_title?: string;
  book_cover?: string | null;
};

type Member = {
  id: string;
  name: string;
  email: string;
  role_id: number;
};

// ─── BookModal (tidak diubah) ─────────────────────────────────────────────────

function BookModal({
  editBook,
  onClose,
  onSaved,
}: {
  editBook: Book | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!editBook;
  const [form, setForm] = useState({
    isbn: editBook?.isbn ?? "",
    title: editBook?.title ?? "",
    cover: editBook?.cover ?? "",
    author: editBook?.author ?? "",
    quantity: editBook?.quantity ?? 1,
    synopsis: editBook?.synopsis ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.isbn.trim() || !form.title.trim() || !form.author.trim()) {
      setError("ISBN, Title, dan Author wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      if (isEdit) formData.append("old_isbn", editBook!.isbn);
      Object.entries(form).forEach(([k, v]) => formData.append(k, String(v)));
      await fetch("/api/books", { method: "POST", body: formData });
      onSaved();
      onClose();
    } catch {
      setError("Gagal menyimpan. Pastikan backend Hono jalan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-extrabold text-gray-900">
            {isEdit ? "Edit Book" : "Add New Book"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
              ISBN
            </label>
            <input
              value={form.isbn}
              onChange={(e) => setForm((p) => ({ ...p, isbn: e.target.value }))}
              placeholder="e.g. 9786020332949"
              className="w-full border text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Title
              </label>
              <input
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Book title"
                className="w-full border text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Author
              </label>
              <input
                value={form.author}
                onChange={(e) =>
                  setForm((p) => ({ ...p, author: e.target.value }))
                }
                placeholder="Author name"
                className="w-full border  text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) =>
                  setForm((p) => ({ ...p, quantity: Number(e.target.value) }))
                }
                className="w-full border  text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Cover URL
              </label>
              <input
                value={form.cover}
                onChange={(e) =>
                  setForm((p) => ({ ...p, cover: e.target.value }))
                }
                placeholder="https://..."
                className="w-full border  text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
              Synopsis
            </label>
            <textarea
              value={form.synopsis}
              onChange={(e) =>
                setForm((p) => ({ ...p, synopsis: e.target.value }))
              }
              placeholder="Short synopsis..."
              rows={3}
              className="w-full border  text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white resize-none"
            />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-100 cursor-pointer disabled:opacity-50"
          >
            {loading ? "Saving..." : isEdit ? "Save Changes" : "Add Book"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── BorrowModal (tidak diubah) ───────────────────────────────────────────────

function BorrowModal({
  books,
  onClose,
  onSaved,
}: {
  books: Book[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [members, setMembers] = useState<Member[]>([]);
  const [form, setForm] = useState({ user_id: "", isbn: "", due_date: "" });
  const [loading, setLoading] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((json) => {
        setMembers((json.data ?? []).filter((u: Member) => u.role_id === 2));
      })
      .catch(() => setError("Gagal fetch members"))
      .finally(() => setLoadingMembers(false));
  }, []);

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split("T")[0];
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 7);
  const maxDateStr = maxDate.toISOString().split("T")[0];

  const selectedBook = books.find((b) => b.isbn === form.isbn);

  const handleSubmit = async () => {
    if (!form.user_id || !form.isbn || !form.due_date) {
      setError("Semua field wajib diisi.");
      return;
    }
    if (selectedBook && selectedBook.quantity <= 0) {
      setError("Stok buku habis.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("user_id", form.user_id);
      formData.append("isbn", form.isbn);
      formData.append("due_date", form.due_date);
      const res = await fetch("/api/borrows", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!json.status) {
        setError(json.message ?? "Gagal input peminjaman.");
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1500);
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {success ? (
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <CheckCircle2 size={52} className="text-green-500" />
            <p className="font-extrabold text-gray-900 text-lg">
              Peminjaman Berhasil!
            </p>
            <p className="text-sm text-gray-500">
              Data peminjaman telah disimpan.
            </p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <BookMarked size={16} className="text-blue-600" />
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">
                  Input Peminjaman
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {error && (
                <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Member
                </label>
                {loadingMembers ? (
                  <p className="text-xs text-gray-400">Loading members...</p>
                ) : (
                  <select
                    value={form.user_id}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, user_id: e.target.value }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-black focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
                  >
                    <option value="">-- Pilih Member --</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Buku
                </label>
                <select
                  value={form.isbn}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isbn: e.target.value }))
                  }
                  className="w-full border text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
                >
                  <option value="">-- Pilih Buku --</option>
                  {books
                    .filter((b) => b.quantity > 0)
                    .map((b) => (
                      <option key={b.isbn} value={b.isbn}>
                        {b.title} — stok: {b.quantity}
                      </option>
                    ))}
                </select>
              </div>
              {selectedBook && (
                <div className="flex gap-3 text-black bg-blue-50 rounded-xl p-3 border border-blue-100">
                  {selectedBook.cover ? (
                    <img
                      src={selectedBook.cover}
                      alt={selectedBook.title}
                      className="w-10 h-14 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-14 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <BookOpen size={14} className="text-blue-400" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">
                      {selectedBook.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {selectedBook.author}
                    </p>
                    <p className="text-xs text-blue-600 font-bold mt-1">
                      Stok: {selectedBook.quantity}
                    </p>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Tanggal Kembali (maks. 7 hari)
                </label>
                <input
                  type="date"
                  min={minDateStr}
                  max={maxDateStr}
                  value={form.due_date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, due_date: e.target.value }))
                  }
                  className="w-full border text-black placeholder:text-black border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 focus:bg-white"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-100 cursor-pointer disabled:opacity-50"
              >
                <BookMarked size={15} />
                {loading ? "Menyimpan..." : "Input Peminjaman"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── ReturnConfirmModal — FIX UTAMA ──────────────────────────────────────────

function ReturnConfirmModal({
  record,
  onClose,
  onConfirmed,
}: {
  record: BorrowRecord;
  onClose: () => void;
  onConfirmed: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const isOverdue =
    !record.returned_date && new Date(record.due_date) < new Date();

  const handleReturn = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/borrows/${record.id}/return`, {
        method: "PATCH",
      });
      const json = await res.json();

      if (!res.ok || !json.status) {
        alert(json.message ?? "Gagal memproses pengembalian.");
        return;
      }

      setDone(true);

      // ✅ FIX: tunggu animasi selesai, lalu:
      // 1. onConfirmed() → refetch borrows dari server (data fresh)
      // 2. onClose() → reset confirmRecord ke null di parent
      setTimeout(() => {
        onConfirmed(); // refetch dulu
        onClose(); // baru tutup — ini yang reset confirmRecord
      }, 1500);
    } catch {
      alert("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {done ? (
          <div className="p-10 flex flex-col items-center text-center gap-3">
            <CheckCircle2 size={52} className="text-green-500" />
            <p className="font-extrabold text-gray-900 text-lg">
              Book Returned!
            </p>
            <p className="text-sm text-gray-500">
              "{record.book_title ?? record.isbn}" has been successfully
              processed.
            </p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">
                Confirm Book Return
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-500">
                Verify the book condition before completing the process.
              </p>
              <div className="flex gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                {record.book_cover ? (
                  <img
                    src={record.book_cover}
                    alt={record.book_title}
                    className="w-14 h-20 object-cover rounded-lg shadow"
                  />
                ) : (
                  <div className="w-14 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                    <BookOpen size={20} className="text-gray-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-blue-600 mb-0.5">
                    Borrowed by:{" "}
                    {record.member_name ?? `User #${record.user_id}`}
                    {record.member_id_code ? ` (${record.member_id_code})` : ""}
                  </p>
                  <p className="font-extrabold text-gray-900 text-base truncate">
                    {record.book_title ?? record.isbn}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Borrow ID: BR-{record.id} · Due:{" "}
                    {new Date(record.due_date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  {isOverdue && (
                    <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">
                      <AlertCircle size={11} /> Overdue
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
              >
                No, Cancel
              </button>
              <button
                onClick={handleReturn}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-100 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 size={15} />
                {loading ? "Processing..." : "Yes, Process Return"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── BookReturnSection — FIX UTAMA ───────────────────────────────────────────

function BookReturnSection({
  borrows,
  loading,
  onReturnDone,
}: {
  borrows: BorrowRecord[];
  loading: boolean;
  onReturnDone: () => void;
}) {
  const [search, setSearch] = useState("");
  const [confirmRecord, setConfirmRecord] = useState<BorrowRecord | null>(null);

  // ✅ FIX: filter hanya yang returned_date masih null (belum dikembalikan)
  // Ini yang bikin tombol Return hilang setelah data di-refetch
  const active = borrows.filter(
    (b) => b.returned_date === null || b.returned_date === undefined,
  );

  const filtered = active.filter((b) => {
    const q = search.toLowerCase();
    return (
      (b.book_title ?? b.isbn).toLowerCase().includes(q) ||
      (b.member_name ?? "").toLowerCase().includes(q) ||
      b.isbn.includes(q) ||
      String(b.id).includes(q)
    );
  });

  const overdueCount = active.filter(
    (b) => new Date(b.due_date) < new Date(),
  ).length;

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
            <RotateCcw size={18} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-gray-900">
              Book Return
            </h2>
            <p className="text-xs text-gray-400">
              Initiate a return by searching for the book or member
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold text-gray-500">
          <span className="flex items-center gap-1.5">
            <Clock size={12} className="text-gray-400" />
            {active.length} Active
          </span>
          {overdueCount > 0 && (
            <span className="flex items-center gap-1.5 text-orange-500">
              <AlertCircle size={12} />
              {overdueCount} Overdue
            </span>
          )}
        </div>
      </div>
      <div className="px-6 py-4 border-b border-gray-50">
        <div className="relative max-w-sm">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search size={14} />
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, member, ISBN, or Borrow ID..."
            className="block w-full pl-10 pr-3 py-2.5 border  text-black placeholder:text-black border-gray-200 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
        </div>
      </div>
      <div className="divide-y divide-gray-50">
        {loading ? (
          <div className="py-12 text-center text-gray-400">
            <RefreshCw
              size={28}
              className="mx-auto mb-2 animate-spin opacity-40"
            />
            <p className="text-sm font-bold">Loading borrow records...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <RotateCcw size={36} className="mx-auto mb-2 opacity-20" />
            <p className="text-sm font-bold">
              {search ? "No matching borrow records" : "No active borrows"}
            </p>
          </div>
        ) : (
          filtered.map((record) => {
            const overdue = new Date(record.due_date) < new Date();
            return (
              <div
                key={record.id}
                className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/80 transition-colors"
              >
                {record.book_cover ? (
                  <img
                    src={record.book_cover}
                    alt={record.book_title}
                    className="w-10 h-14 object-cover rounded-lg shadow-sm flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-14 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen size={14} className="text-gray-300" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm truncate">
                    {record.book_title ?? record.isbn}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <User size={11} />
                      {record.member_name ?? `User #${record.user_id}`}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Hash size={11} />
                      BR-{record.id}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-gray-400">Due</p>
                  <p
                    className={`text-xs font-bold mt-0.5 ${overdue ? "text-red-500" : "text-gray-600"}`}
                  >
                    {new Date(record.due_date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  {overdue && (
                    <span className="text-[10px] font-bold text-red-400">
                      OVERDUE
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setConfirmRecord(record)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer flex-shrink-0"
                >
                  <RotateCcw size={13} /> Return
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* ✅ FIX: onClose reset confirmRecord → row hilang dari list */}
      {confirmRecord && (
        <ReturnConfirmModal
          record={confirmRecord}
          onClose={() => setConfirmRecord(null)}
          onConfirmed={onReturnDone}
        />
      )}
    </section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingBorrows, setLoadingBorrows] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoadingBooks(true);
    try {
      const res = await fetch("/api/books");
      const json = await res.json();
      setBooks(json.data ?? []);
    } catch {
      console.error("Gagal fetch books");
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  const fetchBorrows = useCallback(async () => {
    setLoadingBorrows(true);
    try {
      const res = await fetch("/api/borrows");
      const json = await res.json();
      setBorrows(json.data ?? []);
    } catch {
      console.error("Gagal fetch borrows");
    } finally {
      setLoadingBorrows(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
    fetchBorrows();
  }, [fetchBooks, fetchBorrows]);

  const handleDelete = async (isbn: string, title: string) => {
    if (!confirm(`Hapus "${title}"?`)) return;
    await fetch(`/api/books/${isbn}`, { method: "DELETE" });
    fetchBooks();
  };

  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.isbn.includes(search),
  );

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Manage Books
            </h1>
            <p className="text-gray-500 mt-1">
              {books.length} books in the library catalog
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                fetchBooks();
                fetchBorrows();
              }}
              className="p-2.5 text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
            >
              <RefreshCw size={16} />
            </button>
            <button
              onClick={() => setShowBorrowModal(true)}
              className="flex items-center gap-2 py-3 px-5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100 cursor-pointer"
            >
              <BookMarked size={18} /> Input Peminjaman
            </button>
            <button
              onClick={() => {
                setEditBook(null);
                setShowModal(true);
              }}
              className="flex items-center gap-2 py-3 px-5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 cursor-pointer"
            >
              <Plus size={18} /> Add New Book
            </button>
          </div>
        </div>

        <BookReturnSection
          borrows={borrows}
          loading={loadingBorrows}
          onReturnDone={() => {
            fetchBorrows();
            fetchBooks();
          }}
        />

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-gray-900">
              Book Catalog
            </h2>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Search size={14} />
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, author, or ISBN..."
                className="block w-full pl-10 pr-3 py-2.5 border  text-black placeholder:text-black border-gray-200 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {loadingBooks ? (
              <div className="py-20 text-center text-gray-400">
                <RefreshCw
                  size={32}
                  className="mx-auto mb-3 animate-spin opacity-40"
                />
                <p className="font-bold">Loading books...</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/80">
                    {[
                      "Cover",
                      "Title",
                      "Author",
                      "ISBN",
                      "Stock",
                      "Actions",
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
                  {filtered.map((book) => (
                    <tr
                      key={book.isbn}
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="px-6 py-4">
                        {book.cover ? (
                          <img
                            src={book.cover}
                            alt={book.title}
                            className="w-10 h-14 object-cover rounded shadow-sm"
                          />
                        ) : (
                          <div className="w-10 h-14 bg-gray-100 rounded flex items-center justify-center">
                            <BookOpen size={14} className="text-gray-300" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{book.title}</p>
                        {book.synopsis && (
                          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1 max-w-xs">
                            {book.synopsis}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500">{book.author}</td>
                      <td className="px-6 py-4 text-gray-400 text-xs font-mono">
                        {book.isbn}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            book.quantity > 3
                              ? "bg-green-100 text-green-700"
                              : book.quantity > 0
                                ? "bg-orange-100 text-orange-700"
                                : "bg-red-100 text-red-600"
                          }`}
                        >
                          {book.quantity} left
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditBook(book);
                              setShowModal(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(book.isbn, book.title)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loadingBooks && filtered.length === 0 && (
              <div className="py-20 text-center text-gray-400">
                <BookOpen size={48} className="mx-auto mb-3 opacity-30" />
                <p className="font-bold">No books found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <BookModal
          editBook={editBook}
          onClose={() => {
            setShowModal(false);
            setEditBook(null);
          }}
          onSaved={fetchBooks}
        />
      )}
      {showBorrowModal && (
        <BorrowModal
          books={books}
          onClose={() => setShowBorrowModal(false)}
          onSaved={() => {
            fetchBooks();
            fetchBorrows();
          }}
        />
      )}
    </AdminLayout>
  );
}
