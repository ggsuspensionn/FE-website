
import * as XLSX from "xlsx";

// Color constants for styling
const COLORS = {
  PRIMARY_BLUE: "FF4472C4",
  LIGHT_BLUE: "FFD5E3F0",
  HEADER_GRAY: "FF595959",
  LIGHT_GRAY: "FFF2F2F2",
  GREEN: "FF70AD47",
  LIGHT_GREEN: "FFE2EFDA",
  ORANGE: "FFED7D31",
  LIGHT_ORANGE: "FFFCE4D6",
  YELLOW: "FFFFC000",
  RED: "FFE74C3C",
  WHITE: "FFFFFFFF",
  BLACK: "FF000000",
};

// Type definitions
interface LayananDetail {
  layanan: string;
  bagianMotor: string;
  bagianMotor2: string;
}

interface DataLainnya {
  keteranganCancel?: string;
}

interface MotorData {
  id: number;
  nama: string;
  plat: string;
  noWA: string;
  layanan: string;
  subcategory: string;
  motor: string;
  bagianMotor: string;
  bagianMotor2: string;
  hargaLayanan: number;
  sumber_info: string;
  sudah_chat: string;
  spareparts: any[];
  totalHarga: number;
  data_lainnya: DataLainnya;
  klaim_garansi: string;
  status: string;
  gerai: string;
  waktu: string;
  layanan_details: LayananDetail[];
}

interface GeraiData {
  id: number;
  gerai: string;
  status: string;
  data: MotorData[];
}

// Main export function with enhanced styling
export const exportToExcel = (data: GeraiData[], selectedDate: any) => {
  // Create a new workbook with properties
  const workbook = XLSX.utils.book_new();

  // Set workbook properties for professional look
  workbook.Props = {
    Title: `Laporan ${data[0]?.gerai || "All"} - ${selectedDate}`,
    Subject: "Laporan Harian Bengkel Motor",
    Author: "Bengkel Motor System",
    CreatedDate: new Date(),
    Company: "Bengkel Motor",
  };

  // Process data for each gerai
  data.forEach((geraiItem) => {
    const worksheetData = generateWorksheetData(geraiItem, selectedDate);

    // Create worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths for better appearance
    const columnWidths = [
      { wch: 6 }, // NO
      { wch: 18 }, // MOTOR
      { wch: 16 }, // PLAT MOTOR
      { wch: 45 }, // PENGERJAAN
      { wch: 15 }, // CASH
      { wch: 15 }, // TF
    ];
    worksheet["!cols"] = columnWidths;

    // Apply enhanced styling and merges
    applyWorksheetFormatting(worksheet, worksheetData.length);

    // Set print options for professional output
    worksheet["!printHeader"] = ["A1:F2"];
    worksheet["!margins"] = {
      left: 0.7,
      right: 0.7,
      top: 0.75,
      bottom: 0.75,
      header: 0.3,
      footer: 0.3,
    };
    worksheet["!pageSetup"] = {
      paperSize: 9, // A4
      orientation: "portrait",
      scale: 85,
      fitToWidth: 1,
      fitToHeight: 0,
    };

    // Add worksheet to workbook
    const sheetName = `${geraiItem.gerai}_${selectedDate.split("T")[0]}`;
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  // Generate filename with timestamp
  const filename = `Laporan_${data[0]?.gerai || "All"}_${
    selectedDate.split("T")[0]
  }.xlsx`;

  // Save file
  XLSX.writeFile(workbook, filename);
};

const generateWorksheetData = (geraiItem: GeraiData, selectedDate: string) => {
  const worksheetData: any[][] = [];

  // Header section
  worksheetData.push([geraiItem.gerai.toUpperCase()]);
  worksheetData.push([formatDateIndonesian(selectedDate)]);
  worksheetData.push([]);

  // Table headers
  worksheetData.push(["NO", "MOTOR", "PLAT MOTOR", "PENGERJAAN", "CASH", "TF"]);

  let totalCash = 0;
  let totalTF = 0;
  let rowIndex = 1;

  // Filter data based on status and add rows
  const validData = geraiItem.data.filter((item) => item.status !== "CANCEL");
  const cancelledData = geraiItem.data.filter(
    (item) => item.status === "CANCEL"
  );

  // Add valid data rows
  validData.forEach((item) => {
    const pengerjaan = formatPengerjaan(item);
    const cashAmount = item.totalHarga || item.hargaLayanan || 0;

    worksheetData.push([
      rowIndex,
      item.motor,
      item.plat,
      pengerjaan,
      cashAmount, // Store as number for proper formatting
      0, // TF column - 0 for now as data doesn't specify payment method
    ]);

    totalCash += cashAmount;
    rowIndex++;
  });

  // Add empty rows to reach row 8 if needed
  while (worksheetData.length < 8) {
    worksheetData.push(["", "", "", "", "", ""]);
  }

  // Add totals row
  worksheetData.push(["", "", "", "", totalCash, totalTF]);

  // Add summary section
  worksheetData.push([]);
  worksheetData.push(["", "", "", "", "TF", totalTF]);
  worksheetData.push(["", "", "", "", "CASH", totalCash]);
  worksheetData.push(["", "", "", "", "INCOME", totalCash + totalTF]);

  // Add claims section if there are any
  if (geraiItem.data.some((item) => item.klaim_garansi === "ya")) {
    worksheetData.push([]);
    worksheetData.push([
      "CLAIM GARANSINON BIAYA " +
        formatDateIndonesian(selectedDate).toUpperCase(),
    ]);
    worksheetData.push([
      "NO",
      "MOTOR",
      "PLAT",
      "KETERANGAN",
      "TLG MASUK",
      "TGL CLAIM",
    ]);

    let claimIndex = 1;
    geraiItem.data
      .filter((item) => item.klaim_garansi === "ya")
      .forEach((item) => {
        const tanggalMasuk = formatDate(item.waktu);
        worksheetData.push([
          claimIndex,
          item.motor,
          item.plat,
          formatPengerjaan(item),
          tanggalMasuk,
          tanggalMasuk, // Assuming claim date is same as entry date
        ]);
        claimIndex++;
      });
  }

  // Add cancelled motors section
  if (cancelledData.length > 0) {
    worksheetData.push([]);
    worksheetData.push([
      "MOTOR CANCEL " + formatDateIndonesian(selectedDate).toUpperCase(),
    ]);
    worksheetData.push(["NO", "MOTOR", "PLAT", "KETERANGAN"]);

    cancelledData.forEach((item, index) => {
      worksheetData.push([
        index + 1,
        item.motor,
        item.plat,
        item.data_lainnya.keteranganCancel || "Tidak ada keterangan",
      ]);
    });
  }

  return worksheetData;
};

const applyWorksheetFormatting = (
  worksheet: XLSX.WorkSheet,
  totalRows: number
) => {
  if (!worksheet["!merges"]) worksheet["!merges"] = [];

  // Helper function to get cell reference
  const getCellRef = (row: number, col: number) =>
    XLSX.utils.encode_cell({ r: row, c: col });

  // Helper function to apply cell style
  const applyCellStyle = (cellRef: string, style: any) => {
    if (!worksheet[cellRef]) worksheet[cellRef] = { v: "", t: "s" };
    worksheet[cellRef].s = style;
  };

  // Define professional styles
  const headerStyle = {
    font: { name: "Calibri", sz: 16, bold: true, color: { rgb: COLORS.WHITE } },
    fill: { fgColor: { rgb: COLORS.PRIMARY_BLUE }, patternType: "solid" },
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: COLORS.BLACK } },
      bottom: { style: "medium", color: { rgb: COLORS.BLACK } },
      left: { style: "medium", color: { rgb: COLORS.BLACK } },
      right: { style: "medium", color: { rgb: COLORS.BLACK } },
    },
  };

  const dateHeaderStyle = {
    font: { name: "Calibri", sz: 14, bold: true, color: { rgb: COLORS.WHITE } },
    fill: { fgColor: { rgb: COLORS.HEADER_GRAY }, patternType: "solid" },
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: COLORS.BLACK } },
      bottom: { style: "thin", color: { rgb: COLORS.BLACK } },
      left: { style: "medium", color: { rgb: COLORS.BLACK } },
      right: { style: "medium", color: { rgb: COLORS.BLACK } },
    },
  };

  const tableHeaderStyle = {
    font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.WHITE } },
    fill: { fgColor: { rgb: COLORS.PRIMARY_BLUE }, patternType: "solid" },
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: COLORS.BLACK } },
      bottom: { style: "medium", color: { rgb: COLORS.BLACK } },
      left: { style: "thin", color: { rgb: COLORS.BLACK } },
      right: { style: "thin", color: { rgb: COLORS.BLACK } },
    },
  };

  const dataRowStyle = (isEven: boolean) => ({
    font: { name: "Calibri", sz: 11 },
    fill: {
      fgColor: { rgb: isEven ? COLORS.LIGHT_BLUE : COLORS.WHITE },
      patternType: "solid",
    },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
      bottom: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
      left: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
      right: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
    },
  });

  const numberCellStyle = (isEven: boolean) => ({
    font: { name: "Calibri", sz: 11 },
    fill: {
      fgColor: { rgb: isEven ? COLORS.LIGHT_BLUE : COLORS.WHITE },
      patternType: "solid",
    },
    alignment: { horizontal: "right", vertical: "center" },
    numFmt: "#,##0", // Number format for Indonesian currency
    border: {
      top: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
      bottom: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
      left: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
      right: { style: "thin", color: { rgb: COLORS.HEADER_GRAY } },
    },
  });

  const summaryHeaderStyle = {
    font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.WHITE } },
    fill: { fgColor: { rgb: COLORS.GREEN }, patternType: "solid" },
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: COLORS.BLACK } },
      bottom: { style: "medium", color: { rgb: COLORS.BLACK } },
      left: { style: "medium", color: { rgb: COLORS.BLACK } },
      right: { style: "medium", color: { rgb: COLORS.BLACK } },
    },
  };

  const summaryValueStyle = {
    font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.BLACK } },
    fill: { fgColor: { rgb: COLORS.LIGHT_GREEN }, patternType: "solid" },
    alignment: { horizontal: "right", vertical: "center" },
    numFmt: "#,##0", // Number format
    border: {
      top: { style: "thin", color: { rgb: COLORS.BLACK } },
      bottom: { style: "thin", color: { rgb: COLORS.BLACK } },
      left: { style: "thin", color: { rgb: COLORS.BLACK } },
      right: { style: "thin", color: { rgb: COLORS.BLACK } },
    },
  };

  const totalRowStyle = {
    font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.BLACK } },
    fill: { fgColor: { rgb: COLORS.YELLOW }, patternType: "solid" },
    alignment: { horizontal: "right", vertical: "center" },
    numFmt: "#,##0", // Number format
    border: {
      top: { style: "medium", color: { rgb: COLORS.BLACK } },
      bottom: { style: "medium", color: { rgb: COLORS.BLACK } },
      left: { style: "thin", color: { rgb: COLORS.BLACK } },
      right: { style: "medium", color: { rgb: COLORS.BLACK } },
    },
  };

  const claimHeaderStyle = {
    font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.WHITE } },
    fill: { fgColor: { rgb: COLORS.ORANGE }, patternType: "solid" },
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: COLORS.BLACK } },
      bottom: { style: "medium", color: { rgb: COLORS.BLACK } },
      left: { style: "medium", color: { rgb: COLORS.BLACK } },
      right: { style: "medium", color: { rgb: COLORS.BLACK } },
    },
  };

  const cancelHeaderStyle = {
    font: { name: "Calibri", sz: 12, bold: true, color: { rgb: COLORS.WHITE } },
    fill: { fgColor: { rgb: COLORS.RED }, patternType: "solid" },
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "medium", color: { rgb: COLORS.BLACK } },
      bottom: { style: "medium", color: { rgb: COLORS.BLACK } },
      left: { style: "medium", color: { rgb: COLORS.BLACK } },
      right: { style: "medium", color: { rgb: COLORS.BLACK } },
    },
  };

  // Apply header styles (row 0 - Gerai name)
  for (let col = 0; col < 6; col++) {
    applyCellStyle(getCellRef(0, col), headerStyle);
  }

  // Apply date header styles (row 1 - Date)
  for (let col = 0; col < 6; col++) {
    applyCellStyle(getCellRef(1, col), dateHeaderStyle);
  }

  // Apply table header styles (row 3 - column headers)
  for (let col = 0; col < 6; col++) {
    applyCellStyle(getCellRef(3, col), tableHeaderStyle);
  }

  // Apply data row styles (rows 4-8)
  for (let row = 4; row < 9; row++) {
    const isEven = (row - 4) % 2 === 0;
    for (let col = 0; col < 4; col++) {
      applyCellStyle(getCellRef(row, col), dataRowStyle(isEven));
    }
    // Apply number styles to CASH and TF columns
    applyCellStyle(getCellRef(row, 4), numberCellStyle(isEven));
    applyCellStyle(getCellRef(row, 5), numberCellStyle(isEven));
  }

  // Apply total row styles (row 9)
  for (let col = 0; col < 4; col++) {
    applyCellStyle(getCellRef(9, col), dataRowStyle(false));
  }
  applyCellStyle(getCellRef(9, 4), totalRowStyle);
  applyCellStyle(getCellRef(9, 5), totalRowStyle);

  // Apply summary section styles (rows 11-13)
  for (let row = 11; row < 14; row++) {
    for (let col = 0; col < 4; col++) {
      applyCellStyle(getCellRef(row, col), {
        font: { name: "Calibri", sz: 11 },
      });
    }
    applyCellStyle(getCellRef(row, 4), summaryHeaderStyle);
    applyCellStyle(getCellRef(row, 5), summaryValueStyle);
  }

  // Find and style claim section
  let currentRow = 15;
  if (
    worksheet[getCellRef(currentRow, 0)]?.v
      ?.toString()
      .includes("CLAIM GARANSINON")
  ) {
    // Style claim header
    for (let col = 0; col < 6; col++) {
      applyCellStyle(getCellRef(currentRow, col), claimHeaderStyle);
    }
    currentRow++;

    // Style claim table headers
    for (let col = 0; col < 6; col++) {
      applyCellStyle(getCellRef(currentRow, col), {
        ...tableHeaderStyle,
        fill: { fgColor: { rgb: COLORS.ORANGE }, patternType: "solid" },
      });
    }
    currentRow++;

    // Style claim data rows
    while (currentRow < totalRows && worksheet[getCellRef(currentRow, 0)]?.v) {
      if (
        worksheet[getCellRef(currentRow, 0)]?.v
          ?.toString()
          .includes("MOTOR CANCEL")
      )
        break;

      const isEven = (currentRow - 17) % 2 === 0;
      for (let col = 0; col < 6; col++) {
        applyCellStyle(getCellRef(currentRow, col), {
          ...dataRowStyle(isEven),
          fill: {
            fgColor: { rgb: isEven ? COLORS.LIGHT_ORANGE : COLORS.WHITE },
            patternType: "solid",
          },
        });
      }
      currentRow++;
    }
  }

  // Find and style cancel section
  for (let row = 15; row < totalRows; row++) {
    const cellValue = worksheet[getCellRef(row, 0)]?.v?.toString();
    if (cellValue && cellValue.includes("MOTOR CANCEL")) {
      // Style cancel header
      for (let col = 0; col < 4; col++) {
        applyCellStyle(getCellRef(row, col), cancelHeaderStyle);
      }

      // Style cancel table headers
      row++;
      for (let col = 0; col < 4; col++) {
        applyCellStyle(getCellRef(row, col), {
          ...tableHeaderStyle,
          fill: { fgColor: { rgb: COLORS.RED }, patternType: "solid" },
        });
      }

      // Style cancel data rows
      row++;
      while (row < totalRows && worksheet[getCellRef(row, 0)]?.v) {
        const isEven = (row - (row - 2)) % 2 === 0;
        for (let col = 0; col < 4; col++) {
          applyCellStyle(getCellRef(row, col), {
            ...dataRowStyle(isEven),
            fill: {
              fgColor: { rgb: isEven ? "#FFE6E6" : COLORS.WHITE },
              patternType: "solid",
            },
          });
        }
        row++;
      }
      break;
    }
  }

  // Merge cells for headers
  worksheet["!merges"].push(
    { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }, // Gerai name
    { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } } // Date
  );

  // Find and merge claim header
  for (let row = 15; row < totalRows; row++) {
    const cellValue = worksheet[getCellRef(row, 0)]?.v?.toString();
    if (cellValue && cellValue.includes("CLAIM GARANSINON")) {
      worksheet["!merges"].push({ s: { r: row, c: 0 }, e: { r: row, c: 5 } });
      break;
    }
  }

  // Find and merge cancel header
  for (let row = 15; row < totalRows; row++) {
    const cellValue = worksheet[getCellRef(row, 0)]?.v?.toString();
    if (cellValue && cellValue.includes("MOTOR CANCEL")) {
      worksheet["!merges"].push({ s: { r: row, c: 0 }, e: { r: row, c: 3 } });
      break;
    }
  }

  // Set row heights for better appearance
  if (!worksheet["!rows"]) worksheet["!rows"] = [];
  worksheet["!rows"][0] = { hpx: 25 }; // Header row
  worksheet["!rows"][1] = { hpx: 20 }; // Date row
  worksheet["!rows"][3] = { hpx: 22 }; // Table header row
};

const formatPengerjaan = (item: MotorData): string => {
let {result,service,sparepart}:{result:string[],service:string[],sparepart:string[]} = {result:[],service:[],sparepart:[]}


  if (item.layanan) {
    service.push(item.layanan);
  }

  if (item.bagianMotor && item.bagianMotor !== "kosong") {
    service.push(item.bagianMotor);
  }

  if (item.bagianMotor2 && item.bagianMotor2 !== "kosong") {
    service.push(item.bagianMotor2);
  }

  if (item.spareparts.length > 0) {
    item.spareparts.forEach((sp) => sparepart.push(`${sp.qty} ${sp.name}`));
  }

  result.push(service.join(" "));
  result.push(sparepart.join(" "));
  return result.join(" + ") || "Tidak ada keterangan";
};

const formatDateIndonesian = (dateString: string): string => {
    const [day, month, year] = dateString.split('-');
    const fullYear = 2000 + parseInt(year); // Convert YY to 20YY
    const dayNum = parseInt(day, 10);
    const monthNum = parseInt(month, 10);

    const date = new Date(fullYear, monthNum - 1, dayNum); // month is 0-indexed

    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

// Enhanced Export Button Component with beautiful styling
export const ExportButton: React.FC<{
  data: any;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "success" | "info";
  date?: string;
}> = ({ data, date, className = "", size = "md", variant = "primary" }) => {
  const handleExport = () => {
    if (data.length === 0) return; // Prevent export if no data
    exportToExcel(data, date);
  };

  const sizeClasses = {
    sm: "px-3 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const variantClasses = {
    primary:
      "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800",
    success:
      "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800",
    info: "bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800",
  };

  return (
    <button
      onClick={handleExport}
      className={`${sizeClasses[size]} ${variantClasses[variant]} text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200 flex items-center gap-2 ${className} ${data.length === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      Download Laporan
    </button>
  );
};
