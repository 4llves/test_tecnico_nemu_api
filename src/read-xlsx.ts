import ExcelJS from "exceljs";
import { cellToString } from "./utils/string-formatter";
import { dateFormatter } from "./utils/date-formatter";
import { RawEvent } from "./types/journey";

export async function readXlsx(filePath: string): Promise<RawEvent[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error("Nenhuma planilha encontrada no arquivo Excel");
  }

  const rows: RawEvent[] = [];

  worksheet.eachRow((row: ExcelJS.Row, rowNumber: number) => {
    if (rowNumber === 1) return;

    rows.push({
      channel: cellToString(row.getCell(1).value),
      campaign: cellToString(row.getCell(2).value),
      medium: cellToString(row.getCell(3).value),
      content: cellToString(row.getCell(4).value),
      session_id: cellToString(row.getCell(5).value)?.trim() || null,
      created_at: dateFormatter(row.getCell(6).value),
    });
  });

  return rows;
}
