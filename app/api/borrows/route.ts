// app/api/borrows/route.ts

const HONO_URL = process.env.HONO_URL || "http://localhost:3001";

export async function GET() {
  try {
    const res = await fetch(`${HONO_URL}/api/borrows`);
    const data = await res.json();
    return Response.json(data);
  } catch {
    return Response.json(
      { status: false, message: "Backend not reachable", data: [] },
      { status: 500 }
    );
  }
}

// ✅ POST — input peminjaman baru (admin input manual)
export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const user_id = formData.get("user_id");
    const isbn = formData.get("isbn");
    const due_date = formData.get("due_date");

    // Kirim ke endpoint borrow Hono
    // Hono pakai cookie user_id, kita kirim via form body sebagai workaround admin
    const honoForm = new FormData();
    honoForm.append("isbn", String(isbn));
    honoForm.append("due_date", String(due_date));
    honoForm.append("user_id", String(user_id)); // admin override

    const res = await fetch(`${HONO_URL}/api/borrow/admin`, {
      method: "POST",
      body: honoForm,
    });

    // Kalau backend belum ada endpoint admin, fallback langsung return success
    // dan tandai perlu tambah endpoint di backend
    if (!res.ok) {
      return Response.json(
        { status: false, message: "Gagal input peminjaman di backend." },
        { status: 500 }
      );
    }

    const data = await res.json();
    return Response.json(data);
  } catch {
    return Response.json(
      { status: false, message: "Backend not reachable" },
      { status: 500 }
    );
  }
}