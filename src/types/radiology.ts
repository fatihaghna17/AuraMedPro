export interface RadiologyChecklistItem {
  id: string;
  label: string;
  weight: number;
}

export interface RadiologyChecklistCategory {
  category: string;
  items: RadiologyChecklistItem[];
}

export interface RadiologyQuestion {
  id: string;
  nomor: number;
  region: 'thorax' | 'abdomen';
  metadata?: {
    blok?: string;
    kasus?: string;
    tingkat_kesulitan?: string;
    xp?: number;
  };
  identitas_pasien?: {
    nama: string;
    tanggal_lahir: string;
    jenis_kelamin: string;
    no_rm: string;
  };
  vignette: string;
  image_url: string;
  image_urls?: string[];
  pertanyaan: string;
  kunci_interpretasi: {
    data_demografi?: string;
    kualitas_foto?: string;
    syarat_layak_baca?: string;
    interpretasi?: string;
    sistematika_organ?: string;
    abnormalitas?: string;
    kesimpulan?: string;
  };
}

export interface RadiologyPacket {
  id: string;
  group_id: string;
  title: string;
  description: string;
  admin_id: string; // 1 admin penanggung jawab koreksi
  admin_name: string;
  created_at: string;
  updated_at?: string;
  r2_key?: string | null;
  synced?: boolean;
  questions: RadiologyQuestion[];
}

export interface RadiologyQuestionChecklist {
  thorax: Record<string, boolean>;
  abdomen: Record<string, boolean>;
}

export interface RadiologySubmission {
  id: string;
  packet_id: string;
  group_id: string;
  user_id: string;
  username: string;
  answers: Record<string, string>; // questionId -> essay text
  checklist: {
    thorax: Record<string, boolean>;
    abdomen: Record<string, boolean>;
    by_question?: Record<string, RadiologyQuestionChecklist>;
  };
  score: number;
  feedback: string;
  status: 'pending' | 'graded';
  graded_by?: string;
  graded_at?: string;
  created_at: string;
  synced?: boolean;
}

export const THORAX_CHECKLIST_ITEMS: RadiologyChecklistCategory[] = [
  {
    category: 'Data demografi pasien',
    items: [
      { id: 'thx_demo_nama', label: 'Nama', weight: 2.5 },
      { id: 'thx_demo_ttl', label: 'Tanggal lahir', weight: 2.5 },
      { id: 'thx_demo_jk', label: 'Jenis Kelamin', weight: 2.5 },
      { id: 'thx_demo_norm', label: 'No RM', weight: 2.5 },
    ]
  },
  {
    category: 'Penilaian gambar/Detail foto',
    items: [
      { id: 'thx_det_tgl', label: 'Tanggal', weight: 2 },
      { id: 'thx_det_posisi', label: 'Posisi', weight: 3 },
      { id: 'thx_det_proyeksi', label: 'Proyeksi (PA/AP)', weight: 3 },
      { id: 'thx_det_area', label: 'Keadekuatan: Area (terpotong/tidak)', weight: 3 },
      { id: 'thx_det_inspirasi', label: 'Keadekuatan: Inspirasi (kosta posterior 9-10)', weight: 3 },
      { id: 'thx_det_simetris', label: 'Keadekuatan: Simetrisitas (jarak clavicula)', weight: 3 },
      { id: 'thx_det_eksposure', label: 'Keadekuatan: Eksposure (vertebra Th IV-V)', weight: 3 },
    ]
  },
  {
    category: 'Interpretasi foto',
    items: [
      { id: 'thx_inter_cor', label: 'Jantung dan mediastinum (pengukuran CTR)', weight: 10 },
      { id: 'thx_inter_pulmo', label: 'Paru (corakan bronkovaskular, infiltrat/avaskular)', weight: 12 },
      { id: 'thx_inter_sinus', label: 'Sinus kostofrenikus & kardiofrenikus', weight: 6 },
      { id: 'thx_inter_diafragma', label: 'Hemidiafragma (kontur & kubah)', weight: 6 },
      { id: 'thx_inter_trakhea', label: 'Trakhea (posisi lurus / deviasi)', weight: 6 },
      { id: 'thx_inter_tulang', label: 'Tulang & dinding dada (kosta, klavikula, fraktur)', weight: 6 },
      { id: 'thx_inter_devices', label: 'Identifikasi medical devices (ETT, CVC, chest tube)', weight: 4 },
    ]
  },
  {
    category: 'Abnormalitas & Kesimpulan',
    items: [
      { id: 'thx_abnormalitas', label: 'Abnormalitas yang didapat (sintesis temuan utama)', weight: 13 },
      { id: 'thx_kesimpulan', label: 'Kesimpulan / Kesan radiologis & Diagnosis banding', weight: 13 },
    ]
  }
];

export const ABDOMEN_CHECKLIST_ITEMS: RadiologyChecklistCategory[] = [
  {
    category: 'Data demografi pasien',
    items: [
      { id: 'abd_demo_nama', label: 'Nama', weight: 2.5 },
      { id: 'abd_demo_ttl', label: 'Tanggal lahir', weight: 2.5 },
      { id: 'abd_demo_jk', label: 'Jenis Kelamin', weight: 2.5 },
      { id: 'abd_demo_norm', label: 'No RM', weight: 2.5 },
    ]
  },
  {
    category: 'Detail foto',
    items: [
      { id: 'abd_det_tgl', label: 'Tanggal', weight: 4 },
      { id: 'abd_det_posisi', label: 'Posisi', weight: 4 },
    ]
  },
  {
    category: 'Keadequatan gambar',
    items: [
      { id: 'abd_adeq_area', label: 'Area (terpotong/tidak)', weight: 4 },
      { id: 'abd_adeq_rotasi', label: 'Rotasi/simetrisitas', weight: 4 },
      { id: 'abd_adeq_eksposure', label: 'Eksposure', weight: 4 },
    ]
  },
  {
    category: 'Penilaian gambar',
    items: [
      { id: 'abd_nilai_fatline', label: 'Peritoneal fat line', weight: 5 },
      { id: 'abd_nilai_gas', label: 'Distribusi udara usus/fekal material', weight: 5 },
      { id: 'abd_nilai_psoas', label: 'Psoas line', weight: 5 },
      { id: 'abd_nilai_hepar', label: 'Hepar', weight: 5 },
      { id: 'abd_nilai_lien', label: 'Lien', weight: 5 },
      { id: 'abd_nilai_ren', label: 'Ren', weight: 5 },
      { id: 'abd_nilai_tulang', label: 'Tulang', weight: 5 },
    ]
  },
  {
    category: 'Abnormalitas yang didapat, adakah lesi',
    items: [
      { id: 'abd_abn_bsk', label: 'Batu saluran kemih', weight: 7 },
      { id: 'abd_abn_ileus', label: 'Ileus', weight: 7 },
      { id: 'abd_abn_kalsifikasi', label: 'Kalsifikasi lain', weight: 7 },
      { id: 'abd_abn_ascites', label: 'Ascites', weight: 7 },
      { id: 'abd_abn_tulang', label: 'Kelainan tulang yang dapat terlihat', weight: 7 },
    ]
  }
];
