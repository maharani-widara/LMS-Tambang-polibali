import * as XLSX from "xlsx";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/session";
import { IMPORT_COLUMNS, IMPORT_EXAMPLE_ROW, type ImportType } from "@/lib/import";

export async function GET(req: Request) {
  await requireRole(["ADMIN"]);

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as ImportType | null;
  if (!type || !IMPORT_COLUMNS[type]) {
    return NextResponse.json({ error: "Tipe tidak valid" }, { status: 400 });
  }

  const worksheet = XLSX.utils.aoa_to_sheet([IMPORT_COLUMNS[type], IMPORT_EXAMPLE_ROW[type]]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="template-${type}.xlsx"`,
    },
  });
}
