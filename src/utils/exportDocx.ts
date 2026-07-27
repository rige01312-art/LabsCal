import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  Header,
  Footer,
  SimpleField
} from 'docx';
import { saveAs } from 'file-saver';

export interface ExportData {
  sections: {
    kalkulator: boolean;
    produk: boolean;
    fase_gerak: boolean;
    dissolusi: boolean;
  };
  // Kalkulator Kimia
  kalkulatorData: {
    mgPembakuan: string;
    labuPembakuan: string;
    ppmPembakuanResult: number | null;
    ppmAwal: string;
    labuPengenceranMl: string;
    ppmPengenceran: string;
    volumePipetResult: number | null;
  };
  // Produk
  produkData: {
    mgPembakuan: string;
    labuPembakuan: string;
    ppmPembakuanResult: number | null;
    targetPpmPengenceranPembakuan: string;
    labuPengenceranPembakuan: string;
    hasilPengenceranPembakuanmL: number | null;
    ppmKadarProduk: string;
    zatAktifPerKaplet: string;
    rataRata1BobotKaplet: string;
    jumlahKapletDitimbang: string;
    sampleLabels: string[];
    bobot20Kaplet: string[];
    hasilBobot20List: (number | null)[];
    targetPpm: string;
    targetLabuMl: string;
    targetZatAktifPerKaplet: string;
    hasilMgZatAktifTarget: number | null;
    bobotPenimbanganTargetList: (number | null)[];
    targetPengenceranPpm: string;
    ukuranLabuPengenceran: string;
    hasilPengenceranPpmmL: number | null;
  };
  // Fase Gerak & Media
  faseGerakData: {
    jumlahJenisReagen: number;
    volumeTotalFgMedia: string;
    calculatedReagents: Array<{
      nama: string;
      perbandingan: number;
      volumeHasil: number | null;
      isValid: boolean;
    }>;
    namaReagenLiquid: string;
    persenKemurnian: string;
    massaJenis: string;
    beratMolekul: string;
    targetNormalitas: string;
    volumePembuatanLiquid: string;
    normalitasPekatN1: number | null;
    volumePipetV1: number | null;
    namaReagenSolid?: string;
    targetNormalitasPadatan?: string;
    bmPadatan?: string;
    volumeSolventPadatan?: string;
    hasilGramPadatan?: number | null;
    hasilMgPadatan?: number | null;
  };
  // Dissolusi
  dissolusiData: {
    pembakuan: {
      mgZatAktif: string;
      labuMl: string;
      ppmResult: number | null;
    };
    pengenceran: {
      ppmAwal: string;
      labuPengenceranMl: string;
      ppmPengenceran: string;
      volumePipetResult: number | null;
    };
    ujiDissolusi: {
      vesselMl: string;
      labuUkurDissolusi: string;
      jumlahZatAktif: number;
      namaZat1: string;
      mg1Val: number;
      ppmZat1: number | null;
      namaZat2: string;
      mg2Val: number;
      ppmZat2: number | null;
      namaZat3: string;
      mg3Val: number;
      ppmZat3: number | null;
      targetPpmDissolusi: string;
      labuPengenceranDissolusi: string;
      hasilAlikuotDissolusi1: number | null;
      hasilAlikuotDissolusi2: number | null;
      hasilAlikuotDissolusi3: number | null;
    };
  };
}

const PRINTABLE_WIDTH_DXA = 9638; // Printable width on A4 page with 2 cm margins (11906 - 2268)

const formatNum = (val: number | null | undefined, decimals = 4): string => {
  if (val === null || val === undefined || isNaN(val)) return '-';
  return val.toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
};

const tableBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '0F172A' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '0F172A' },
  left: { style: BorderStyle.SINGLE, size: 2, color: 'CBD5E1' },
  right: { style: BorderStyle.SINGLE, size: 2, color: 'CBD5E1' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' },
  insideVertical: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' },
};

const createHeaderCell = (text: string, widthDxa: number) => {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    shading: { fill: '0F172A' },
    margins: { top: 120, bottom: 120, left: 150, right: 150 },
    children: [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [
          new TextRun({
            text: text || '-',
            bold: true,
            color: 'FFFFFF',
            size: 18, // 9pt
            font: 'Calibri',
          }),
        ],
      }),
    ],
  });
};

const createDataCell = (text: string, isHighlight = false, widthDxa: number) => {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    shading: isHighlight ? { fill: 'F0FDF4' } : { fill: 'FFFFFF' },
    margins: { top: 100, bottom: 100, left: 150, right: 150 },
    children: [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [
          new TextRun({
            text: text || '-',
            bold: isHighlight,
            color: isHighlight ? '047857' : '1E293B',
            size: 18, // 9pt
            font: 'Calibri',
          }),
        ],
      }),
    ],
  });
};

export async function exportToDocx(data: ExportData) {
  const children: (Paragraph | Table)[] = [];

  // 1. Header Title Laporan
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({
          text: 'LAPORAN HASIL PERHITUNGAN KALKULATOR KIMIA',
          bold: true,
          size: 28, // 14pt
          color: '0F172A',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}`,
          italics: true,
          size: 18,
          color: '64748B',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({ children: [new TextRun({ text: '', size: 12 })] }) // Spacer
  );

  // SECTION 1: KALKULATOR KIMIA
  if (data.sections.kalkulator) {
    const k = data.kalkulatorData;
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({
            text: 'I. KALKULATOR KIMIA',
            bold: true,
            size: 22,
            color: '1E3A8A',
            font: 'Calibri',
          }),
        ],
      })
    );

    const col1 = Math.round(PRINTABLE_WIDTH_DXA * 0.35);
    const col2 = Math.round(PRINTABLE_WIDTH_DXA * 0.35);
    const col3 = PRINTABLE_WIDTH_DXA - col1 - col2;

    const calcRows = [
      new TableRow({
        children: [
          createHeaderCell('Parameter / Fitur', col1),
          createHeaderCell('Input Data', col2),
          createHeaderCell('Hasil Perhitungan', col3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('1. Pembakuan PPM', false, col1),
          createDataCell(`mg Zat: ${k.mgPembakuan || '-'} mg | Labu: ${k.labuPembakuan || '-'} ml`, false, col2),
          createDataCell(`${formatNum(k.ppmPembakuanResult)} PPM`, true, col3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('2. Perhitungan Pengenceran PPM', false, col1),
          createDataCell(`PPM Awal: ${k.ppmAwal || '-'} ppm | Labu: ${k.labuPengenceranMl || '-'} ml | Target: ${k.ppmPengenceran || '-'} ppm`, false, col2),
          createDataCell(`${formatNum(k.volumePipetResult)} mL (Vol. Pipet)`, true, col3),
        ],
      }),
    ];

    children.push(
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: calcRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );
  }

  // SECTION 2: PRODUK & PEMBAKUAN
  if (data.sections.produk) {
    const p = data.produkData;
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({
            text: 'II. PRODUK & PEMBAKUAN',
            bold: true,
            size: 22,
            color: '1E3A8A',
            font: 'Calibri',
          }),
        ],
      })
    );

    const pCol1 = Math.round(PRINTABLE_WIDTH_DXA * 0.30);
    const pCol2 = Math.round(PRINTABLE_WIDTH_DXA * 0.40);
    const pCol3 = PRINTABLE_WIDTH_DXA - pCol1 - pCol2;

    const prodRows = [
      new TableRow({
        children: [
          createHeaderCell('Parameter', pCol1),
          createHeaderCell('Input Data', pCol2),
          createHeaderCell('Hasil Perhitungan', pCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Pembakuan Baku', false, pCol1),
          createDataCell(`mg: ${p.mgPembakuan || '-'} mg | Labu: ${p.labuPembakuan || '-'} ml`, false, pCol2),
          createDataCell(`${formatNum(p.ppmPembakuanResult)} PPM`, true, pCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Pengenceran Pembakuan', false, pCol1),
          createDataCell(`Target PPM: ${p.targetPpmPengenceranPembakuan || '-'} ppm | Labu: ${p.labuPengenceranPembakuan || '-'} ml`, false, pCol2),
          createDataCell(`${formatNum(p.hasilPengenceranPembakuanmL)} mL (Pipet)`, true, pCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Kadar PPM Produk', false, pCol1),
          createDataCell(`PPM: ${p.ppmKadarProduk || '-'} | Zat Aktif/Kaplet: ${p.zatAktifPerKaplet || '-'} mg | Rata-rata 1 Kaplet: ${p.rataRata1BobotKaplet || '-'} g`, false, pCol2),
          createDataCell(`Ditimbang: ${p.jumlahKapletDitimbang || '-'} kaplet`, true, pCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Target PPM Sampel', false, pCol1),
          createDataCell(`Target PPM: ${p.targetPpm || '-'} | Labu: ${p.targetLabuMl || '-'} ml | Zat Aktif/Kaplet: ${p.targetZatAktifPerKaplet || '-'} mg`, false, pCol2),
          createDataCell(`${formatNum(p.hasilMgZatAktifTarget)} mg Zat Aktif`, true, pCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Pengenceran PPM Produk', false, pCol1),
          createDataCell(`Target Pengenceran: ${p.targetPengenceranPpm || '-'} ppm | Labu: ${p.ukuranLabuPengenceran || '-'} ml`, false, pCol2),
          createDataCell(`${formatNum(p.hasilPengenceranPpmmL)} mL (Alikuot)`, true, pCol3),
        ],
      }),
    ];

    children.push(
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: prodRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );

    // Tabel detail rincian sampel jika ada bobot sampel yang terisi
    const filledSamples = p.sampleLabels
      .map((label, idx) => ({
        label,
        weight: p.bobot20Kaplet[idx],
        avgRes: p.hasilBobot20List[idx],
        targetPenimbangan: p.bobotPenimbanganTargetList[idx],
      }))
      .filter((s) => s.weight && s.weight.trim() !== '');

    if (filledSamples.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: 'Rincian Penimbangan Sampel Kaplet:',
              bold: true,
              size: 18,
              color: '334155',
              font: 'Calibri',
            }),
          ],
        })
      );

      const sCol1 = Math.round(PRINTABLE_WIDTH_DXA * 0.20);
      const sCol2 = Math.round(PRINTABLE_WIDTH_DXA * 0.30);
      const sCol3 = Math.round(PRINTABLE_WIDTH_DXA * 0.25);
      const sCol4 = PRINTABLE_WIDTH_DXA - sCol1 - sCol2 - sCol3;

      const sampleRows = [
        new TableRow({
          children: [
            createHeaderCell('Sampel', sCol1),
            createHeaderCell('Nilai Ditimbang (g)', sCol2),
            createHeaderCell('Hasil Rata-rata 1 Kaplet (g)', sCol3),
            createHeaderCell('Target Penimbangan (g)', sCol4),
          ],
        }),
        ...filledSamples.map(
          (s) =>
            new TableRow({
              children: [
                createDataCell(s.label, false, sCol1),
                createDataCell(`${s.weight} g`, false, sCol2),
                createDataCell(`${formatNum(s.avgRes, 6)} g`, false, sCol3),
                createDataCell(`${formatNum(s.targetPenimbangan, 6)} g`, true, sCol4),
              ],
            })
        ),
      ];

      children.push(
        new Table({
          width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
          borders: tableBorders,
          rows: sampleRows,
        }),
        new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
      );
    }
  }

  // SECTION 3: FASE GERAK / MEDIA & LIQUID
  if (data.sections.fase_gerak) {
    const fg = data.faseGerakData;
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({
            text: 'III. FASE GERAK / MEDIA & NORMALITAS LIQUID',
            bold: true,
            size: 22,
            color: '1E3A8A',
            font: 'Calibri',
          }),
        ],
      })
    );

    const fgCol1 = Math.round(PRINTABLE_WIDTH_DXA * 0.40);
    const fgCol2 = Math.round(PRINTABLE_WIDTH_DXA * 0.30);
    const fgCol3 = PRINTABLE_WIDTH_DXA - fgCol1 - fgCol2;

    const fgRows = [
      new TableRow({
        children: [
          createHeaderCell('Reagen / Komponen', fgCol1),
          createHeaderCell('Perbandingan Rasio', fgCol2),
          createHeaderCell('Volume Hasil (mL)', fgCol3),
        ],
      }),
      ...fg.calculatedReagents.map(
        (r) =>
          new TableRow({
            children: [
              createDataCell(r.nama, false, fgCol1),
              createDataCell(r.perbandingan ? r.perbandingan.toString() : '-', false, fgCol2),
              createDataCell(r.volumeHasil !== null ? `${formatNum(r.volumeHasil, 2)} mL` : '-', true, fgCol3),
            ],
          })
      ),
    ];

    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Perhitungan Fase Gerak (Volume Total: ${fg.volumeTotalFgMedia || '-'} mL):`,
            bold: true,
            size: 18,
            color: '334155',
            font: 'Calibri',
          }),
        ],
      }),
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: fgRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );

    // Normalitas Liquid
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Penentuan Nilai Normalitas (N) Liquid:',
            bold: true,
            size: 18,
            color: '334155',
            font: 'Calibri',
          }),
        ],
      })
    );

    const lCol1 = Math.round(PRINTABLE_WIDTH_DXA * 0.50);
    const lCol2 = PRINTABLE_WIDTH_DXA - lCol1;

    const liquidRows = [
      new TableRow({
        children: [
          createHeaderCell('Parameter Reagen Liquid', lCol1),
          createHeaderCell('Nilai Parameter / Hasil', lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Nama Reagen Liquid', false, lCol1),
          createDataCell(fg.namaReagenLiquid || '-', false, lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Kemurnian (%) | Massa Jenis ρ (g/mL) | BM (g/mol)', false, lCol1),
          createDataCell(`${fg.persenKemurnian || '-'}% | ${fg.massaJenis || '-'} g/mL | ${fg.beratMolekul || '-'} g/mol`, false, lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Hasil Normalitas Pekat (N1)', false, lCol1),
          createDataCell(`${formatNum(fg.normalitasPekatN1, 4)} N`, true, lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Target Normalitas (N2) & Vol. Pembuatan (V2)', false, lCol1),
          createDataCell(`Target N2: ${fg.targetNormalitas || '-'} N | Vol. V2: ${fg.volumePembuatanLiquid || '-'} mL`, false, lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Hasil Volume Pipet Pekat (V1)', false, lCol1),
          createDataCell(`${formatNum(fg.volumePipetV1, 2)} mL`, true, lCol2),
        ],
      }),
    ];

    children.push(
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: liquidRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );

    // Normalitas Padatan & Penimbangan
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Penentuan Nilai Normalitas (N) Padatan & Penimbangan:',
            bold: true,
            size: 18,
            color: '334155',
            font: 'Calibri',
          }),
        ],
      })
    );

    const solidRows = [
      new TableRow({
        children: [
          createHeaderCell('Parameter Reagen Padatan', lCol1),
          createHeaderCell('Nilai Parameter / Hasil', lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Nama Reagen Padatan', false, lCol1),
          createDataCell(fg.namaReagenSolid || '-', false, lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Target Normalitas (N) | BM / Mr (g/mol) | Vol. Solvent (mL)', false, lCol1),
          createDataCell(`Target N: ${fg.targetNormalitasPadatan || '-'} N | Mr: ${fg.bmPadatan || '-'} g/mol | Vol: ${fg.volumeSolventPadatan || '-'} mL`, false, lCol2),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('Hasil Penimbangan Gram (g)', false, lCol1),
          createDataCell(`${formatNum(fg.hasilGramPadatan, 4)} gram (${formatNum(fg.hasilMgPadatan, 2)} mg)`, true, lCol2),
        ],
      }),
    ];

    children.push(
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: solidRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );
  }

  // SECTION 4: DISSOLUSI
  if (data.sections.dissolusi) {
    const d = data.dissolusiData;
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [
          new TextRun({
            text: 'IV. DISSOLUSI',
            bold: true,
            size: 22,
            color: '0D9488',
            font: 'Calibri',
          }),
        ],
      })
    );

    const dCol1 = Math.round(PRINTABLE_WIDTH_DXA * 0.30);
    const dCol2 = Math.round(PRINTABLE_WIDTH_DXA * 0.40);
    const dCol3 = PRINTABLE_WIDTH_DXA - dCol1 - dCol2;

    const dissRows = [
      new TableRow({
        children: [
          createHeaderCell('Fitur Dissolusi', dCol1),
          createHeaderCell('Input Data', dCol2),
          createHeaderCell('Hasil Perhitungan', dCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('1. Pembakuan Dissolusi', false, dCol1),
          createDataCell(`mg Zat: ${d.pembakuan.mgZatAktif || '-'} mg | Labu: ${d.pembakuan.labuMl || '-'} ml`, false, dCol2),
          createDataCell(`${formatNum(d.pembakuan.ppmResult)} PPM`, true, dCol3),
        ],
      }),
      new TableRow({
        children: [
          createDataCell('2. Perhitungan Pengenceran PPM', false, dCol1),
          createDataCell(`PPM Awal: ${d.pengenceran.ppmAwal || '-'} ppm | Labu: ${d.pengenceran.labuPengenceranMl || '-'} ml | Target: ${d.pengenceran.ppmPengenceran || '-'} ppm`, false, dCol2),
          createDataCell(`${formatNum(d.pengenceran.volumePipetResult)} mL (Vol. Pipet)`, true, dCol3),
        ],
      }),
    ];

    children.push(
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: dissRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );

    // Detail Uji Dissolusi
    const u = d.ujiDissolusi;
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Uji Dissolusi (Vol. Vessel: ${u.vesselMl || '-'} mL | Labu: ${u.labuUkurDissolusi || '-'} mL):`,
            bold: true,
            size: 18,
            color: '334155',
            font: 'Calibri',
          }),
        ],
      })
    );

    const uCol1 = Math.round(PRINTABLE_WIDTH_DXA * 0.25);
    const uCol2 = Math.round(PRINTABLE_WIDTH_DXA * 0.25);
    const uCol3 = Math.round(PRINTABLE_WIDTH_DXA * 0.25);
    const uCol4 = PRINTABLE_WIDTH_DXA - uCol1 - uCol2 - uCol3;

    const ujiRows = [
      new TableRow({
        children: [
          createHeaderCell('Zat Aktif', uCol1),
          createHeaderCell('Penimbangan (mg)', uCol2),
          createHeaderCell('Konsentrasi Dissolusi (PPM)', uCol3),
          createHeaderCell('Alikuot Pengenceran (mL)', uCol4),
        ],
      }),
      new TableRow({
        children: [
          createDataCell(u.namaZat1 || 'Zat Aktif 1', false, uCol1),
          createDataCell(`${formatNum(u.mg1Val)} mg`, false, uCol2),
          createDataCell(`${formatNum(u.ppmZat1)} PPM`, true, uCol3),
          createDataCell(`${formatNum(u.hasilAlikuotDissolusi1)} mL`, true, uCol4),
        ],
      }),
    ];

    if (u.jumlahZatAktif >= 2) {
      ujiRows.push(
        new TableRow({
          children: [
            createDataCell(u.namaZat2 || 'Zat Aktif 2', false, uCol1),
            createDataCell(`${formatNum(u.mg2Val)} mg`, false, uCol2),
            createDataCell(`${formatNum(u.ppmZat2)} PPM`, true, uCol3),
            createDataCell(`${formatNum(u.hasilAlikuotDissolusi2)} mL`, true, uCol4),
          ],
        })
      );
    }

    if (u.jumlahZatAktif >= 3) {
      ujiRows.push(
        new TableRow({
          children: [
            createDataCell(u.namaZat3 || 'Zat Aktif 3', false, uCol1),
            createDataCell(`${formatNum(u.mg3Val)} mg`, false, uCol2),
            createDataCell(`${formatNum(u.ppmZat3)} PPM`, true, uCol3),
            createDataCell(`${formatNum(u.hasilAlikuotDissolusi3)} mL`, true, uCol4),
          ],
        })
      );
    }

    children.push(
      new Table({
        width: { size: PRINTABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: ujiRows,
      }),
      new Paragraph({ children: [new TextRun({ text: '', size: 12 })] })
    );
  }

  // Document Footer / Sign-off
  children.push(
    new Paragraph({ children: [new TextRun({ text: '', size: 24 })] }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          text: 'Laboratorium Pengujian Kimia & Formulasi',
          italics: true,
          size: 16,
          color: '94A3B8',
          font: 'Calibri',
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1134, // 2 cm
              bottom: 1134,
              left: 1134,
              right: 1134,
            },
            size: {
              width: 11906, // A4 width dxa
              height: 16838, // A4 height dxa
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'Kalkulator Kimia - Dokumen Laporan A4',
                    size: 14,
                    color: '94A3B8',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Halaman ',
                    size: 14,
                    color: '94A3B8',
                    font: 'Calibri',
                  }),
                  new SimpleField('PAGE'),
                  new TextRun({
                    text: ' dari ',
                    size: 14,
                    color: '94A3B8',
                    font: 'Calibri',
                  }),
                  new SimpleField('NUMPAGES'),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `Laporan_Kalkulator_Kimia_${new Date().toISOString().slice(0, 10)}.docx`;
  saveAs(blob, fileName);
}
