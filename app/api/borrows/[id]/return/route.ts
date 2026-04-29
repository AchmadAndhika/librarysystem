const HONO_URL = process.env.HONO_URL || "http://localhost:3001";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // ✅ params adalah Promise
) {
  // ✅ FIX: await params dulu sebelum akses .id
  const { id } = await params;

  try {
    console.log("🔄 Processing return for borrow ID:", id);

    const res = await fetch(`${HONO_URL}/api/borrows/${id}/return`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: request.headers.get("cookie") || "",
      },
    });

    console.log("📡 Backend response status:", res.status);

    // ✅ FIX: cek content-type sebelum .json() supaya tidak error parsing
    const contentType = res.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json")
      ? await res.json()
      : { message: await res.text() };

    console.log("📦 Backend response:", data);

    if (!res.ok) {
      return Response.json(
        { status: false, message: data.message || "Failed to return book" },
        { status: res.status }
      );
    }

    return Response.json({
      status: true,
      message: "Book returned successfully",
      data,
    });
  } catch (error) {
    console.error("❌ Return API error:", error);
    return Response.json(
      { status: false, message: "Backend not reachable", error: String(error) },
      { status: 500 }
    );
  }
}