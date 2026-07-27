import React, { useState, useEffect } from 'react';
import { Calculator, FlaskConical, Scale, Equal, Pipette, Package, Menu, X, ChevronDown, Check, Pill, FileText, Target, Download, Loader2 } from 'lucide-react';
import { exportToDocx, ExportData } from './utils/exportDocx';

export default function App() {
  const [activeTab, setActiveTab] = useState<'kalkulator' | 'produk' | 'fase_gerak' | 'dissolusi'>('kalkulator');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  // SECTION 1: Kalkulator PPM Awal
  const [mgZatAktif, setMgZatAktif] = useState<string>('');
  const [labuMl, setLabuMl] = useState<string>('');

  const mg = parseFloat(mgZatAktif);
  const ml = parseFloat(labuMl);

  let ppmResult: number | null = null;
  let isPpmValid = false;

  if (!isNaN(mg) && !isNaN(ml) && ml > 0 && mg >= 0) {
    ppmResult = (mg / ml) * 1000;
    isPpmValid = true;
  }

  // SECTION 2: Pengenceran PPM
  const [ppmAwal, setPpmAwal] = useState<string>('');
  const [labuPengenceranMl, setLabuPengenceranMl] = useState<string>('100');
  const [ppmPengenceran, setPpmPengenceran] = useState<string>('');

  // Auto-sync Nilai PPM Awal jika hasil kalkulator 1 berubah
  useEffect(() => {
    if (isPpmValid && ppmResult !== null) {
      setPpmAwal(ppmResult.toString());
    }
  }, [ppmResult, isPpmValid]);

  const c1 = parseFloat(ppmAwal);
  const v2 = parseFloat(labuPengenceranMl);
  const c2 = parseFloat(ppmPengenceran);

  let volumePipetResult: number | null = null;
  let isPengenceranValid = false;

  if (!isNaN(c1) && c1 > 0 && !isNaN(v2) && v2 > 0 && !isNaN(c2) && c2 >= 0) {
    volumePipetResult = (v2 * c2) / c1;
    isPengenceranValid = true;
  }

  // SECTION 3 (PRODUK): Pembakuan
  const [mgPembakuan, setMgPembakuan] = useState<string>('');
  const [labuPembakuan, setLabuPembakuan] = useState<string>('100');

  const mgP = parseFloat(mgPembakuan);
  const labuP = parseFloat(labuPembakuan);

  let ppmPembakuanResult: number | null = null;
  let isPembakuanValid = false;

  if (!isNaN(mgP) && !isNaN(labuP) && labuP > 0 && mgP >= 0) {
    ppmPembakuanResult = (mgP / labuP) * 1000;
    isPembakuanValid = true;
  }

  // SECTION 3b (PRODUK): Pengenceran Pembakuan
  const [targetPpmPengenceranPembakuan, setTargetPpmPengenceranPembakuan] = useState<string>('');
  const [labuPengenceranPembakuan, setLabuPengenceranPembakuan] = useState<string>('100');

  const presetLabuPengenceranPembakuanOptions = [10, 20, 25, 50, 100, 150, 200, 250, 500, 1000];

  const targetPpmPembakuanVal = parseFloat(targetPpmPengenceranPembakuan);
  const labuPengenceranPembakuanVal = parseFloat(labuPengenceranPembakuan);

  let hasilPengenceranPembakuanmL: number | null = null;
  let isPengenceranPembakuanValid = false;

  if (
    !isNaN(targetPpmPembakuanVal) &&
    targetPpmPembakuanVal >= 0 &&
    isPembakuanValid &&
    ppmPembakuanResult !== null &&
    ppmPembakuanResult > 0 &&
    !isNaN(labuPengenceranPembakuanVal) &&
    labuPengenceranPembakuanVal > 0
  ) {
    // Rumus: (target nilai ppm / hasil nilai ppm pembakuan) * nilai labu (mL)
    hasilPengenceranPembakuanmL = (targetPpmPembakuanVal / ppmPembakuanResult) * labuPengenceranPembakuanVal;
    isPengenceranPembakuanValid = true;
  }

  // SECTION 4 (PRODUK): Kadar PPM Produk
  // Kolom 1: Nilai PPM
  const [ppmKadarProduk, setPpmKadarProduk] = useState<string>('');
  // Kolom 2: Nilai Zat Aktif / 1 Kaplet
  const [zatAktifPerKaplet, setZatAktifPerKaplet] = useState<string>('');
  // Kolom 3: Rata-rata 1 Bobot Kaplet
  const [rataRata1BobotKaplet, setRataRata1BobotKaplet] = useState<string>('');
  // Kolom 4: Jumlah Kaplet Ditimbang
  const [jumlahKapletDitimbang, setJumlahKapletDitimbang] = useState<string>('20');
  // Kolom 5 - 14: Input Nilai (g) 10 sampel (A1..D2, Custom 1, Custom 2)
  const [bobot20Kaplet, setBobot20Kaplet] = useState<string[]>(Array(10).fill(''));

  const sampleLabels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2', 'Custom 1', 'Custom 2'];

  const handleBobot20Change = (index: number, val: string) => {
    let cleaned = val.replace(',', '.');
    const parts = cleaned.split('.');
    if (parts.length > 1 && parts[1].length > 6) {
      cleaned = `${parts[0]}.${parts[1].slice(0, 6)}`;
    }
    const updated = [...bobot20Kaplet];
    updated[index] = cleaned;
    setBobot20Kaplet(updated);
  };

  const kapletCount = parseFloat(jumlahKapletDitimbang);
  const isKapletCountValid = !isNaN(kapletCount) && kapletCount > 0;

  // Hasil untuk tiap sampel: (Nilai (g) [6 angka belakang koma] / Jumlah kaplet ditimbang) / 1000
  const hasilBobot20List = bobot20Kaplet.map((valStr) => {
    if (!valStr) return null;
    const cleanStr = valStr.replace(',', '.');
    const val = parseFloat(cleanStr);
    if (!isNaN(val) && val >= 0 && isKapletCountValid) {
      const val6Dec = parseFloat(val.toFixed(6));
      return (val6Dec / kapletCount) / 1000;
    }
    return null;
  });

  // SECTION 5 (PRODUK): Target PPM
  const [targetPpm, setTargetPpm] = useState<string>('');
  const [targetLabuMl, setTargetLabuMl] = useState<string>('100');
  const [targetZatAktifPerKaplet, setTargetZatAktifPerKaplet] = useState<string>('');

  const presetLabuTargetOptions = [10, 20, 25, 50, 100, 150, 200, 250, 500, 750, 1000];

  const targetPpmVal = parseFloat(targetPpm);
  const targetLabuVal = parseFloat(targetLabuMl);
  const targetZatAktifVal = parseFloat(targetZatAktifPerKaplet);

  let hasilMgZatAktifTarget: number | null = null;
  let isMgTargetValid = false;

  if (!isNaN(targetPpmVal) && targetPpmVal >= 0 && !isNaN(targetLabuVal) && targetLabuVal > 0) {
    hasilMgZatAktifTarget = (targetPpmVal * targetLabuVal) / 1000;
    isMgTargetValid = true;
  }

  const isTargetPpmValid = isMgTargetValid && !isNaN(targetZatAktifVal) && targetZatAktifVal > 0;

  // Bobot penimbangan target untuk sampel A1 - Custom 2:
  // (Hasil mg untuk PPM yang diminta / Nilai zat aktif per 1 kaplet) * Hasil dari nilai bobot sampel A1..Custom 2
  const bobotPenimbanganTargetList = sampleLabels.map((_, idx) => {
    const bobotSampelRes = hasilBobot20List[idx]; // (Nilai (g) / Jml kaplet) / 1000
    if (isTargetPpmValid && hasilMgZatAktifTarget !== null && bobotSampelRes !== null) {
      return (hasilMgZatAktifTarget / targetZatAktifVal) * bobotSampelRes;
    }
    return null;
  });

  // SECTION 6 (PRODUK): Pengenceran PPM
  const [targetPengenceranPpm, setTargetPengenceranPpm] = useState<string>('');
  const [ukuranLabuPengenceran, setUkuranLabuPengenceran] = useState<string>('100');

  const presetLabuPengenceranProdukOptions = [10, 20, 25, 50, 100, 150, 200, 250, 500, 1000];

  const targetPengenceranVal = parseFloat(targetPengenceranPpm);
  const ukuranLabuVal = parseFloat(ukuranLabuPengenceran);

  let hasilPengenceranPpmmL: number | null = null;
  let isPengenceranPpmValid = false;

  if (
    !isNaN(targetPengenceranVal) &&
    targetPengenceranVal >= 0 &&
    !isNaN(targetPpmVal) &&
    targetPpmVal > 0 &&
    !isNaN(ukuranLabuVal) &&
    ukuranLabuVal > 0
  ) {
    // Rumus: (target pengenceran ppm / nilai ppm target) * nilai pilihan ukuran labu
    hasilPengenceranPpmmL = (targetPengenceranVal / targetPpmVal) * ukuranLabuVal;
    isPengenceranPpmValid = true;
  }

  // SECTION 7: Fase Gerak / Media
  const [jumlahJenisReagen, setJumlahJenisReagen] = useState<number>(2);
  const [volumeTotalFgMedia, setVolumeTotalFgMedia] = useState<string>('1000');
  const [reagenList, setReagenList] = useState<Array<{ nama: string; perbandingan: string }>>([
    { nama: 'Metanol', perbandingan: '3' },
    { nama: 'Air', perbandingan: '1' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
    { nama: '', perbandingan: '' },
  ]);

  const handleReagenChange = (index: number, field: 'nama' | 'perbandingan', value: string) => {
    const updated = [...reagenList];
    updated[index] = { ...updated[index], [field]: value };
    setReagenList(updated);
  };

  const volumeTotalFgMediaVal = parseFloat(volumeTotalFgMedia);
  const activeReagents = reagenList.slice(0, jumlahJenisReagen);

  const totalRatio = activeReagents.reduce((sum, r) => {
    const p = parseFloat(r.perbandingan);
    return sum + (!isNaN(p) && p > 0 ? p : 0);
  }, 0);

  const isFgMediaValid =
    !isNaN(volumeTotalFgMediaVal) &&
    volumeTotalFgMediaVal > 0 &&
    totalRatio > 0;

  const calculatedReagents = activeReagents.map((r, idx) => {
    const p = parseFloat(r.perbandingan);
    const isValidRatio = !isNaN(p) && p >= 0;
    const reagenName = r.nama.trim() || `Reagen ${idx + 1}`;
    if (isFgMediaValid && isValidRatio && p > 0) {
      const volumeHasil = (p / totalRatio) * volumeTotalFgMediaVal;
      return {
        nama: reagenName,
        perbandingan: p,
        volumeHasil,
        isValid: true,
      };
    }
    return {
      nama: reagenName,
      perbandingan: isValidRatio ? p : 0,
      volumeHasil: null,
      isValid: false,
    };
  });

  // SECTION 8: Penentuan Nilai (N) Liquid
  const [selectedLiquidPreset, setSelectedLiquidPreset] = useState<string>('0');
  const [namaReagenLiquid, setNamaReagenLiquid] = useState<string>('HCl 37% - Hydrochloric Acid (Asam Klorida)');
  const [persenKemurnian, setPersenKemurnian] = useState<string>('37'); // Kadar (%)
  const [massaJenis, setMassaJenis] = useState<string>('1.19'); // ρ (g/mL)
  const [beratMolekul, setBeratMolekul] = useState<string>('36.46'); // Mr (g/mol)
  const [targetNormalitas, setTargetNormalitas] = useState<string>('0.1'); // N2 (N)
  const [volumePembuatanLiquid, setVolumePembuatanLiquid] = useState<string>('1000'); // V2 (mL)

  // Presets untuk reagen cair industri farmasi (kategori: Asam Pekat, Basa Pekat, Pelarut Organik/HPLC)
  const presetLiquidCategories = [
    {
      category: '🧪 Asam Pekat (Concentrated Acids)',
      items: [
        { nama: 'HCl 37% - Hydrochloric Acid (Asam Klorida Pekat)', persen: '37', rho: '1.19', mr: '36.46' },
        { nama: 'H2SO4 98% - Sulfuric Acid (Asam Sulfat Pekat)', persen: '98', rho: '1.84', mr: '98.08' },
        { nama: 'CH3COOH 100% - Acetic Acid Glacial (Asam Asetat Glacial Murni)', persen: '100', rho: '1.05', mr: '60.05' },
        { nama: 'HNO3 65% - Nitric Acid (Asam Nitrat 65%)', persen: '65', rho: '1.40', mr: '63.01' },
        { nama: 'HNO3 70% - Nitric Acid Concentrated (Asam Nitrat Pekat 70%)', persen: '70', rho: '1.42', mr: '63.01' },
        { nama: 'H3PO4 85% - Phosphoric Acid (Asam Fosfat 85%)', persen: '85', rho: '1.685', mr: '98.00' },
        { nama: 'HClO4 70% - Perchloric Acid (Asam Perklorat 70%)', persen: '70', rho: '1.67', mr: '100.46' },
        { nama: 'HBr 48% - Hydrobromic Acid (Asam Bromida 48%)', persen: '48', rho: '1.49', mr: '80.91' },
        { nama: 'HF 48% - Hydrofluoric Acid (Asam Fluorida 48%)', persen: '48', rho: '1.15', mr: '20.01' },
        { nama: 'HCOOH 85% - Formic Acid (Asam Format 85%)', persen: '85', rho: '1.22', mr: '46.03' },
        { nama: 'HCOOH 98% - Formic Acid Pure (Asam Format Murni 98%)', persen: '98', rho: '1.22', mr: '46.03' },
        { nama: 'TFA 99.5% - Trifluoroacetic Acid (Asam Trifluoroasetat)', persen: '99.5', rho: '1.489', mr: '114.02' },
        { nama: 'Lactic Acid 85% - Asam Laktat 85%', persen: '85', rho: '1.21', mr: '90.08' },
      ],
    },
    {
      category: '🧪 Basa Pekat & Amine (Bases & Amines)',
      items: [
        { nama: 'NH4OH 25% - Ammonium Hydroxide (Amonia Murni 25%)', persen: '25', rho: '0.91', mr: '35.05' },
        { nama: 'NH4OH 28% - Ammonium Hydroxide Concentrated (Amonia Pekat 28%)', persen: '28', rho: '0.90', mr: '35.05' },
        { nama: 'TEA 99% - Triethylamine (Trietilamina 99%)', persen: '99', rho: '0.726', mr: '101.19' },
        { nama: 'DEA 99% - Diethylamine (Dietilamina 99%)', persen: '99', rho: '0.707', mr: '73.14' },
      ],
    },
    {
      category: '🧪 Pelarut Organik & HPLC Grade (Solvents & Mobile Phases)',
      items: [
        { nama: 'ACN - Acetonitrile (Asetonitril HPLC Grade)', persen: '99.9', rho: '0.786', mr: '41.05' },
        { nama: 'MeOH - Methanol (Metanol HPLC Grade)', persen: '99.9', rho: '0.791', mr: '32.04' },
        { nama: 'IPA - Isopropyl Alcohol (Isopropanol / 2-Propanol)', persen: '99.8', rho: '0.786', mr: '60.10' },
        { nama: 'EtOH 99.5% - Ethanol Absolute (Etanol Absolut Murni)', persen: '99.5', rho: '0.789', mr: '46.07' },
        { nama: 'EtOH 96% - Ethanol 96% (Etanol 96%)', persen: '96', rho: '0.808', mr: '46.07' },
        { nama: 'THF - Tetrahydrofuran (Tetrahidrofuran HPLC Grade)', persen: '99.9', rho: '0.889', mr: '72.11' },
        { nama: 'DCM - Dichloromethane (Diklorometana)', persen: '99.8', rho: '1.326', mr: '84.93' },
        { nama: 'CHCl3 - Chloroform (Kloroform)', persen: '99.5', rho: '1.489', mr: '119.38' },
        { nama: 'EtOAc - Ethyl Acetate (Etil Asetat)', persen: '99.5', rho: '0.902', mr: '88.11' },
        { nama: 'n-Hexane - n-Heksana HPLC Grade', persen: '99.0', rho: '0.659', mr: '86.18' },
        { nama: 'Formaldehyde 37% - Formalin 37%', persen: '37', rho: '1.09', mr: '30.03' },
        { nama: 'H2O2 30% - Hydrogen Peroxide (Hidrogen Peroksida 30%)', persen: '30', rho: '1.11', mr: '34.01' },
        { nama: 'Glycerin 99.5% - Gliserol / Gliserin Murni', persen: '99.5', rho: '1.26', mr: '92.09' },
      ],
    },
  ];

  const presetLiquidReagents = presetLiquidCategories.flatMap((cat) => cat.items);

  // Perhitungan N1: N1 = (% * ρ * 10) / Mr
  const persenVal = parseFloat(persenKemurnian.replace(',', '.'));
  const rhoVal = parseFloat(massaJenis.replace(',', '.'));
  const mrVal = parseFloat(beratMolekul.replace(',', '.'));

  let normalitasN1: number | null = null;
  let isN1Valid = false;

  if (!isNaN(persenVal) && persenVal > 0 && !isNaN(rhoVal) && rhoVal > 0 && !isNaN(mrVal) && mrVal > 0) {
    normalitasN1 = (persenVal * rhoVal * 10) / mrVal;
    isN1Valid = true;
  }

  // Perhitungan V1: V1 = (V2 * N2) / N1
  const targetN2Val = parseFloat(targetNormalitas.replace(',', '.'));
  const volumeV2Val = parseFloat(volumePembuatanLiquid.replace(',', '.'));

  let volumePemipetanV1: number | null = null;
  let isV1Valid = false;

  if (isN1Valid && normalitasN1 !== null && normalitasN1 > 0 && !isNaN(targetN2Val) && targetN2Val > 0 && !isNaN(volumeV2Val) && volumeV2Val > 0) {
    volumePemipetanV1 = (volumeV2Val * targetN2Val) / normalitasN1;
    isV1Valid = true;
  }

  // SECTION 9: Penentuan Nilai (N) Padatan & Penimbangan
  const [selectedSolidPreset, setSelectedSolidPreset] = useState<string>('0');
  const [namaReagenSolid, setNamaReagenSolid] = useState<string>('KH2PO4 - Kalium Fosfat Monobasa / Kalium Dihidrogen Fosfat');
  const [targetNormalitasPadatan, setTargetNormalitasPadatan] = useState<string>('0.1'); // Target N (N / M)
  const [bmPadatan, setBmPadatan] = useState<string>('136.08'); // Mr (g/mol)
  const [volumeSolventPadatan, setVolumeSolventPadatan] = useState<string>('1000'); // Jumlah (mL) Pembuatan Solvent

  // Presets Reagen Padatan Industri Farmasi (Garam Buffer, Ion-Pairing, Basa, Baku Primer)
  const presetSolidCategories = [
    {
      category: '🧪 Garam Buffer Fosfat (Phosphate Buffers)',
      items: [
        { nama: 'KH2PO4 - Kalium Fosfat Monobasa / Kalium Dihidrogen Fosfat', mr: '136.08' },
        { nama: 'K2HPO4 - Dipotassium Hydrogen Phosphate / Kalium Fosfat Dibasa', mr: '174.20' },
        { nama: 'K3PO4 - Tripotassium Phosphate Anhydrous', mr: '212.27' },
        { nama: 'NaH2PO4 - Natrium Fosfat Monobasa Anhidrat', mr: '119.98' },
        { nama: 'NaH2PO4.H2O - Natrium Fosfat Monobasa Monohidrat', mr: '137.99' },
        { nama: 'NaH2PO4.2H2O - Natrium Fosfat Monobasa Dihidrat', mr: '156.01' },
        { nama: 'Na2HPO4 - Natrium Fosfat Dibasa Anhidrat', mr: '141.96' },
        { nama: 'Na2HPO4.2H2O - Natrium Fosfat Dibasa Dihidrat', mr: '177.99' },
        { nama: 'Na2HPO4.12H2O - Natrium Fosfat Dibasa Dodekahidrat', mr: '358.14' },
      ],
    },
    {
      category: '🧪 Garam Buffer Asetat, Sitrat & Ammonium',
      items: [
        { nama: 'CH3COONa - Natrium Asetat Anhidrat', mr: '82.03' },
        { nama: 'CH3COONa.3H2O - Natrium Asetat Trihidrat', mr: '136.08' },
        { nama: 'CH3COONH4 - Ammonium Asetat', mr: '77.08' },
        { nama: 'HCOONH4 - Ammonium Format', mr: '63.06' },
        { nama: 'Citric Acid Monohydrate - Asam Sitrat Monohidrat', mr: '210.14' },
        { nama: 'Citric Acid Anhydrous - Asam Sitrat Anhidrat', mr: '192.12' },
        { nama: 'Sodium Citrate Dihydrate - Natrium Sitrat Dihidrat', mr: '294.10' },
        { nama: '(NH4)2HPO4 - Diammonium Hydrogen Phosphate', mr: '132.06' },
        { nama: 'NH4H2PO4 - Ammonium Dihydrogen Phosphate', mr: '115.03' },
      ],
    },
    {
      category: '🧪 Reagen Pasangan Ion HPLC & Surfaktan (Ion-Pairing)',
      items: [
        { nama: 'Sodium Heptanesulfonate - Natrium Heptanasulfonat Anhidrat', mr: '202.24' },
        { nama: 'Sodium Octanesulfonate - Natrium Oktanasulfonat Anhidrat', mr: '216.27' },
        { nama: 'Sodium Pentanesulfonate - Natrium Pentanasulfonat', mr: '174.19' },
        { nama: 'Sodium Hexanesulfonate - Natrium Heksanasulfonat', mr: '188.22' },
        { nama: 'SLS / SDS - Sodium Lauryl Sulfate / Natrium Lauril Sulfat', mr: '288.38' },
        { nama: 'CTAB - Cetyltrimethylammonium Bromide', mr: '364.45' },
      ],
    },
    {
      category: '🧪 Basa Padat & Garam Anorganik (Bases & Salts)',
      items: [
        { nama: 'NaOH - Natrium Hidroksida (Sodium Hydroxide)', mr: '40.00' },
        { nama: 'KOH - Kalium Hidroksida (Potassium Hydroxide)', mr: '56.11' },
        { nama: 'Na2CO3 - Natrium Karbonat Anhidrat', mr: '105.99' },
        { nama: 'NaHCO3 - Natrium Bikarbonat', mr: '84.01' },
        { nama: 'NaCl - Natrium Klorida (Sodium Chloride)', mr: '58.44' },
        { nama: 'KCl - Kalium Klorida (Potassium Chloride)', mr: '74.55' },
        { nama: 'CaCl2.2H2O - Kalsium Klorida Dihidrat', mr: '147.01' },
        { nama: 'MgSO4.7H2O - Magnesium Sulfat Heptahidrat', mr: '246.47' },
        { nama: 'Na2SO4 - Natrium Sulfat Anhidrat', mr: '142.04' },
      ],
    },
    {
      category: '🧪 Baku Primer Titrasi & Reagen Redoks',
      items: [
        { nama: 'KHP - Kalium Hidrogen Ftalat (Potassium Hydrogen Phthalate)', mr: '204.22' },
        { nama: 'H2C2O4.2H2O - Asam Oksalat Dihidrat (Oxalic Acid)', mr: '126.07' },
        { nama: 'EDTA Disodium - Na2EDTA.2H2O', mr: '372.24' },
        { nama: 'Na2S2O3.5H2O - Natrium Tiosulfat Pentahidrat', mr: '248.18' },
        { nama: 'K2Cr2O7 - Kalium Dikromat (Potassium Dichromate)', mr: '294.18' },
        { nama: 'KMnO4 - Kalium Permanganat (Potassium Permanganate)', mr: '158.03' },
        { nama: 'AgNO3 - Perak Nitrat (Silver Nitrate)', mr: '169.87' },
        { nama: 'KI - Kalium Iodida (Potassium Iodide)', mr: '166.00' },
        { nama: 'KIO3 - Kalium Iodat (Potassium Iodate)', mr: '214.00' },
        { nama: 'KBrO3 - Kalium Bromat (Potassium Bromate)', mr: '167.00' },
        { nama: 'ZnSO4.7H2O - Seng Sulfat Heptahidrat', mr: '287.56' },
      ],
    },
  ];

  const presetSolidReagents = presetSolidCategories.flatMap((cat) => cat.items);

  const targetNPadatanVal = parseFloat(targetNormalitasPadatan.replace(',', '.'));
  const bmPadatanVal = parseFloat(bmPadatan.replace(',', '.'));
  const volumeSolventVal = parseFloat(volumeSolventPadatan.replace(',', '.'));

  let hasilGramPadatan: number | null = null;
  let hasilMgPadatan: number | null = null;
  let isPadatanValid = false;

  if (
    !isNaN(targetNPadatanVal) &&
    targetNPadatanVal > 0 &&
    !isNaN(bmPadatanVal) &&
    bmPadatanVal > 0 &&
    !isNaN(volumeSolventVal) &&
    volumeSolventVal > 0
  ) {
    // Rumus: N = (gram / Mr) * (1000 / V) => gram = (N * Mr * V) / 1000
    hasilGramPadatan = (targetNPadatanVal * bmPadatanVal * volumeSolventVal) / 1000;
    hasilMgPadatan = hasilGramPadatan * 1000;
    isPadatanValid = true;
  }

  // SECTION 10: Dissolusi
  const [volumeVesselDissolusi, setVolumeVesselDissolusi] = useState<string>('900'); // mL vessel
  const [jumlahZatAktif, setJumlahZatAktif] = useState<number>(1); // 1, 2, or 3

  const [namaZat1, setNamaZat1] = useState<string>('Zat Aktif 1');
  const [mgZat1, setMgZat1] = useState<string>('500');

  const [namaZat2, setNamaZat2] = useState<string>('Zat Aktif 2');
  const [mgZat2, setMgZat2] = useState<string>('250');

  const [namaZat3, setNamaZat3] = useState<string>('Zat Aktif 3');
  const [mgZat3, setMgZat3] = useState<string>('100');

  const [selectedLabuDissolusi, setSelectedLabuDissolusi] = useState<string>('100'); // labu ukur (mL)
  const [customLabuDissolusi, setCustomLabuDissolusi] = useState<string>('100'); // custom labu ukur

  // State untuk Fitur Pengenceran PPM Dissolusi
  const [targetPpmZat1, setTargetPpmZat1] = useState<string>('10');
  const [selectedLabuPengenceran1, setSelectedLabuPengenceran1] = useState<string>('100');
  const [customLabuPengenceran1, setCustomLabuPengenceran1] = useState<string>('100');

  const [targetPpmZat2, setTargetPpmZat2] = useState<string>('5');
  const [selectedLabuPengenceran2, setSelectedLabuPengenceran2] = useState<string>('100');
  const [customLabuPengenceran2, setCustomLabuPengenceran2] = useState<string>('100');

  const [targetPpmZat3, setTargetPpmZat3] = useState<string>('2');
  const [selectedLabuPengenceran3, setSelectedLabuPengenceran3] = useState<string>('100');
  const [customLabuPengenceran3, setCustomLabuPengenceran3] = useState<string>('100');

  const presetLabuDissolusiOptions = [10, 20, 25, 50, 100, 200, 250, 500, 900, 1000];

  const mLVesselVal = parseFloat(volumeVesselDissolusi.replace(',', '.'));
  const labuUkurDissolusiVal =
    selectedLabuDissolusi === 'custom'
      ? parseFloat(customLabuDissolusi.replace(',', '.'))
      : parseFloat(selectedLabuDissolusi.replace(',', '.'));

  const mg1Val = parseFloat(mgZat1.replace(',', '.'));
  const mg2Val = parseFloat(mgZat2.replace(',', '.'));
  const mg3Val = parseFloat(mgZat3.replace(',', '.'));

  const ppmZat1 = (!isNaN(mLVesselVal) && mLVesselVal > 0 && !isNaN(mg1Val) && mg1Val >= 0)
    ? (mg1Val / mLVesselVal) * 1000
    : null;

  const ppmZat2 = (jumlahZatAktif >= 2 && !isNaN(mLVesselVal) && mLVesselVal > 0 && !isNaN(mg2Val) && mg2Val >= 0)
    ? (mg2Val / mLVesselVal) * 1000
    : null;

  const ppmZat3 = (jumlahZatAktif >= 3 && !isNaN(mLVesselVal) && mLVesselVal > 0 && !isNaN(mg3Val) && mg3Val >= 0)
    ? (mg3Val / mLVesselVal) * 1000
    : null;

  const isDissolusiValid = !isNaN(mLVesselVal) && mLVesselVal > 0 && ppmZat1 !== null;

  // Calculation untuk Fitur Pengenceran PPM
  const targetPpm1Val = parseFloat(targetPpmZat1.replace(',', '.'));
  const labuPengenceran1Val =
    selectedLabuPengenceran1 === 'custom'
      ? parseFloat(customLabuPengenceran1.replace(',', '.'))
      : parseFloat(selectedLabuPengenceran1.replace(',', '.'));

  const alikuot1 =
    ppmZat1 && ppmZat1 > 0 && !isNaN(targetPpm1Val) && targetPpm1Val >= 0 && !isNaN(labuPengenceran1Val) && labuPengenceran1Val > 0
      ? (targetPpm1Val / ppmZat1) * labuPengenceran1Val
      : null;

  const targetPpm2Val = parseFloat(targetPpmZat2.replace(',', '.'));
  const labuPengenceran2Val =
    selectedLabuPengenceran2 === 'custom'
      ? parseFloat(customLabuPengenceran2.replace(',', '.'))
      : parseFloat(selectedLabuPengenceran2.replace(',', '.'));

  const alikuot2 =
    jumlahZatAktif >= 2 && ppmZat2 && ppmZat2 > 0 && !isNaN(targetPpm2Val) && targetPpm2Val >= 0 && !isNaN(labuPengenceran2Val) && labuPengenceran2Val > 0
      ? (targetPpm2Val / ppmZat2) * labuPengenceran2Val
      : null;

  const targetPpm3Val = parseFloat(targetPpmZat3.replace(',', '.'));
  const labuPengenceran3Val =
    selectedLabuPengenceran3 === 'custom'
      ? parseFloat(customLabuPengenceran3.replace(',', '.'))
      : parseFloat(selectedLabuPengenceran3.replace(',', '.'));

  const alikuot3 =
    jumlahZatAktif >= 3 && ppmZat3 && ppmZat3 > 0 && !isNaN(targetPpm3Val) && targetPpm3Val >= 0 && !isNaN(labuPengenceran3Val) && labuPengenceran3Val > 0
      ? (targetPpm3Val / ppmZat3) * labuPengenceran3Val
      : null;

  const formatNumber = (num: number) => {
    if (Number.isInteger(num)) return num.toString();
    return Number(num.toFixed(6)).toLocaleString('id-ID', { maximumFractionDigits: 6 });
  };

  const presetLabuOptions = [10, 20, 25, 50, 100, 200, 250, 500, 1000];
  const standardLabuOptions = [10, 20, 25, 50, 100, 150, 200, 250, 500, 750, 1000];
  const presetLabuPembakuanOptions = [10, 20, 25, 50, 100, 150, 200, 250, 500, 750, 1000];

  // State untuk Export Modal MS Word
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSections, setExportSections] = useState({
    kalkulator: true,
    produk: true,
    fase_gerak: true,
    dissolusi: true,
  });

  const toggleExportSection = (key: 'kalkulator' | 'produk' | 'fase_gerak' | 'dissolusi') => {
    setExportSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectAllExport = (val: boolean) => {
    setExportSections({
      kalkulator: val,
      produk: val,
      fase_gerak: val,
      dissolusi: val,
    });
  };

  const handleExecuteExport = async () => {
    if (!exportSections.kalkulator && !exportSections.produk && !exportSections.fase_gerak && !exportSections.dissolusi) {
      alert('Silakan centang minimal satu menu yang ingin di-export.');
      return;
    }
    setIsExporting(true);
    try {
      const payload: ExportData = {
        sections: exportSections,
        kalkulatorData: {
          mgPembakuan: mgZatAktif,
          labuPembakuan: labuMl,
          ppmPembakuanResult: ppmResult,
          ppmAwal,
          labuPengenceranMl,
          ppmPengenceran,
          volumePipetResult,
        },
        produkData: {
          mgPembakuan,
          labuPembakuan,
          ppmPembakuanResult,
          targetPpmPengenceranPembakuan,
          labuPengenceranPembakuan,
          hasilPengenceranPembakuanmL,
          ppmKadarProduk,
          zatAktifPerKaplet,
          rataRata1BobotKaplet,
          jumlahKapletDitimbang,
          sampleLabels,
          bobot20Kaplet,
          hasilBobot20List,
          targetPpm,
          targetLabuMl,
          targetZatAktifPerKaplet,
          hasilMgZatAktifTarget,
          bobotPenimbanganTargetList,
          targetPengenceranPpm,
          ukuranLabuPengenceran,
          hasilPengenceranPpmmL,
        },
        faseGerakData: {
          jumlahJenisReagen,
          volumeTotalFgMedia,
          calculatedReagents,
          namaReagenLiquid,
          persenKemurnian,
          massaJenis,
          beratMolekul,
          targetNormalitas,
          volumePembuatanLiquid,
          normalitasPekatN1: normalitasN1,
          volumePipetV1: volumePemipetanV1,
          namaReagenSolid,
          targetNormalitasPadatan,
          bmPadatan,
          volumeSolventPadatan,
          hasilGramPadatan,
          hasilMgPadatan,
        },
        dissolusiData: {
          pembakuan: {
            mgZatAktif,
            labuMl,
            ppmResult,
          },
          pengenceran: {
            ppmAwal,
            labuPengenceranMl,
            ppmPengenceran,
            volumePipetResult,
          },
          ujiDissolusi: {
            vesselMl: volumeVesselDissolusi,
            labuUkurDissolusi: labuUkurDissolusiVal.toString(),
            jumlahZatAktif,
            namaZat1,
            mg1Val: isNaN(mg1Val) ? 0 : mg1Val,
            ppmZat1,
            namaZat2,
            mg2Val: isNaN(mg2Val) ? 0 : mg2Val,
            ppmZat2,
            namaZat3,
            mg3Val: isNaN(mg3Val) ? 0 : mg3Val,
            ppmZat3,
            targetPpmDissolusi: targetPpmZat1,
            labuPengenceranDissolusi: labuPengenceran1Val.toString(),
            hasilAlikuotDissolusi1: alikuot1,
            hasilAlikuotDissolusi2: alikuot2,
            hasilAlikuotDissolusi3: alikuot3,
          },
        },
      };
      await exportToDocx(payload);
      setIsExportModalOpen(false);
    } catch (err) {
      console.error('Export Error:', err);
      alert('Gagal meng-export dokumen MS Word.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans">
      
      {/* Top Header dengan Tombol Menu 3 Garis Horizontal di Sisi Kiri Atas */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between relative">
          
          <div className="flex items-center gap-3">
            {/* Tombol Menu Garis 3 Horizontal */}
            <button
              id="btn-menu-toggle"
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Buka Menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Title Header Current Page */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 text-lg">
                {activeTab === 'kalkulator'
                  ? 'Kalkulator Kimia'
                  : activeTab === 'produk'
                  ? 'Produk'
                  : activeTab === 'fase_gerak'
                  ? 'Fase Gerak / Media'
                  : 'Dissolusi'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block text-xs font-medium px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full border border-slate-200">
              {activeTab === 'kalkulator'
                ? 'Utama'
                : activeTab === 'produk'
                ? 'Produk & Pembakuan'
                : activeTab === 'fase_gerak'
                ? 'Fase Gerak & Media'
                : 'Dissolusi'}
            </span>
          </div>

          {/* Dropdown Menu jika Tombol 3 Garis Diklik */}
          {isMenuOpen && (
            <>
              {/* Backdrop pemotong klik luar */}
              <div
                id="menu-backdrop"
                className="fixed inset-0 bg-slate-900/20 backdrop-blur-xs z-40"
                onClick={() => setIsMenuOpen(false)}
              />

              <div
                id="menu-dropdown-container"
                className="absolute left-4 top-14 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
              >
                <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Menu Navigasi
                </div>

                <div className="space-y-1 px-1.5">
                  <button
                    id="menu-item-kalkulator"
                    type="button"
                    onClick={() => {
                      setActiveTab('kalkulator');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === 'kalkulator'
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Calculator className="w-4 h-4 text-blue-600" />
                      <span>Kalkulator</span>
                    </div>
                    {activeTab === 'kalkulator' && <Check className="w-4 h-4 text-blue-600" />}
                  </button>

                  <button
                    id="menu-item-produk"
                    type="button"
                    onClick={() => {
                      setActiveTab('produk');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === 'produk'
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-blue-600" />
                      <span>Produk</span>
                    </div>
                    {activeTab === 'produk' && <Check className="w-4 h-4 text-blue-600" />}
                  </button>

                  <button
                    id="menu-item-fase-gerak"
                    type="button"
                    onClick={() => {
                      setActiveTab('fase_gerak');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === 'fase_gerak'
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FlaskConical className="w-4 h-4 text-blue-600" />
                      <span>Fase Gerak / Media</span>
                    </div>
                    {activeTab === 'fase_gerak' && <Check className="w-4 h-4 text-blue-600" />}
                  </button>

                  <button
                    id="menu-item-dissolusi"
                    type="button"
                    onClick={() => {
                      setActiveTab('dissolusi');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === 'dissolusi'
                        ? 'bg-teal-50 text-teal-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Pill className="w-4 h-4 text-teal-600" />
                      <span>Dissolusi</span>
                    </div>
                    {activeTab === 'dissolusi' && <Check className="w-4 h-4 text-teal-600" />}
                  </button>

                  <div className="pt-1 mt-1 border-t border-slate-100">
                    <button
                      id="menu-item-export"
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsExportModalOpen(true);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Download className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Export Laporan MS Word</span>
                      </div>
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 flex items-start justify-center p-4 sm:p-6">
        <div id="main-container" className="w-full max-w-xl space-y-6">

          {activeTab === 'dissolusi' ? (
            /* Menu Dissolusi */
            <div id="dissolusi-view-container" className="space-y-6">
              <div id="dissolusi-header" className="text-center space-y-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-600 text-white mb-1 shadow-sm">
                  <Pill className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Dissolusi</h1>
                <p className="text-sm text-slate-500">Fitur Perhitungan & Uji Dissolusi</p>
              </div>

              {/* SECTION 1 (DISSOLUSI): Pembakuan */}
              <div id="dissolusi-pembakuan-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Scale className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-semibold text-slate-900">1. Pembakuan</h2>
                </div>

                <div id="dissolusi-pembakuan-input-fields" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Kolom 1: mg zat aktif */}
                  <div id="field-dissolusi-pembakuan-mg-container" className="space-y-1.5">
                    <label htmlFor="input-dissolusi-pembakuan-mg" className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-slate-400" />
                      <span>mg Zat Aktif</span>
                    </label>
                    <div className="relative">
                      <input
                        id="input-dissolusi-pembakuan-mg"
                        type="number"
                        step="any"
                        min="0"
                        value={mgZatAktif}
                        onChange={(e) => setMgZatAktif(e.target.value)}
                        placeholder="Contoh: 10"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all pr-12"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        mg
                      </span>
                    </div>
                  </div>

                  {/* Kolom 2: labu (ml) */}
                  <div id="field-dissolusi-pembakuan-labu-container" className="space-y-1.5">
                    <label htmlFor="select-dissolusi-pembakuan-labu" className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-slate-400" />
                      <span>Labu (ml)</span>
                    </label>
                    <div className="relative">
                      <select
                        id="select-dissolusi-pembakuan-labu"
                        value={standardLabuOptions.includes(Number(labuMl)) ? labuMl : 'custom'}
                        onChange={(e) => {
                          if (e.target.value !== 'custom') {
                            setLabuMl(e.target.value);
                          } else if (standardLabuOptions.includes(Number(labuMl))) {
                            setLabuMl('');
                          }
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                      >
                        <option value="">-- Pilih Ukuran Labu --</option>
                        {standardLabuOptions.map((vol) => (
                          <option key={vol} value={vol.toString()}>
                            Labu Ukur {vol} ml
                          </option>
                        ))}
                        <option value="custom">✍️ Custom (Input Manual)</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    {(!standardLabuOptions.includes(Number(labuMl)) || labuMl === '') && (
                      <div className="relative pt-1">
                        <input
                          type="number"
                          step="any"
                          min="1"
                          value={labuMl}
                          onChange={(e) => setLabuMl(e.target.value)}
                          placeholder="Isi volume labu custom (ml)"
                          className="w-full px-3 py-2 bg-white border border-teal-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          ml
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hasil PPM Pembakuan */}
                <div id="dissolusi-pembakuan-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Equal className="w-3.5 h-3.5" />
                      Hasil Konsentrasi PPM Pembakuan
                    </span>
                  </div>

                  <div id="dissolusi-pembakuan-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPpmValid && ppmResult !== null ? (
                      <>
                        <span className="text-teal-300 font-mono">{formatNumber(ppmResult)}</span>
                        <span className="text-base font-normal text-slate-400">ppm</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPpmValid && (
                    <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                      Rumus: ({mgZatAktif} mg / {labuMl} ml) × 1000 = {formatNumber(ppmResult!)} ppm
                    </p>
                  )}
                </div>
              </div>

              {/* SECTION 2 (DISSOLUSI): Perhitungan Pengenceran PPM */}
              <div id="dissolusi-pengenceran-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pipette className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-semibold text-slate-900">2. Perhitungan Pengenceran PPM</h2>
                </div>

                <div id="dissolusi-pengenceran-input-fields" className="space-y-4">
                  {/* Grid 3 Kolom */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    {/* Kolom 1: Nilai PPM Awal */}
                    <div id="field-dissolusi-ppm-awal-container" className="space-y-1.5">
                      <label htmlFor="input-dissolusi-ppm-awal" className="block text-sm font-medium text-slate-700">
                        Nilai PPM Awal
                      </label>
                      <div className="relative">
                        <input
                          id="input-dissolusi-ppm-awal"
                          type="number"
                          step="any"
                          min="0"
                          value={ppmAwal}
                          onChange={(e) => setPpmAwal(e.target.value)}
                          placeholder="Contoh: 100"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                    {/* Kolom 2: ml Labu (Dropdown scroll down) */}
                    <div id="field-dissolusi-labu-pengenceran-container" className="space-y-1.5">
                      <label htmlFor="select-dissolusi-labu-pengenceran" className="block text-sm font-medium text-slate-700">
                        Ukuran Labu (ml)
                      </label>
                      <div className="relative">
                        <select
                          id="select-dissolusi-labu-pengenceran"
                          value={standardLabuOptions.includes(Number(labuPengenceranMl)) ? labuPengenceranMl : 'custom'}
                          onChange={(e) => {
                            if (e.target.value !== 'custom') {
                              setLabuPengenceranMl(e.target.value);
                            } else if (standardLabuOptions.includes(Number(labuPengenceranMl))) {
                              setLabuPengenceranMl('');
                            }
                          }}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                        >
                          <option value="">-- Pilih Ukuran Labu --</option>
                          {standardLabuOptions.map((vol) => (
                            <option key={vol} value={vol.toString()}>
                              Labu Ukur {vol} ml
                            </option>
                          ))}
                          <option value="custom">✍️ Custom (Input Manual)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      {(!standardLabuOptions.includes(Number(labuPengenceranMl)) || labuPengenceranMl === '') && (
                        <div className="relative pt-1">
                          <input
                            type="number"
                            step="any"
                            min="1"
                            value={labuPengenceranMl}
                            onChange={(e) => setLabuPengenceranMl(e.target.value)}
                            placeholder="Isi volume labu custom (ml)"
                            className="w-full px-3 py-2 bg-white border border-teal-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                            ml
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Kolom 3: Nilai PPM Pengenceran */}
                    <div id="field-dissolusi-ppm-pengenceran-container" className="space-y-1.5">
                      <label htmlFor="input-dissolusi-ppm-pengenceran" className="block text-sm font-medium text-slate-700">
                        PPM Pengenceran
                      </label>
                      <div className="relative">
                        <input
                          id="input-dissolusi-ppm-pengenceran"
                          type="number"
                          step="any"
                          min="0"
                          value={ppmPengenceran}
                          onChange={(e) => setPpmPengenceran(e.target.value)}
                          placeholder="Contoh: 10"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Hasil Pipet PPM (ml) */}
                <div id="dissolusi-pipet-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-teal-300 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Pipette className="w-3.5 h-3.5" />
                      Hasil Volume Pipet
                    </span>
                    <span>ml</span>
                  </div>

                  <div id="dissolusi-pipet-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPengenceranValid && volumePipetResult !== null ? (
                      <>
                        <span className="text-teal-300 font-mono">{formatNumber(volumePipetResult)}</span>
                        <span className="text-base font-normal text-slate-300">ml (pipet dari PPM awal)</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPengenceranValid && (
                    <div className="text-xs text-slate-300 pt-2 border-t border-slate-800 space-y-1">
                      <p>
                        <strong className="text-white">Rumus Pipet:</strong> V1 = (V2 × C2) / C1 = ({labuPengenceranMl} ml × {ppmPengenceran} ppm) / {ppmAwal} ppm = <strong className="text-teal-300">{formatNumber(volumePipetResult!)} ml</strong>
                      </p>
                      {c2 > c1 && (
                        <p className="text-amber-300 font-medium">
                          ⚠️ Perhatian: Nilai PPM pengenceran ({c2} ppm) lebih besar dari PPM awal ({c1} ppm).
                        </p>
                      )}
                    </div>
                  )}
                  {!isPengenceranValid && (
                    <p className="text-xs text-slate-400">
                      Masukkan nilai PPM Awal, Volume Labu, dan PPM Pengenceran untuk melihat hasil volume pipet.
                    </p>
                  )}
                </div>
              </div>

              {/* CARD DISSOLUSI */}
              <div id="dissolusi-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pill className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-semibold text-slate-900">Kalkulator Uji Dissolusi</h2>
                </div>

                {/* Input Parameters Container */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Input Parameter Uji Dissolusi
                  </h3>

                  {/* Top Bar: mL Vessel, Labu Ukur, & Jumlah Zat Aktif */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Field 1: mL Vessel */}
                    <div id="field-vessel-dissolusi-container" className="space-y-1.5">
                      <label htmlFor="input-vessel-dissolusi" className="block text-xs font-semibold text-slate-700">
                        mL Vessel
                      </label>
                      <div className="relative">
                        <input
                          id="input-vessel-dissolusi"
                          type="number"
                          step="any"
                          min="1"
                          value={volumeVesselDissolusi}
                          onChange={(e) => setVolumeVesselDissolusi(e.target.value)}
                          placeholder="900"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          mL
                        </span>
                      </div>
                    </div>

                    {/* Field 2: Opsi Pilihan Labu Ukur */}
                    <div id="field-labu-ukur-dissolusi-container" className="space-y-1.5">
                      <label htmlFor="select-labu-ukur-dissolusi" className="block text-xs font-semibold text-slate-700">
                        Pilihan Labu Ukur
                      </label>
                      <div className="relative">
                        <select
                          id="select-labu-ukur-dissolusi"
                          value={selectedLabuDissolusi}
                          onChange={(e) => setSelectedLabuDissolusi(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer"
                        >
                          {presetLabuDissolusiOptions.map((vol) => (
                            <option key={vol} value={vol.toString()}>
                              Labu Ukur {vol} mL
                            </option>
                          ))}
                          <option value="custom">✍️ Custom (Input Manual Volume Labu)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Field 3: Jumlah Zat Aktif */}
                    <div id="field-jumlah-zat-aktif-container" className="space-y-1.5">
                      <label htmlFor="select-jumlah-zat-aktif" className="block text-xs font-semibold text-slate-700">
                        Jumlah Zat Aktif
                      </label>
                      <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 gap-1 h-[42px] items-center">
                        {[1, 2, 3].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setJumlahZatAktif(num)}
                            className={`flex-1 h-full text-xs font-semibold rounded-md transition-all flex items-center justify-center ${
                              jumlahZatAktif === num
                                ? 'bg-teal-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                            }`}
                          >
                            {num} Zat
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Custom Volume Labu Ukur jika "custom" dipilih */}
                  {selectedLabuDissolusi === 'custom' && (
                    <div id="field-custom-labu-dissolusi-container" className="space-y-1 pt-1">
                      <label htmlFor="input-custom-labu-dissolusi" className="block text-xs font-medium text-teal-700">
                        Volume Labu Ukur Custom (mL)
                      </label>
                      <div className="relative">
                        <input
                          id="input-custom-labu-dissolusi"
                          type="number"
                          step="any"
                          min="1"
                          value={customLabuDissolusi}
                          onChange={(e) => setCustomLabuDissolusi(e.target.value)}
                          placeholder="100"
                          className="w-full px-3.5 py-2 bg-white border border-teal-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          mL
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Dynamic Inputs for Zat Aktif 1, 2, 3 */}
                  <div className="pt-2 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                      <Pill className="w-3.5 h-3.5 text-teal-600" />
                      Detail Dosis & Nama Zat Aktif ({jumlahZatAktif} Pilihan)
                    </h4>

                    {/* Zat Aktif 1 */}
                    <div className="p-3.5 bg-teal-50/50 border border-teal-200/80 rounded-xl space-y-2">
                      <span className="text-xs font-bold text-teal-900 block">Zat Aktif #1</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label htmlFor="input-nama-zat-1" className="block text-[11px] font-medium text-slate-600">
                            Nama Zat Aktif 1
                          </label>
                          <input
                            id="input-nama-zat-1"
                            type="text"
                            value={namaZat1}
                            onChange={(e) => setNamaZat1(e.target.value)}
                            placeholder="Contoh: Parasetamol"
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="input-mg-zat-1" className="block text-[11px] font-medium text-slate-600">
                            mg Zat Aktif 1 / Kaplet
                          </label>
                          <div className="relative">
                            <input
                              id="input-mg-zat-1"
                              type="number"
                              step="any"
                              min="0"
                              value={mgZat1}
                              onChange={(e) => setMgZat1(e.target.value)}
                              placeholder="500"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                              mg
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Zat Aktif 2 (jika jumlah >= 2) */}
                    {jumlahZatAktif >= 2 && (
                      <div className="p-3.5 bg-cyan-50/50 border border-cyan-200/80 rounded-xl space-y-2">
                        <span className="text-xs font-bold text-cyan-900 block">Zat Aktif #2</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="input-nama-zat-2" className="block text-[11px] font-medium text-slate-600">
                              Nama Zat Aktif 2
                            </label>
                            <input
                              id="input-nama-zat-2"
                              type="text"
                              value={namaZat2}
                              onChange={(e) => setNamaZat2(e.target.value)}
                              placeholder="Contoh: Kafen"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="input-mg-zat-2" className="block text-[11px] font-medium text-slate-600">
                              mg Zat Aktif 2 / Kaplet
                            </label>
                            <div className="relative">
                              <input
                                id="input-mg-zat-2"
                                type="number"
                                step="any"
                                min="0"
                                value={mgZat2}
                                onChange={(e) => setMgZat2(e.target.value)}
                                placeholder="250"
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                                mg
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Zat Aktif 3 (jika jumlah >= 3) */}
                    {jumlahZatAktif >= 3 && (
                      <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/80 rounded-xl space-y-2">
                        <span className="text-xs font-bold text-emerald-900 block">Zat Aktif #3</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="input-nama-zat-3" className="block text-[11px] font-medium text-slate-600">
                              Nama Zat Aktif 3
                            </label>
                            <input
                              id="input-nama-zat-3"
                              type="text"
                              value={namaZat3}
                              onChange={(e) => setNamaZat3(e.target.value)}
                              placeholder="Contoh: Fenilefrin HCl"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="input-mg-zat-3" className="block text-[11px] font-medium text-slate-600">
                              mg Zat Aktif 3 / Kaplet
                            </label>
                            <div className="relative">
                              <input
                                id="input-mg-zat-3"
                                type="number"
                                step="any"
                                min="0"
                                value={mgZat3}
                                onChange={(e) => setMgZat3(e.target.value)}
                                placeholder="100"
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                                mg
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Result Card for Dissolusi PPM */}
                <div id="dissolusi-result-card" className="bg-slate-900 text-white rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-teal-400" />
                      Hasil Perhitungan Konsentrasi Dissolusi (PPM)
                    </span>
                  </div>

                  {isDissolusiValid ? (
                    <div className="space-y-3">
                      {/* Result Item 1 */}
                      <div className="bg-slate-800/80 border border-teal-500/30 rounded-lg p-3 space-y-0.5">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="font-semibold text-teal-300">{namaZat1 || 'Zat Aktif 1'}</span>
                          <span className="font-mono">{formatNumber(mg1Val)} mg</span>
                        </div>
                        <div className="text-sm sm:text-base font-semibold text-white flex items-baseline gap-1.5">
                          {ppmZat1 !== null ? (
                            <>
                              <span className="text-teal-300 font-mono">{formatNumber(ppmZat1)}</span>
                              <span className="text-xs font-medium text-slate-400">PPM</span>
                            </>
                          ) : (
                            <span className="text-slate-500 text-sm font-normal">-</span>
                          )}
                        </div>
                      </div>

                      {/* Result Item 2 (if jumlah >= 2) */}
                      {jumlahZatAktif >= 2 && (
                        <div className="bg-slate-800/80 border border-cyan-500/30 rounded-lg p-3 space-y-0.5">
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span className="font-semibold text-cyan-300">{namaZat2 || 'Zat Aktif 2'}</span>
                            <span className="font-mono">{formatNumber(mg2Val)} mg</span>
                          </div>
                          <div className="text-sm sm:text-base font-semibold text-white flex items-baseline gap-1.5">
                            {ppmZat2 !== null ? (
                              <>
                                <span className="text-cyan-300 font-mono">{formatNumber(ppmZat2)}</span>
                                <span className="text-xs font-medium text-slate-400">PPM</span>
                              </>
                            ) : (
                              <span className="text-slate-500 text-sm font-normal">-</span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Result Item 3 (if jumlah >= 3) */}
                      {jumlahZatAktif >= 3 && (
                        <div className="bg-slate-800/80 border border-emerald-500/30 rounded-lg p-3 space-y-0.5">
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span className="font-semibold text-emerald-300">{namaZat3 || 'Zat Aktif 3'}</span>
                            <span className="font-mono">{formatNumber(mg3Val)} mg</span>
                          </div>
                          <div className="text-sm sm:text-base font-semibold text-white flex items-baseline gap-1.5">
                            {ppmZat3 !== null ? (
                              <>
                                <span className="text-emerald-300 font-mono">{formatNumber(ppmZat3)}</span>
                                <span className="text-xs font-medium text-slate-400">PPM</span>
                              </>
                            ) : (
                              <span className="text-slate-500 text-sm font-normal">-</span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-800 space-y-1 text-xs text-slate-400">
                        <div className="flex items-center justify-between bg-slate-950/60 px-3 py-1.5 rounded border border-slate-800 text-[11px]">
                          <span>Volume Vessel: <strong className="text-teal-300 font-mono">{formatNumber(mLVesselVal)} mL</strong></span>
                          <span>Labu Ukur: <strong className="text-teal-300 font-mono">{!isNaN(labuUkurDissolusiVal) ? `${formatNumber(labuUkurDissolusiVal)} mL` : '-'}</strong></span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-amber-300 pt-1">
                      ⚠️ Masukkan Volume Vessel (mL) dan mg Zat Aktif untuk menghitung konsentrasi PPM.
                    </p>
                  )}
                </div>

              </div>

              {/* CARD 2: FITUR PENGENCERAN PPM DISSOLUSI */}
              <div id="pengenceran-dissolusi-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pipette className="w-5 h-5 text-teal-600" />
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Fitur Pengenceran PPM Dissolusi</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Item 1: Zat Aktif 1 */}
                  <div id="pengenceran-zat-1-card" className="p-4 bg-teal-50/60 border border-teal-200/80 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                        <Pill className="w-3.5 h-3.5 text-teal-600" />
                        {namaZat1 || 'Zat Aktif 1'}
                      </span>
                      <span className="text-xs font-mono text-teal-800 bg-teal-100 px-2 py-0.5 rounded font-semibold">
                        PPM Dissolusi: {ppmZat1 !== null ? `${formatNumber(ppmZat1)} PPM` : '-'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Target PPM */}
                      <div id="field-target-ppm-zat-1-container" className="space-y-1">
                        <label htmlFor="input-target-ppm-zat-1" className="block text-xs font-semibold text-slate-700">
                          Target PPM ({namaZat1 || 'Zat 1'})
                        </label>
                        <div className="relative">
                          <input
                            id="input-target-ppm-zat-1"
                            type="number"
                            step="any"
                            min="0"
                            value={targetPpmZat1}
                            onChange={(e) => setTargetPpmZat1(e.target.value)}
                            placeholder="10"
                            className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-12"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                            PPM
                          </span>
                        </div>
                      </div>

                      {/* Opsi Labu Pengenceran */}
                      <div id="field-labu-pengenceran-zat-1-container" className="space-y-1">
                        <label htmlFor="select-labu-pengenceran-zat-1" className="block text-xs font-semibold text-slate-700">
                          Opsi Labu Pengenceran
                        </label>
                        <div className="relative">
                          <select
                            id="select-labu-pengenceran-zat-1"
                            value={selectedLabuPengenceran1}
                            onChange={(e) => setSelectedLabuPengenceran1(e.target.value)}
                            className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none pr-10 cursor-pointer"
                          >
                            {presetLabuDissolusiOptions.map((vol) => (
                              <option key={vol} value={vol.toString()}>
                                Labu Ukur {vol} mL
                              </option>
                            ))}
                            <option value="custom">✍️ Custom Volume Labu</option>
                          </select>
                          <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Input Custom Volume Labu Pengenceran 1 */}
                    {selectedLabuPengenceran1 === 'custom' && (
                      <div id="field-custom-labu-pengenceran-1-container" className="space-y-1 pt-1">
                        <label htmlFor="input-custom-labu-pengenceran-1" className="block text-xs font-medium text-teal-700">
                          Volume Labu Custom (mL)
                        </label>
                        <div className="relative">
                          <input
                            id="input-custom-labu-pengenceran-1"
                            type="number"
                            step="any"
                            min="1"
                            value={customLabuPengenceran1}
                            onChange={(e) => setCustomLabuPengenceran1(e.target.value)}
                            placeholder="100"
                            className="w-full px-3.5 py-2 bg-white border border-teal-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                            mL
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Result Box Alikuot 1 */}
                    <div className="p-3 bg-teal-900 text-white rounded-lg space-y-1">
                      <div className="flex items-center justify-between text-xs text-teal-200">
                        <span>Volume Alikuot Sample Dipipet ({namaZat1}):</span>
                        <span className="font-mono text-[11px] text-teal-300">
                          ({targetPpm1Val || 0} / {ppmZat1 ? formatNumber(ppmZat1) : '0'}) × {labuPengenceran1Val || 0} mL
                        </span>
                      </div>
                      <div className="text-lg sm:text-xl font-bold text-teal-300 font-mono">
                        {alikuot1 !== null ? `${formatNumber(alikuot1)} mL` : '-'}
                      </div>
                    </div>
                  </div>

                  {/* Item 2: Zat Aktif 2 (jika jumlah >= 2) */}
                  {jumlahZatAktif >= 2 && (
                    <div id="pengenceran-zat-2-card" className="p-4 bg-cyan-50/60 border border-cyan-200/80 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-cyan-900 flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-cyan-600" />
                          {namaZat2 || 'Zat Aktif 2'}
                        </span>
                        <span className="text-xs font-mono text-cyan-800 bg-cyan-100 px-2 py-0.5 rounded font-semibold">
                          PPM Dissolusi: {ppmZat2 !== null ? `${formatNumber(ppmZat2)} PPM` : '-'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Target PPM */}
                        <div id="field-target-ppm-zat-2-container" className="space-y-1">
                          <label htmlFor="input-target-ppm-zat-2" className="block text-xs font-semibold text-slate-700">
                            Target PPM ({namaZat2 || 'Zat 2'})
                          </label>
                          <div className="relative">
                            <input
                              id="input-target-ppm-zat-2"
                              type="number"
                              step="any"
                              min="0"
                              value={targetPpmZat2}
                              onChange={(e) => setTargetPpmZat2(e.target.value)}
                              placeholder="5"
                              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-12"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                              PPM
                            </span>
                          </div>
                        </div>

                        {/* Opsi Labu Pengenceran */}
                        <div id="field-labu-pengenceran-zat-2-container" className="space-y-1">
                          <label htmlFor="select-labu-pengenceran-zat-2" className="block text-xs font-semibold text-slate-700">
                            Opsi Labu Pengenceran
                          </label>
                          <div className="relative">
                            <select
                              id="select-labu-pengenceran-zat-2"
                              value={selectedLabuPengenceran2}
                              onChange={(e) => setSelectedLabuPengenceran2(e.target.value)}
                              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none pr-10 cursor-pointer"
                            >
                              {presetLabuDissolusiOptions.map((vol) => (
                                <option key={vol} value={vol.toString()}>
                                  Labu Ukur {vol} mL
                                </option>
                              ))}
                              <option value="custom">✍️ Custom Volume Labu</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      {/* Input Custom Volume Labu Pengenceran 2 */}
                      {selectedLabuPengenceran2 === 'custom' && (
                        <div id="field-custom-labu-pengenceran-2-container" className="space-y-1 pt-1">
                          <label htmlFor="input-custom-labu-pengenceran-2" className="block text-xs font-medium text-cyan-700">
                            Volume Labu Custom (mL)
                          </label>
                          <div className="relative">
                            <input
                              id="input-custom-labu-pengenceran-2"
                              type="number"
                              step="any"
                              min="1"
                              value={customLabuPengenceran2}
                              onChange={(e) => setCustomLabuPengenceran2(e.target.value)}
                              placeholder="100"
                              className="w-full px-3.5 py-2 bg-white border border-cyan-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                              mL
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Result Box Alikuot 2 */}
                      <div className="p-3 bg-slate-900 text-white rounded-lg space-y-1">
                        <div className="flex items-center justify-between text-xs text-cyan-200">
                          <span>Volume Alikuot Sample Dipipet ({namaZat2}):</span>
                          <span className="font-mono text-[11px] text-cyan-300">
                            ({targetPpm2Val || 0} / {ppmZat2 ? formatNumber(ppmZat2) : '0'}) × {labuPengenceran2Val || 0} mL
                          </span>
                        </div>
                        <div className="text-lg sm:text-xl font-bold text-cyan-300 font-mono">
                          {alikuot2 !== null ? `${formatNumber(alikuot2)} mL` : '-'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Item 3: Zat Aktif 3 (jika jumlah >= 3) */}
                  {jumlahZatAktif >= 3 && (
                    <div id="pengenceran-zat-3-card" className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-emerald-600" />
                          {namaZat3 || 'Zat Aktif 3'}
                        </span>
                        <span className="text-xs font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-semibold">
                          PPM Dissolusi: {ppmZat3 !== null ? `${formatNumber(ppmZat3)} PPM` : '-'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Target PPM */}
                        <div id="field-target-ppm-zat-3-container" className="space-y-1">
                          <label htmlFor="input-target-ppm-zat-3" className="block text-xs font-semibold text-slate-700">
                            Target PPM ({namaZat3 || 'Zat 3'})
                          </label>
                          <div className="relative">
                            <input
                              id="input-target-ppm-zat-3"
                              type="number"
                              step="any"
                              min="0"
                              value={targetPpmZat3}
                              onChange={(e) => setTargetPpmZat3(e.target.value)}
                              placeholder="2"
                              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-12"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                              PPM
                            </span>
                          </div>
                        </div>

                        {/* Opsi Labu Pengenceran */}
                        <div id="field-labu-pengenceran-zat-3-container" className="space-y-1">
                          <label htmlFor="select-labu-pengenceran-zat-3" className="block text-xs font-semibold text-slate-700">
                            Opsi Labu Pengenceran
                          </label>
                          <div className="relative">
                            <select
                              id="select-labu-pengenceran-zat-3"
                              value={selectedLabuPengenceran3}
                              onChange={(e) => setSelectedLabuPengenceran3(e.target.value)}
                              className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none pr-10 cursor-pointer"
                            >
                              {presetLabuDissolusiOptions.map((vol) => (
                                <option key={vol} value={vol.toString()}>
                                  Labu Ukur {vol} mL
                                </option>
                              ))}
                              <option value="custom">✍️ Custom Volume Labu</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      {/* Input Custom Volume Labu Pengenceran 3 */}
                      {selectedLabuPengenceran3 === 'custom' && (
                        <div id="field-custom-labu-pengenceran-3-container" className="space-y-1 pt-1">
                          <label htmlFor="input-custom-labu-pengenceran-3" className="block text-xs font-medium text-emerald-700">
                            Volume Labu Custom (mL)
                          </label>
                          <div className="relative">
                            <input
                              id="input-custom-labu-pengenceran-3"
                              type="number"
                              step="any"
                              min="1"
                              value={customLabuPengenceran3}
                              onChange={(e) => setCustomLabuPengenceran3(e.target.value)}
                              placeholder="100"
                              className="w-full px-3.5 py-2 bg-white border border-emerald-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                              mL
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Result Box Alikuot 3 */}
                      <div className="p-3 bg-slate-900 text-white rounded-lg space-y-1">
                        <div className="flex items-center justify-between text-xs text-emerald-200">
                          <span>Volume Alikuot Sample Dipipet ({namaZat3}):</span>
                          <span className="font-mono text-[11px] text-emerald-300">
                            ({targetPpm3Val || 0} / {ppmZat3 ? formatNumber(ppmZat3) : '0'}) × {labuPengenceran3Val || 0} mL
                          </span>
                        </div>
                        <div className="text-lg sm:text-xl font-bold text-emerald-300 font-mono">
                          {alikuot3 !== null ? `${formatNumber(alikuot3)} mL` : '-'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'fase_gerak' ? (
            /* View Fase Gerak / Media */
            <div id="fase-gerak-view-container" className="space-y-6">
              <div id="fase-gerak-header" className="text-center space-y-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-600 text-white mb-1 shadow-sm">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Fase Gerak / Media</h1>
                <p className="text-sm text-slate-500">Kalkulator Perhitungan Pembuatan Fase Gerak & Media</p>
              </div>

              {/* CARD 1: INPUT FG/MEDIA */}
              <div id="fase-gerak-input-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <FlaskConical className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-semibold text-slate-900">Input Pembuatan FG / Media</h2>
                </div>

                {/* Top Fields: Jumlah Volume Total & Jumlah Jenis Reagen */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Field 1: Jumlah (mL) Pembuatan FG/Media */}
                  <div id="field-volume-total-fg-container" className="space-y-1.5">
                    <label htmlFor="input-volume-total-fg" className="block text-sm font-medium text-slate-700">
                      Jumlah (mL) Pembuatan FG / Media
                    </label>
                    <div className="relative">
                      <input
                        id="input-volume-total-fg"
                        type="number"
                        step="any"
                        min="1"
                        value={volumeTotalFgMedia}
                        onChange={(e) => setVolumeTotalFgMedia(e.target.value)}
                        placeholder="Contoh: 1000"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all pr-12 font-medium"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        mL
                      </span>
                    </div>
                  </div>

                  {/* Field 2: Input Jumlah Jenis Reagen (Dropdown 1-10) */}
                  <div id="field-jumlah-jenis-reagen-container" className="space-y-1.5">
                    <label htmlFor="select-jumlah-jenis-reagen" className="block text-sm font-medium text-slate-700">
                      Input Jumlah Jenis Reagen
                    </label>
                    <div className="relative">
                      <select
                        id="select-jumlah-jenis-reagen"
                        value={jumlahJenisReagen}
                        onChange={(e) => setJumlahJenisReagen(parseInt(e.target.value, 10))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-semibold text-purple-700"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <option key={num} value={num}>
                            {num} Jenis Reagen
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Dynamic Reagent Input Fields */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-semibold text-slate-800">
                      Detail Nama Reagen & Nilai Perbandingan ({jumlahJenisReagen} Reagen)
                    </label>
                  </div>

                  <div className="space-y-3">
                    {activeReagents.map((reagen, idx) => (
                      <div
                        key={idx}
                        id={`reagen-input-row-${idx + 1}`}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80"
                      >
                        {/* Kolom Sisi Kiri: Nama Reagen */}
                        <div id={`field-nama-reagen-container-${idx + 1}`} className="space-y-1">
                          <label
                            htmlFor={`input-nama-reagen-${idx + 1}`}
                            className="block text-xs font-medium text-slate-600"
                          >
                            Reagen {idx + 1}: Nama Reagen
                          </label>
                          <div className="flex gap-1.5 items-center">
                            <input
                              id={`input-nama-reagen-${idx + 1}`}
                              type="text"
                              value={reagen.nama}
                              onChange={(e) => handleReagenChange(idx, 'nama', e.target.value)}
                              placeholder={`Contoh: ${idx === 0 ? 'Metanol (HPLC)' : idx === 1 ? 'Air Aquabidest' : `Reagen ${idx + 1}`}`}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all font-medium"
                            />
                            <select
                              aria-label={`Pilih Reagen Preset ${idx + 1}`}
                              className="px-2 py-2 bg-slate-100 border border-slate-300 rounded-lg text-slate-700 text-xs focus:outline-none cursor-pointer shrink-0 max-w-[110px]"
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleReagenChange(idx, 'nama', e.target.value);
                                  e.target.value = '';
                                }
                              }}
                              defaultValue=""
                            >
                              <option value="" disabled>Pilih...</option>
                              <optgroup label="Pelarut HPLC">
                                <option value="Metanol (MeOH) HPLC Grade">Metanol (MeOH)</option>
                                <option value="Asetonitril (ACN) HPLC Grade">Asetonitril (ACN)</option>
                                <option value="Air Aquabidest (HPLC Grade)">Aquabidest / Air</option>
                                <option value="Isopropanol (IPA)">Isopropanol (IPA)</option>
                                <option value="Tetrahidrofuran (THF)">THF</option>
                              </optgroup>
                              <optgroup label="Asam & Modifier">
                                <option value="Asam Asetat 0.1%">Asam Asetat 0.1%</option>
                                <option value="Asam Format 0.1%">Asam Format 0.1%</option>
                                <option value="Trifluoroacetic Acid (TFA) 0.1%">TFA 0.1%</option>
                                <option value="Trietilamina (TEA) 0.1%">TEA 0.1%</option>
                              </optgroup>
                              <optgroup label="Buffer & Saline">
                                <option value="Buffer Fosfat pH 3.0">Buffer Fosfat pH 3.0</option>
                                <option value="Buffer Fosfat pH 4.5">Buffer Fosfat pH 4.5</option>
                                <option value="Buffer Fosfat pH 6.8">Buffer Fosfat pH 6.8</option>
                                <option value="Buffer Asetat pH 4.5">Buffer Asetat pH 4.5</option>
                                <option value="Ammonium Asetat 10 mM">Ammonium Asetat 10 mM</option>
                                <option value="SLS 0.5%">SLS 0.5%</option>
                              </optgroup>
                            </select>
                          </div>
                        </div>

                        {/* Kolom Sisi Kanan: Nilai Perbandingan */}
                        <div id={`field-perbandingan-reagen-container-${idx + 1}`} className="space-y-1">
                          <label
                            htmlFor={`input-perbandingan-reagen-${idx + 1}`}
                            className="block text-xs font-medium text-slate-600"
                          >
                            Reagen {idx + 1}: Nilai Perbandingan
                          </label>
                          <div className="relative">
                            <input
                              id={`input-perbandingan-reagen-${idx + 1}`}
                              type="number"
                              step="any"
                              min="0"
                              value={reagen.perbandingan}
                              onChange={(e) => handleReagenChange(idx, 'perbandingan', e.target.value)}
                              placeholder="Contoh: 1"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all font-medium pr-12"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                              bagian
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CARD 2: HASIL PERHITUNGAN VOLUME Masing-Masing Reagen */}
              <div id="fase-gerak-result-card" className="bg-slate-900 text-white rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-purple-400" />
                    <h3 className="text-base font-semibold text-white">Hasil Volume Pembuatan Reagen</h3>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 bg-purple-950 text-purple-300 rounded-full border border-purple-800/60">
                    Total: {isFgMediaValid ? `${formatNumber(volumeTotalFgMediaVal)} mL` : '-'}
                  </span>
                </div>

                {!isFgMediaValid && (
                  <p className="text-xs text-amber-300">
                    ⚠️ Masukkan Jumlah (mL) Pembuatan FG/Media dan Nilai Perbandingan Reagen untuk melihat hasil perhitungan volume.
                  </p>
                )}

                {isFgMediaValid && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2.5">
                      {calculatedReagents.map((item, idx) => (
                        <div
                          key={idx}
                          id={`result-reagen-item-${idx + 1}`}
                          className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <span className="text-sm font-semibold text-purple-200">
                              {item.nama}
                            </span>
                            <div className="text-[11px] text-slate-400">
                              Perbandingan: <strong className="text-slate-200">{item.perbandingan}</strong> dari Total ({totalRatio})
                            </div>
                          </div>

                          <div className="text-right">
                            <div id={`value-volume-reagen-${idx + 1}`} className="text-lg font-bold font-mono text-purple-300">
                              {item.volumeHasil !== null ? formatNumber(item.volumeHasil) : '-'} <span className="text-xs font-normal text-slate-400">mL</span>
                            </div>
                            {item.isValid && item.volumeHasil !== null && (
                              <div className="text-[10px] text-slate-400 font-mono">
                                Rumus: ({item.perbandingan} / {totalRatio}) × {volumeTotalFgMediaVal} mL
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 space-y-1">
                      <p>
                        <strong>Total Perbandingan Ratio:</strong> {activeReagents.map((r, i) => `${r.nama.trim() || `R${i+1}`} (${r.perbandingan || '0'})`).join(' : ')} = <strong className="text-purple-300">{totalRatio} Bagian</strong>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Rumus: (Nilai Perbandingan Reagen / Total Perbandingan) × Jumlah (mL) Pembuatan FG/Media
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* CARD 2: PENENTUAN NILAI (N) LIQUID & PEMIPETAN */}
              <div id="liquid-normalitas-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <FlaskConical className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-slate-900">Penentuan Nilai (N) Liquid & Pemipetan</h2>
                </div>

                {/* Scroll Down Select Option for Liquid Reagents */}
                <div id="liquid-preset-container" className="space-y-2">
                  <label htmlFor="select-preset-liquid-reagent" className="block text-xs font-semibold text-slate-700">
                    Pilih Reagen Liquid / Mode Custom
                  </label>
                  <div className="relative">
                    <select
                      id="select-preset-liquid-reagent"
                      value={selectedLiquidPreset}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedLiquidPreset(val);
                        if (val === 'custom') {
                          if (namaReagenLiquid.includes('-')) {
                            setNamaReagenLiquid('');
                          }
                        } else {
                          const idx = parseInt(val, 10);
                          if (!isNaN(idx) && presetLiquidReagents[idx]) {
                            const pr = presetLiquidReagents[idx];
                            setNamaReagenLiquid(pr.nama);
                            setPersenKemurnian(pr.persen);
                            setMassaJenis(pr.rho);
                            setBeratMolekul(pr.mr);
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer"
                    >
                      <option value="custom">✍️ Custom (Input Manual Nama Reagen)</option>
                      {presetLiquidCategories.map((cat, catIdx) => {
                        let offset = 0;
                        for (let i = 0; i < catIdx; i++) {
                          offset += presetLiquidCategories[i].items.length;
                        }
                        return (
                          <optgroup key={catIdx} label={cat.category}>
                            {cat.items.map((pr, itemIdx) => {
                              const globalIdx = offset + itemIdx;
                              return (
                                <option key={globalIdx} value={globalIdx.toString()}>
                                  {pr.nama}
                                </option>
                              );
                            })}
                          </optgroup>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Input Custom Nama Reagen Liquid */}
                  {selectedLiquidPreset === 'custom' && (
                    <div id="field-custom-nama-liquid-container" className="space-y-1 pt-1">
                      <label htmlFor="input-custom-nama-liquid" className="block text-xs font-medium text-indigo-700">
                        Nama Reagen Custom
                      </label>
                      <input
                        id="input-custom-nama-liquid"
                        type="text"
                        value={namaReagenLiquid}
                        onChange={(e) => setNamaReagenLiquid(e.target.value)}
                        placeholder="Contoh: Asam Asetat Custom 80%"
                        className="w-full px-3.5 py-2 bg-white border border-indigo-300 rounded-lg text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                  )}
                </div>

                {/* Sub-section 1: Parameter Normalitas Stok (N1 = (% * ρ * 10) / Mr) */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-800">
                    1. Parameter Stok Liquid (Normalitas N₁)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Kadar / Kemurnian (%) */}
                    <div id="field-kadar-liquid-container" className="space-y-1">
                      <label htmlFor="input-kadar-liquid" className="block text-xs font-medium text-slate-600">
                        Kadar / Kemurnian (%)
                      </label>
                      <div className="relative">
                        <input
                          id="input-kadar-liquid"
                          type="number"
                          step="any"
                          min="0"
                          max="100"
                          value={persenKemurnian}
                          onChange={(e) => setPersenKemurnian(e.target.value)}
                          placeholder="37"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-8 font-medium"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          %
                        </span>
                      </div>
                    </div>

                    {/* Massa Jenis (ρ) */}
                    <div id="field-massa-jenis-liquid-container" className="space-y-1">
                      <label htmlFor="input-massa-jenis-liquid" className="block text-xs font-medium text-slate-600">
                        Massa Jenis / ρ (g/mL)
                      </label>
                      <div className="relative">
                        <input
                          id="input-massa-jenis-liquid"
                          type="number"
                          step="any"
                          min="0"
                          value={massaJenis}
                          onChange={(e) => setMassaJenis(e.target.value)}
                          placeholder="1.19"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12 font-medium"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                          g/mL
                        </span>
                      </div>
                    </div>

                    {/* Berat Molekul (Mr) */}
                    <div id="field-bm-liquid-container" className="space-y-1">
                      <label htmlFor="input-bm-liquid" className="block text-xs font-medium text-slate-600">
                        Berat Molekul / Mr (g/mol)
                      </label>
                      <div className="relative">
                        <input
                          id="input-bm-liquid"
                          type="number"
                          step="any"
                          min="0"
                          value={beratMolekul}
                          onChange={(e) => setBeratMolekul(e.target.value)}
                          placeholder="36.46"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12 font-medium"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                          g/mol
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-section 2: Target Pengenceran (V1 * N1 = V2 * N2) */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-800">
                    2. Target Pembuatan (Rumus Pengenceran V₁ × N₁ = V₂ × N₂)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Target Normalitas (N2, N) */}
                    <div id="field-target-normalitas-container" className="space-y-1">
                      <label htmlFor="input-target-normalitas" className="block text-xs font-medium text-slate-600">
                        Target Normalitas N₂ (N)
                      </label>
                      <div className="relative">
                        <input
                          id="input-target-normalitas"
                          type="number"
                          step="any"
                          min="0"
                          value={targetNormalitas}
                          onChange={(e) => setTargetNormalitas(e.target.value)}
                          placeholder="0.1"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-8 font-medium"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          N
                        </span>
                      </div>
                    </div>

                    {/* Jumlah (mL) Pembuatan FG / Media (V2, mL) */}
                    <div id="field-volume-v2-liquid-container" className="space-y-1">
                      <label htmlFor="input-volume-v2-liquid" className="block text-xs font-medium text-slate-600">
                        Jumlah (mL) Pembuatan FG / Media (V₂)
                      </label>
                      <div className="relative">
                        <input
                          id="input-volume-v2-liquid"
                          type="number"
                          step="any"
                          min="1"
                          value={volumePembuatanLiquid}
                          onChange={(e) => setVolumePembuatanLiquid(e.target.value)}
                          placeholder="1000"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12 font-medium"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          mL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Result Card for Liquid Normalitas & Pemipetan */}
                <div id="liquid-result-card" className="bg-slate-900 text-white rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-indigo-400" />
                      Hasil Normalitas & Volume Pemipetan
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Normalitas Stok N1 */}
                    <div id="normalitas-n1-result-box" className="bg-slate-800/80 p-3.5 rounded-lg border border-slate-700/80 space-y-1">
                      <span className="text-xs text-slate-400 font-medium block">
                        Normalitas Stok Liquid (N₁)
                      </span>
                      <div id="value-normalitas-n1" className="text-xl sm:text-2xl font-bold text-indigo-300 font-mono">
                        {isN1Valid && normalitasN1 !== null ? (
                          <>
                            {formatNumber(normalitasN1)} <span className="text-xs font-normal text-indigo-200">N</span>
                          </>
                        ) : (
                          <span className="text-slate-500 text-base font-normal">-</span>
                        )}
                      </div>
                      {isN1Valid && normalitasN1 !== null && (
                        <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-700 font-mono">
                          N₁ = ({persenKemurnian}% × {massaJenis} × 10) / {beratMolekul}
                        </p>
                      )}
                    </div>

                    {/* Volume Pemipetan V1 */}
                    <div id="volume-v1-result-box" className="bg-slate-800/80 p-3.5 rounded-lg border border-slate-700/80 space-y-1">
                      <span className="text-xs text-slate-400 font-medium block">
                        Volume Pemipetan yang Diambil (V₁)
                      </span>
                      <div id="value-volume-v1" className="text-xl sm:text-2xl font-bold text-emerald-300 font-mono">
                        {isV1Valid && volumePemipetanV1 !== null ? (
                          <>
                            {formatNumber(volumePemipetanV1)} <span className="text-xs font-normal text-emerald-200">mL</span>
                          </>
                        ) : (
                          <span className="text-slate-500 text-base font-normal">-</span>
                        )}
                      </div>
                      {isV1Valid && volumePemipetanV1 !== null && normalitasN1 !== null && (
                        <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-700 font-mono">
                          V₁ = ({volumePembuatanLiquid} mL × {targetNormalitas} N) / {formatNumber(normalitasN1)} N
                        </p>
                      )}
                    </div>
                  </div>

                  {(!isN1Valid || !isV1Valid) && (
                    <p className="text-xs text-slate-400">
                      ⚠️ Lengkapi parameter Kemurnian (%), Massa Jenis (ρ), Berat Molekul (Mr), Target Normalitas (N₂), dan Jumlah Pembuatan FG/Media (V₂) untuk menghitung volume pemipetan.
                    </p>
                  )}
                </div>

              </div>

              {/* CARD 3: PENENTUAN NILAI (N) PADATAN & PENIMBANGAN */}
              <div id="solid-normalitas-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Scale className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-semibold text-slate-900">3. Penentuan Nilai (N) Padatan & Penimbangan</h2>
                </div>

                {/* Scroll Down Select Option for Solid Reagents */}
                <div id="solid-preset-container" className="space-y-2">
                  <label htmlFor="select-preset-solid-reagent" className="block text-xs font-semibold text-slate-700">
                    Pilih Reagen Padatan / Mode Custom
                  </label>
                  <div className="relative">
                    <select
                      id="select-preset-solid-reagent"
                      value={selectedSolidPreset}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedSolidPreset(val);
                        if (val === 'custom') {
                          if (namaReagenSolid.includes('-')) {
                            setNamaReagenSolid('');
                          }
                        } else {
                          const idx = parseInt(val, 10);
                          if (!isNaN(idx) && presetSolidReagents[idx]) {
                            const sr = presetSolidReagents[idx];
                            setNamaReagenSolid(sr.nama);
                            setBmPadatan(sr.mr);
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer"
                    >
                      <option value="custom">✍️ Custom (Input Manual Nama Reagen)</option>
                      {presetSolidCategories.map((cat, catIdx) => {
                        let offset = 0;
                        for (let i = 0; i < catIdx; i++) {
                          offset += presetSolidCategories[i].items.length;
                        }
                        return (
                          <optgroup key={catIdx} label={cat.category}>
                            {cat.items.map((sr, itemIdx) => {
                              const globalIdx = offset + itemIdx;
                              return (
                                <option key={globalIdx} value={globalIdx.toString()}>
                                  {sr.nama} (Mr: {sr.mr})
                                </option>
                              );
                            })}
                          </optgroup>
                        );
                      })}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Input Custom Nama Reagen Solid */}
                  {selectedSolidPreset === 'custom' && (
                    <div id="field-custom-nama-solid-container" className="space-y-1 pt-1">
                      <label htmlFor="input-custom-nama-solid" className="block text-xs font-medium text-emerald-700">
                        Nama Reagen Custom
                      </label>
                      <input
                        id="input-custom-nama-solid"
                        type="text"
                        value={namaReagenSolid}
                        onChange={(e) => setNamaReagenSolid(e.target.value)}
                        placeholder="Contoh: Natrium Benzoat Padat"
                        className="w-full px-3.5 py-2 bg-white border border-emerald-300 rounded-lg text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                      />
                    </div>
                  )}
                </div>

                {/* Parameter Input Fields */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Input Parameter Rumus N = (gram / Mr) × (1000 / V)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Target Normalitas (N) */}
                    <div id="field-target-normalitas-padatan-container" className="flex flex-col justify-end space-y-1">
                      <label htmlFor="input-target-normalitas-padatan" className="block text-xs font-semibold text-slate-700 min-h-[32px] flex items-end pb-1">
                        Target Normalitas N (N)
                      </label>
                      <div className="relative">
                        <input
                          id="input-target-normalitas-padatan"
                          type="number"
                          step="any"
                          min="0"
                          value={targetNormalitasPadatan}
                          onChange={(e) => setTargetNormalitasPadatan(e.target.value)}
                          placeholder="0.1"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all pr-8"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          N
                        </span>
                      </div>
                    </div>

                    {/* Berat Molekul (Mr) */}
                    <div id="field-bm-padatan-container" className="flex flex-col justify-end space-y-1">
                      <label htmlFor="input-bm-padatan" className="block text-xs font-semibold text-slate-700 min-h-[32px] flex items-end pb-1">
                        Berat Molekul / Mr (g/mol)
                      </label>
                      <div className="relative">
                        <input
                          id="input-bm-padatan"
                          type="number"
                          step="any"
                          min="0"
                          value={bmPadatan}
                          onChange={(e) => setBmPadatan(e.target.value)}
                          placeholder="40.00"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all pr-14"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none">
                          g/mol
                        </span>
                      </div>
                    </div>

                    {/* Jumlah (mL) Pembuatan Solvent */}
                    <div id="field-volume-solvent-padatan-container" className="flex flex-col justify-end space-y-1">
                      <label htmlFor="input-volume-solvent-padatan" className="block text-xs font-semibold text-slate-700 min-h-[32px] flex items-end pb-1">
                        Jumlah (mL) Pembuatan Solvent
                      </label>
                      <div className="relative">
                        <input
                          id="input-volume-solvent-padatan"
                          type="number"
                          step="any"
                          min="1"
                          value={volumeSolventPadatan}
                          onChange={(e) => setVolumeSolventPadatan(e.target.value)}
                          placeholder="1000"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          mL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Result Card for Penimbangan Padatan */}
                <div id="solid-result-card" className="bg-slate-900 text-white rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-emerald-400" />
                      Hasil Penimbangan Padatan (Gram)
                    </span>
                    <span className="text-[11px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
                      Gram
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div id="value-gram-padatan" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                      {isPadatanValid && hasilGramPadatan !== null ? (
                        <>
                          <span className="text-emerald-300">{formatNumber(hasilGramPadatan)}</span>
                          <span className="text-base font-medium text-slate-300">gram</span>
                          <span className="text-xs font-normal text-slate-400 ml-1">
                            ({formatNumber(hasilMgPadatan!)} mg)
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-500 text-xl font-normal">-</span>
                      )}
                    </div>

                    {isPadatanValid && (
                      <div className="pt-2 border-t border-slate-800 space-y-1 text-xs text-slate-400 font-mono">
                        <p>
                          <strong>Rumus:</strong> N = (gram / Mr) × (1000 / V)
                        </p>
                        <p className="text-emerald-300">
                          gram = ({targetNormalitasPadatan} N × {bmPadatan} g/mol × {volumeSolventPadatan} mL) / 1000 = <strong>{formatNumber(hasilGramPadatan!)} gram</strong>
                        </p>
                      </div>
                    )}

                    {!isPadatanValid && (
                      <p className="text-xs text-amber-300 pt-1">
                        ⚠️ Masukkan Target Normalitas (N), Berat Molekul / Mr (g/mol), dan Jumlah (mL) Pembuatan Solvent untuk menghitung massa penimbangan.
                      </p>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ) : activeTab === 'produk' ? (
            /* Menu Produk - Fitur Pembakuan & Kadar PPM Produk */
            <div id="produk-view-container" className="space-y-6">
              <div id="produk-header" className="text-center space-y-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white mb-1 shadow-sm">
                  <Package className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Fitur Produk</h1>
                <p className="text-sm text-slate-500">Perhitungan Pembakuan & Kadar PPM Produk</p>
              </div>

              {/* CARD 1: PEMBAKUAN */}
              <div id="pembakuan-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Scale className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-slate-900">1. Pembakuan</h2>
                </div>

                <div id="pembakuan-input-fields" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Kolom 1: Mg Zat Aktif */}
                  <div id="field-mg-pembakuan-container" className="space-y-1.5">
                    <label htmlFor="input-mg-pembakuan" className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-slate-400" />
                      <span>Mg Zat Aktif</span>
                    </label>
                    <div className="relative">
                      <input
                        id="input-mg-pembakuan"
                        type="number"
                        step="any"
                        min="0"
                        value={mgPembakuan}
                        onChange={(e) => setMgPembakuan(e.target.value)}
                        placeholder="Contoh: 10"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all pr-12"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        mg
                      </span>
                    </div>
                  </div>

                  {/* Kolom 2: Pilihan Nilai Labu */}
                  <div id="field-labu-pembakuan-container" className="space-y-1.5">
                    <label htmlFor="select-labu-pembakuan" className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-slate-400" />
                      <span>Nilai Labu (ml)</span>
                    </label>
                    <div className="relative">
                      <select
                        id="select-labu-pembakuan"
                        value={labuPembakuan}
                        onChange={(e) => setLabuPembakuan(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                      >
                        {presetLabuPembakuanOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt} ml
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Tombol Pilihan Cepat Labu Pembakuan */}
                <div id="preset-labu-pembakuan-buttons" className="space-y-1.5 pt-1">
                  <span className="text-xs font-medium text-slate-500">Pilihan Cepat Volume Labu (ml):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {presetLabuPembakuanOptions.map((opt) => (
                      <button
                        key={opt}
                        id={`btn-pembakuan-labu-${opt}`}
                        type="button"
                        onClick={() => setLabuPembakuan(opt.toString())}
                        className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                          labuPembakuan === opt.toString()
                            ? 'bg-blue-600 text-white shadow-xs scale-105'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {opt} ml
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hasil Nilai PPM Pembakuan */}
                <div id="pembakuan-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Equal className="w-3.5 h-3.5 text-blue-400" />
                      Hasil Nilai PPM Pembakuan
                    </span>
                  </div>

                  <div id="pembakuan-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPembakuanValid && ppmPembakuanResult !== null ? (
                      <>
                        <span>{formatNumber(ppmPembakuanResult)}</span>
                        <span className="text-base font-normal text-slate-400">ppm</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPembakuanValid && (
                    <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                      Rumus Pembakuan: ({mgPembakuan} mg / {labuPembakuan} ml) × 1000 = <strong className="text-blue-300">{formatNumber(ppmPembakuanResult!)} ppm</strong>
                    </p>
                  )}
                  {!isPembakuanValid && (
                    <p className="text-xs text-slate-500">
                      Masukkan Mg Zat Aktif dan pilih volume labu untuk melihat hasil nilai PPM.
                    </p>
                  )}
                </div>
              </div>

              {/* CARD 2: PENGENCERAN PEMBAKUAN */}
              <div id="pengenceran-pembakuan-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pipette className="w-5 h-5 text-sky-600" />
                  <h2 className="text-lg font-semibold text-slate-900">2. Pengenceran Pembakuan</h2>
                </div>

                {/* 2 Kolom Input */}
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Kolom 1: Target Nilai PPM */}
                    <div id="field-target-ppm-pembakuan-container" className="space-y-1.5">
                      <label htmlFor="input-target-ppm-pembakuan" className="block text-sm font-medium text-slate-700">
                        1. Target Nilai PPM
                      </label>
                      <div className="relative">
                        <input
                          id="input-target-ppm-pembakuan"
                          type="number"
                          step="any"
                          min="0"
                          value={targetPpmPengenceranPembakuan}
                          onChange={(e) => setTargetPpmPengenceranPembakuan(e.target.value)}
                          placeholder="Contoh: 10"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                    {/* Kolom 2: Nilai Labu (mL) */}
                    <div id="field-labu-pengenceran-pembakuan-container" className="space-y-1.5">
                      <label htmlFor="select-labu-pengenceran-pembakuan" className="block text-sm font-medium text-slate-700">
                        2. Nilai Labu (mL)
                      </label>
                      <div className="relative">
                        <select
                          id="select-labu-pengenceran-pembakuan"
                          value={labuPengenceranPembakuan}
                          onChange={(e) => setLabuPengenceranPembakuan(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                        >
                          {presetLabuPengenceranPembakuanOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt} ml
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Tombol Pilihan Cepat Volume Labu */}
                  <div id="preset-labu-pengenceran-pembakuan-buttons" className="space-y-1.5 pt-1">
                    <span className="text-xs font-medium text-slate-500">Pilihan Cepat Volume Labu (ml):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {presetLabuPengenceranPembakuanOptions.map((opt) => (
                        <button
                          key={opt}
                          id={`btn-pembakuan-pengenceran-labu-${opt}`}
                          type="button"
                          onClick={() => setLabuPengenceranPembakuan(opt.toString())}
                          className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                            labuPengenceranPembakuan === opt.toString()
                              ? 'bg-sky-600 text-white shadow-xs scale-105'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {opt} ml
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hasil Pengenceran Pembakuan */}
                <div id="pengenceran-pembakuan-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-sky-400 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Pipette className="w-3.5 h-3.5 text-sky-400" />
                      Hasil Volume Pengenceran Pembakuan
                    </span>
                    <span>mL</span>
                  </div>

                  <div id="pengenceran-pembakuan-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPengenceranPembakuanValid && hasilPengenceranPembakuanmL !== null ? (
                      <>
                        <span>{formatNumber(hasilPengenceranPembakuanmL)}</span>
                        <span className="text-base font-normal text-sky-300">mL</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPengenceranPembakuanValid && (
                    <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                      <strong>Rumus:</strong> ({targetPpmPengenceranPembakuan} ppm / {formatNumber(ppmPembakuanResult!)} ppm) × {labuPengenceranPembakuan} ml = <strong className="text-sky-300">{formatNumber(hasilPengenceranPembakuanmL!)} mL</strong>
                    </p>
                  )}
                  {!isPengenceranPembakuanValid && (
                    <p className="text-xs text-slate-500">
                      {(!isPembakuanValid || ppmPembakuanResult === null || ppmPembakuanResult <= 0)
                        ? '⚠️ Masukkan Mg Zat Aktif dan Volume Labu pada Fitur 1 (Pembakuan) terlebih dahulu.'
                        : 'Masukkan Target Nilai PPM dan Pilih Nilai Labu (mL) untuk melihat hasil.'}
                    </p>
                  )}
                </div>
              </div>

              {/* CARD 3: KADAR PPM PRODUK */}
              <div id="kadar-ppm-produk-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pill className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-semibold text-slate-900">3. Kadar PPM Produk</h2>
                </div>

                {/* Input Fields Kadar PPM Produk */}
                <div className="space-y-5">
                  {/* Input Utama: Jumlah Kaplet Ditimbang */}
                  <div id="field-jumlah-kaplet-container" className="space-y-1.5 max-w-xs">
                    <label htmlFor="input-jumlah-kaplet" className="block text-sm font-medium text-slate-700">
                      Jumlah Kaplet Ditimbang
                    </label>
                    <div className="relative">
                      <input
                        id="input-jumlah-kaplet"
                        type="number"
                        step="any"
                        min="1"
                        value={jumlahKapletDitimbang}
                        onChange={(e) => setJumlahKapletDitimbang(e.target.value)}
                        placeholder="Contoh: 20"
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all pr-16"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        kaplet
                      </span>
                    </div>
                  </div>

                  {/* Input Nilai (g) 10 Sampel */}
                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <span>Input Nilai (g) Sampel (A1 - D2, Custom 1 & 2)</span>
                      </label>
                      <span className="text-xs text-slate-500 font-normal">10 Input Sampel</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {bobot20Kaplet.map((val, idx) => (
                        <div key={idx} id={`field-bobot20-container-${idx + 1}`} className="space-y-1">
                          <label htmlFor={`input-bobot20-${idx + 1}`} className="block text-xs font-medium text-slate-600">
                            Sampel {sampleLabels[idx]}
                          </label>
                          <div className="relative">
                            <input
                              id={`input-bobot20-${idx + 1}`}
                              type="number"
                              step="0.000001"
                              min="0"
                              value={val}
                              onChange={(e) => handleBobot20Change(idx, e.target.value)}
                              placeholder="0.000000"
                              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all pr-8"
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                              g
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Hasil Bobot (gram) Sampel */}
                <div id="kadar-ppm-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-emerald-400 text-xs font-medium uppercase tracking-wider border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-1.5">
                      <Equal className="w-3.5 h-3.5" />
                      Hasil Nilai Bobot Sampel
                    </span>
                    <span>= (Nilai (g) / Jml Kaplet Ditimbang) / 1000</span>
                  </div>

                  {!isKapletCountValid && (
                    <p className="text-xs text-amber-300 font-medium">
                      ⚠️ Masukkan Jumlah Kaplet Ditimbang (Kolom 4) untuk menghitung hasil.
                    </p>
                  )}

                  {isKapletCountValid && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {hasilBobot20List.map((res, idx) => (
                          <div
                            key={idx}
                            id={`result-bobot20-item-${idx + 1}`}
                            className="flex items-center justify-between bg-slate-800/80 px-3 py-2 rounded-lg border border-slate-700/50"
                          >
                            <span className="text-slate-400">
                              Sampel {sampleLabels[idx]} ({bobot20Kaplet[idx] || '0'} g):
                            </span>
                            <span className="font-mono font-semibold text-emerald-300">
                              {res !== null ? formatNumber(res) : '-'}
                            </span>
                          </div>
                        ))}
                      </div>

                      <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                        <strong>Rumus:</strong> Perhitungan dilakukan dengan membagi Nilai (g) Sampel dengan Jumlah Kaplet Ditimbang ({jumlahKapletDitimbang || '0'}), lalu dibagi 1000.
                      </p>
                    </div>
                  )}
                </div>

              </div>

              {/* CARD 4: TARGET PPM */}
              <div id="target-ppm-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Target className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-slate-900">4. Target PPM</h2>
                </div>

                {/* Input Fields Target PPM */}
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Kolom 1: Input Nilai PPM */}
                    <div id="field-target-ppm-container" className="space-y-1.5">
                      <label htmlFor="input-target-ppm" className="block text-sm font-medium text-slate-700">
                        1. Nilai PPM Target
                      </label>
                      <div className="relative">
                        <input
                          id="input-target-ppm"
                          type="number"
                          step="any"
                          min="0"
                          value={targetPpm}
                          onChange={(e) => setTargetPpm(e.target.value)}
                          placeholder="Contoh: 100"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                    {/* Kolom 2: Input Volume Labu */}
                    <div id="field-target-labu-container" className="space-y-1.5">
                      <label htmlFor="select-target-labu" className="block text-sm font-medium text-slate-700">
                        2. Volume Labu (ml)
                      </label>
                      <div className="relative">
                        <select
                          id="select-target-labu"
                          value={targetLabuMl}
                          onChange={(e) => setTargetLabuMl(e.target.value)}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                        >
                          {presetLabuTargetOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt} ml
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Kolom 3: Input Nilai Zat Aktif per 1 Kaplet */}
                    <div id="field-target-zat-aktif-container" className="space-y-1.5">
                      <label htmlFor="input-target-zat-aktif" className="block text-sm font-medium text-slate-700">
                        3. Zat Aktif / 1 Kaplet
                      </label>
                      <div className="relative">
                        <input
                          id="input-target-zat-aktif"
                          type="number"
                          step="any"
                          min="0"
                          value={targetZatAktifPerKaplet}
                          onChange={(e) => setTargetZatAktifPerKaplet(e.target.value)}
                          placeholder="Contoh: 500"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          mg
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pilihan cepat volume labu */}
                  <div id="preset-target-labu-buttons" className="space-y-1.5 pt-1">
                    <span className="text-xs font-medium text-slate-500">Pilihan Cepat Volume Labu (ml):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {presetLabuTargetOptions.map((opt) => (
                        <button
                          key={opt}
                          id={`btn-target-labu-${opt}`}
                          type="button"
                          onClick={() => setTargetLabuMl(opt.toString())}
                          className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                            targetLabuMl === opt.toString()
                              ? 'bg-indigo-600 text-white shadow-xs scale-105'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {opt} ml
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Output 1: Hasil Mg Zat Aktif */}
                <div id="target-mg-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-indigo-400 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Equal className="w-3.5 h-3.5" />
                      Hasil Mg Zat Aktif (PPM Target)
                    </span>
                  </div>

                  <div id="target-mg-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isMgTargetValid && hasilMgZatAktifTarget !== null ? (
                      <>
                        <span>{formatNumber(hasilMgZatAktifTarget)}</span>
                        <span className="text-base font-normal text-indigo-300">mg</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isMgTargetValid && (
                    <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                      Rumus: ({targetPpm} ppm × {targetLabuMl} ml) / 1000 = <strong className="text-indigo-300">{formatNumber(hasilMgZatAktifTarget!)} mg</strong>
                    </p>
                  )}
                  {!isMgTargetValid && (
                    <p className="text-xs text-slate-500">
                      Masukkan Nilai PPM Target dan Volume Labu untuk melihat hasil Mg Zat Aktif.
                    </p>
                  )}
                </div>

                {/* Output 2: Hasil Bobot Penimbangan Sampel (A1 - Custom 2) */}
                <div id="target-penimbangan-result-card" className="bg-indigo-950 text-white rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-indigo-300 text-xs font-medium uppercase tracking-wider border-b border-indigo-900 pb-2">
                    <span className="flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5" />
                      Hasil Bobot Penimbangan Sampel (A1 - Custom 2)
                    </span>
                  </div>

                  {!isTargetPpmValid && (
                    <p className="text-xs text-amber-300 font-medium">
                      ⚠️ Isikan Nilai PPM Target, Volume Labu, dan Zat Aktif / 1 Kaplet untuk menghitung bobot penimbangan.
                    </p>
                  )}

                  {isTargetPpmValid && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {bobotPenimbanganTargetList.map((res, idx) => (
                          <div
                            key={idx}
                            id={`result-target-penimbangan-${idx + 1}`}
                            className="flex items-center justify-between bg-indigo-900/60 px-3 py-2 rounded-lg border border-indigo-800/50"
                          >
                            <span className="text-indigo-200">
                              Sampel {sampleLabels[idx]}:
                            </span>
                            <span className="font-mono font-semibold text-emerald-300">
                              {res !== null ? formatNumber(res) : '-'}
                            </span>
                          </div>
                        ))}
                      </div>

                      <p className="text-[11px] text-indigo-300/80 pt-2 border-t border-indigo-900">
                        <strong>Rumus Penimbangan:</strong> (Hasil Mg Zat Aktif [{formatNumber(hasilMgZatAktifTarget!)} mg] / Zat Aktif per Kaplet [{targetZatAktifPerKaplet} mg]) × Hasil Bobot Sampel (A1..Custom 2).
                      </p>
                    </div>
                  )}
                </div>

              </div>

              {/* CARD 5: PENGENCERAN PPM */}
              <div id="pengenceran-ppm-produk-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pipette className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-semibold text-slate-900">5. Pengenceran PPM</h2>
                </div>

                {/* 2 Kolom Input */}
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Kolom 1: Target Pengenceran PPM */}
                    <div id="field-target-pengenceran-ppm-container" className="space-y-1.5">
                      <label htmlFor="input-target-pengenceran-ppm" className="block text-sm font-medium text-slate-700">
                        1. Target Pengenceran PPM
                      </label>
                      <div className="relative">
                        <input
                          id="input-target-pengenceran-ppm"
                          type="number"
                          step="any"
                          min="0"
                          value={targetPengenceranPpm}
                          onChange={(e) => setTargetPengenceranPpm(e.target.value)}
                          placeholder="Contoh: 10"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                    {/* Kolom 2: Pilih Ukuran Labu */}
                    <div id="field-ukuran-labu-pengenceran-container" className="space-y-1.5">
                      <label htmlFor="select-ukuran-labu-pengenceran" className="block text-sm font-medium text-slate-700">
                        2. Pilih Ukuran Labu
                      </label>
                      <div className="relative">
                        <select
                          id="select-ukuran-labu-pengenceran"
                          value={ukuranLabuPengenceran}
                          onChange={(e) => setUkuranLabuPengenceran(e.target.value)}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                        >
                          {presetLabuPengenceranProdukOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt} ml
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Pilihan cepat ukuran labu */}
                  <div id="preset-labu-pengenceran-produk-buttons" className="space-y-1.5 pt-1">
                    <span className="text-xs font-medium text-slate-500">Pilihan Cepat Ukuran Labu (ml):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {presetLabuPengenceranProdukOptions.map((opt) => (
                        <button
                          key={opt}
                          id={`btn-labu-pengenceran-produk-${opt}`}
                          type="button"
                          onClick={() => setUkuranLabuPengenceran(opt.toString())}
                          className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                            ukuranLabuPengenceran === opt.toString()
                              ? 'bg-teal-600 text-white shadow-xs scale-105'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {opt} ml
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Output Hasil Pengenceran PPM (mL) */}
                <div id="pengenceran-ppm-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-teal-400 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Pipette className="w-3.5 h-3.5" />
                      Hasil Pengenceran PPM
                    </span>
                    <span>mL</span>
                  </div>

                  <div id="pengenceran-ppm-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPengenceranPpmValid && hasilPengenceranPpmmL !== null ? (
                      <>
                        <span>{formatNumber(hasilPengenceranPpmmL)}</span>
                        <span className="text-base font-normal text-teal-300">mL</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPengenceranPpmValid && (
                    <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                      <strong>Rumus:</strong> ({targetPengenceranPpm} ppm / {targetPpm} ppm) × {ukuranLabuPengenceran} ml = <strong className="text-teal-300">{formatNumber(hasilPengenceranPpmmL!)} mL</strong>
                    </p>
                  )}
                  {!isPengenceranPpmValid && (
                    <p className="text-xs text-slate-500">
                      {(!targetPpm || parseFloat(targetPpm) <= 0)
                        ? '⚠️ Masukkan Nilai PPM Target pada Fitur 3 (Target PPM) terlebih dahulu, lalu isikan Target Pengenceran PPM.'
                        : 'Masukkan Target Pengenceran PPM dan Pilih Ukuran Labu untuk melihat hasil.'}
                    </p>
                  )}
                </div>

              </div>
            </div>
          ) : (
            /* View Kalkulator Kimia */
            <>
              {/* Header Utama Kalkulator */}
              <div id="header-section" className="text-center space-y-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white mb-1 shadow-sm">
                  <Calculator className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Kalkulator Kimia</h1>
                <p className="text-sm text-slate-500">Perhitungan Konsentrasi PPM & Pengenceran</p>
              </div>

              {/* SECTION 1: Kalkulator PPM Awal */}
              <div id="ppm-calculator-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Scale className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-slate-900">1. Perhitungan PPM Awal</h2>
                </div>

                <div id="ppm-input-fields" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Kolom 1: mg zat aktif */}
                  <div id="field-mg-container" className="space-y-1.5">
                    <label htmlFor="input-mg" className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-slate-400" />
                      <span>mg Zat Aktif</span>
                    </label>
                    <div className="relative">
                      <input
                        id="input-mg"
                        type="number"
                        step="any"
                        min="0"
                        value={mgZatAktif}
                        onChange={(e) => setMgZatAktif(e.target.value)}
                        placeholder="Contoh: 10"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all pr-12"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        mg
                      </span>
                    </div>
                  </div>

                  {/* Kolom 2: labu (ml) */}
                  <div id="field-labu-container" className="space-y-1.5">
                    <label htmlFor="select-labu" className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-slate-400" />
                      <span>Labu (ml)</span>
                    </label>
                    <div className="relative">
                      <select
                        id="select-labu"
                        value={standardLabuOptions.includes(Number(labuMl)) ? labuMl : 'custom'}
                        onChange={(e) => {
                          if (e.target.value !== 'custom') {
                            setLabuMl(e.target.value);
                          } else if (standardLabuOptions.includes(Number(labuMl))) {
                            setLabuMl('');
                          }
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                      >
                        <option value="">-- Pilih Ukuran Labu --</option>
                        {standardLabuOptions.map((vol) => (
                          <option key={vol} value={vol.toString()}>
                            Labu Ukur {vol} ml
                          </option>
                        ))}
                        <option value="custom">✍️ Custom (Input Manual)</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    {(!standardLabuOptions.includes(Number(labuMl)) || labuMl === '') && (
                      <div className="relative pt-1">
                        <input
                          type="number"
                          step="any"
                          min="1"
                          value={labuMl}
                          onChange={(e) => setLabuMl(e.target.value)}
                          placeholder="Isi volume labu custom (ml)"
                          className="w-full px-3 py-2 bg-white border border-blue-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                          ml
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hasil PPM */}
                <div id="ppm-result-card" className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Equal className="w-3.5 h-3.5" />
                      Hasil Konsentrasi PPM
                    </span>
                  </div>

                  <div id="ppm-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPpmValid && ppmResult !== null ? (
                      <>
                        <span>{formatNumber(ppmResult)}</span>
                        <span className="text-base font-normal text-slate-400">ppm</span>
                      </>
                    ) : (
                      <span className="text-slate-500 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPpmValid && (
                    <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                      Rumus: ({mgZatAktif} mg / {labuMl} ml) × 1000 = {formatNumber(ppmResult!)} ppm
                    </p>
                  )}
                </div>
              </div>

              {/* SECTION 2: Fitur Pengenceran PPM */}
              <div id="pengenceran-card" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Pipette className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-slate-900">2. Perhitungan Pengenceran PPM</h2>
                </div>

                <div id="pengenceran-input-fields" className="space-y-4">
                  {/* Grid 3 Kolom */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    {/* Kolom 1: Nilai PPM Awal */}
                    <div id="field-ppm-awal-container" className="space-y-1.5">
                      <label htmlFor="input-ppm-awal" className="block text-sm font-medium text-slate-700">
                        Nilai PPM Awal
                      </label>
                      <div className="relative">
                        <input
                          id="input-ppm-awal"
                          type="number"
                          step="any"
                          min="0"
                          value={ppmAwal}
                          onChange={(e) => setPpmAwal(e.target.value)}
                          placeholder="Contoh: 100"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                    {/* Kolom 2: ml Labu (Dropdown scroll down) */}
                    <div id="field-labu-pengenceran-container" className="space-y-1.5">
                      <label htmlFor="select-labu-pengenceran" className="block text-sm font-medium text-slate-700">
                        Ukuran Labu (ml)
                      </label>
                      <div className="relative">
                        <select
                          id="select-labu-pengenceran"
                          value={standardLabuOptions.includes(Number(labuPengenceranMl)) ? labuPengenceranMl : 'custom'}
                          onChange={(e) => {
                            if (e.target.value !== 'custom') {
                              setLabuPengenceranMl(e.target.value);
                            } else if (standardLabuOptions.includes(Number(labuPengenceranMl))) {
                              setLabuPengenceranMl('');
                            }
                          }}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all appearance-none pr-10 cursor-pointer font-medium"
                        >
                          <option value="">-- Pilih Ukuran Labu --</option>
                          {standardLabuOptions.map((vol) => (
                            <option key={vol} value={vol.toString()}>
                              Labu Ukur {vol} ml
                            </option>
                          ))}
                          <option value="custom">✍️ Custom (Input Manual)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      {(!standardLabuOptions.includes(Number(labuPengenceranMl)) || labuPengenceranMl === '') && (
                        <div className="relative pt-1">
                          <input
                            type="number"
                            step="any"
                            min="1"
                            value={labuPengenceranMl}
                            onChange={(e) => setLabuPengenceranMl(e.target.value)}
                            placeholder="Isi volume labu custom (ml)"
                            className="w-full px-3 py-2 bg-white border border-indigo-300 rounded-lg text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-10"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                            ml
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Kolom 3: Nilai PPM Pengenceran */}
                    <div id="field-ppm-pengenceran-container" className="space-y-1.5">
                      <label htmlFor="input-ppm-pengenceran" className="block text-sm font-medium text-slate-700">
                        PPM Pengenceran
                      </label>
                      <div className="relative">
                        <input
                          id="input-ppm-pengenceran"
                          type="number"
                          step="any"
                          min="0"
                          value={ppmPengenceran}
                          onChange={(e) => setPpmPengenceran(e.target.value)}
                          placeholder="Contoh: 10"
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          ppm
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Hasil Pipet PPM (ml) */}
                <div id="pipet-result-card" className="bg-indigo-950 text-white rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-indigo-300 text-xs font-medium uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Pipette className="w-3.5 h-3.5" />
                      Hasil Volume Pipet
                    </span>
                    <span>ml</span>
                  </div>

                  <div id="pipet-result-value" className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-baseline gap-2">
                    {isPengenceranValid && volumePipetResult !== null ? (
                      <>
                        <span>{formatNumber(volumePipetResult)}</span>
                        <span className="text-base font-normal text-indigo-300">ml (pipet dari PPM awal)</span>
                      </>
                    ) : (
                      <span className="text-indigo-400/60 text-xl font-normal">-</span>
                    )}
                  </div>

                  {isPengenceranValid && (
                    <div className="text-xs text-indigo-200/80 pt-2 border-t border-indigo-900 space-y-1">
                      <p>
                        <strong className="text-white">Rumus Pipet:</strong> V1 = (V2 × C2) / C1 = ({labuPengenceranMl} ml × {ppmPengenceran} ppm) / {ppmAwal} ppm = <strong className="text-indigo-200">{formatNumber(volumePipetResult!)} ml</strong>
                      </p>
                      {c2 > c1 && (
                        <p className="text-amber-300 font-medium">
                          ⚠️ Perhatian: Nilai PPM pengenceran ({c2} ppm) lebih besar dari PPM awal ({c1} ppm).
                        </p>
                      )}
                    </div>
                  )}
                  {!isPengenceranValid && (
                    <p className="text-xs text-indigo-300/70">
                      Masukkan nilai PPM Awal, Volume Labu, dan PPM Pengenceran untuk melihat hasil volume pipet.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

        </div>
      </main>

      {/* MODAL EXPORT DOKUMEN MS WORD */}
      {isExportModalOpen && (
        <div id="export-modal-backdrop" className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div id="export-modal-container" className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shadow-xs">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Export Laporan MS Word</h3>
                  <p className="text-xs text-slate-500">Format 1 Lembar A4 (.docx)</p>
                </div>
              </div>
              <button
                id="btn-close-export-modal"
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Pilih Menu yang Ingin Di-export:</span>
                <div className="flex items-center gap-2">
                  <button
                    id="btn-export-select-all"
                    type="button"
                    onClick={() => handleSelectAllExport(true)}
                    className="text-emerald-600 hover:underline cursor-pointer font-medium"
                  >
                    Pilih Semua
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    id="btn-export-clear-all"
                    type="button"
                    onClick={() => handleSelectAllExport(false)}
                    className="text-slate-500 hover:underline cursor-pointer font-medium"
                  >
                    Hapus Semua
                  </button>
                </div>
              </div>

              {/* Opsi Centang Menu */}
              <div className="space-y-2 border border-slate-200 rounded-xl p-3 bg-slate-50/70">
                {/* 1. Kalkulator Kimia */}
                <label className="flex items-start gap-3 p-2.5 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-400 transition-all shadow-2xs">
                  <input
                    type="checkbox"
                    checked={exportSections.kalkulator}
                    onChange={() => toggleExportSection('kalkulator')}
                    className="w-4 h-4 mt-0.5 text-emerald-600 rounded-md focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                  />
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-slate-800 block text-sm">Kalkulator Kimia</span>
                    <span className="text-slate-500">Pembakuan PPM & Pengenceran PPM</span>
                  </div>
                </label>

                {/* 2. Produk */}
                <label className="flex items-start gap-3 p-2.5 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-400 transition-all shadow-2xs">
                  <input
                    type="checkbox"
                    checked={exportSections.produk}
                    onChange={() => toggleExportSection('produk')}
                    className="w-4 h-4 mt-0.5 text-emerald-600 rounded-md focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                  />
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-slate-800 block text-sm">Produk & Pembakuan</span>
                    <span className="text-slate-500">Kadar PPM, Penimbangan Kaplet, Target & Pengenceran</span>
                  </div>
                </label>

                {/* 3. Fase Gerak / Media */}
                <label className="flex items-start gap-3 p-2.5 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-400 transition-all shadow-2xs">
                  <input
                    type="checkbox"
                    checked={exportSections.fase_gerak}
                    onChange={() => toggleExportSection('fase_gerak')}
                    className="w-4 h-4 mt-0.5 text-emerald-600 rounded-md focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                  />
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-slate-800 block text-sm">Fase Gerak / Media & Liquid</span>
                    <span className="text-slate-500">Rasio Reagen & Perhitungan Normalitas Pekat (N1/V1)</span>
                  </div>
                </label>

                {/* 4. Dissolusi */}
                <label className="flex items-start gap-3 p-2.5 bg-white rounded-lg border border-slate-200 cursor-pointer hover:border-teal-400 transition-all shadow-2xs">
                  <input
                    type="checkbox"
                    checked={exportSections.dissolusi}
                    onChange={() => toggleExportSection('dissolusi')}
                    className="w-4 h-4 mt-0.5 text-teal-600 rounded-md focus:ring-teal-500 cursor-pointer accent-teal-600"
                  />
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-teal-900 block text-sm">Dissolusi</span>
                    <span className="text-slate-500">Pembakuan, Pengenceran PPM, & Uji Dissolusi</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteExport}
                disabled={isExporting}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Membuat Dokumen...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Export ke MS Word (.docx)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
