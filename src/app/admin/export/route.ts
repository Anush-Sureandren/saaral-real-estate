import { admin, check } from "@/data";
export async function GET() {
  const c = await admin(),
    keys = [
      "id",
      "created_at",
      "name",
      "phone",
      "email",
      "message",
      "status",
      "property_id",
    ],
    lines = [keys.join(",")];
  for (let start = 0; ; start += 500) {
    const rows = check(
      await c
        .from("enquiries")
        .select("*")
        .order("id")
        .range(start, start + 499),
    );
    for (const row of rows)
      lines.push(
        keys
          .map((k) => {
            const v = String(row[k] ?? "");
            return (
              '"' +
              (/^\s*[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"'
            );
          })
          .join(","),
      );
    if (rows.length < 500) break;
  }
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv;charset=utf-8",
      "Content-Disposition": "attachment; filename=enquiries.csv",
      "Cache-Control": "private, no-store",
    },
  });
}
