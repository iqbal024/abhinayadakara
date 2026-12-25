/** Nilai bawaan form sertifikat. Ubah di sini sesuai kebutuhan yayasan. */
export const certificateDefaults = {
  organizer: "Abhinaya Dakara Indonesia",
  role: "Peserta",
  signerName: "Dr. Yudha Prapantja, M.Pd.",
  signerTitle: "Ketua Umum Yayasan Abhinaya Dakara Indonesia",
  /** Bagian tengah nomor: 0001/ADI-SERT/XII/2026 */
  numberCode: "ADI-SERT",
};

export const certificateRoles = ["Peserta", "Narasumber", "Moderator", "Panitia", "Fasilitator"];
export const certificatePredicates = ["Sangat Memuaskan", "Memuaskan", "Sangat Baik", "Baik", "Cukup", "Lulus"];

/** Batas jumlah penerima per sekali buat massal. */
export const MAX_BULK_RECIPIENTS = 500;
