// Skrip penuh. `say` = teks yang dibaca oleh suara, `cap` = teks sari kata.
// Penutur: N = pencerita, E = Evolusi (juruaudit), K = Kiri, S = SRY (kontraktor)
export const LINES = [
  // ---- S1: dua pekerja misteri
  { id: 'n1', scene: 's1', who: 'N', cap: 'Eh, kenapa lelaki ada puting?', gap: 0.45 },
  { id: 'n2', scene: 's1', who: 'N', cap: 'Kenalkan. Ini Kiri. Dan ini, Kanan.', gap: 0.35 },
  { id: 'n3', scene: 's1', who: 'N', cap: 'Dua pekerja paling setia dalam badan Amir. Tak pernah ponteng, tak pernah cuti.', gap: 0.35 },
  { id: 'n4', scene: 's1', who: 'N', cap: 'Tapi tak ada siapa tahu, apa sebenarnya kerja dia orang.', gap: 0.7 },

  // ---- S2: juruaudit datang
  { id: 'n5', scene: 's2', who: 'N', cap: 'Sampailah satu hari, datang juruaudit bernama Evolusi.', gap: 0.35 },
  { id: 'n6', scene: 's2', who: 'N', cap: 'Apa yang membazir, lama-lama dia buang. Ikan dalam gua gelap pun, matanya dia buang.', gap: 0.5 },
  { id: 'e1', scene: 's2', who: 'E', cap: 'Perempuan ada puting untuk susukan bayi. Kamu berdua pula, buat apa dekat badan lelaki?', gap: 0.7 },

  // ---- S3: pelan yang sama
  { id: 'n7', scene: 's3', who: 'N', cap: 'Kiri pun buka cerita lama. Masa tu, Amir baru sebesar sebiji kacang, dalam rahim.', gap: 0.4 },
  { id: 'n8', scene: 's3', who: 'N', cap: 'Lelaki atau perempuan, semua embrio mula dengan pelan yang sama.', gap: 0.4 },
  { id: 'n9', scene: 's3', who: 'N', cap: 'Sekitar minggu keempat hingga keenam, muncul dua jalur, dari ketiak ke pangkal paha. Namanya, garis susu.', gap: 0.35 },
  { id: 'n10', scene: 's3', who: 'N', cap: 'Di situlah tapak Kiri dan Kanan disediakan.', gap: 0.6 },

  // ---- S4: kontraktor lambat
  { id: 'n11', scene: 's4', who: 'N', cap: 'Lepas tu, barulah sampai kontraktor bernama SRY. Satu gen dalam kromosom Y.', say: 'Lepas tu, barulah sampai kontraktor bernama es ar wai. Satu gen dalam kromosom wai.', gap: 0.3 },
  { id: 's1', scene: 's4', who: 'S', cap: 'Okey, yang ni projek lelaki!', gap: 0.35 },
  { id: 'n12', scene: 's4', who: 'N', cap: 'Testis terbentuk, dan sekitar minggu kelapan, barulah hormon testosteron keluar.', gap: 0.35 },
  { id: 'n13', scene: 's4', who: 'N', cap: 'Tapi dah terlambat. Tapak Kiri dan Kanan dah siap.', gap: 0.5 },
  { id: 'n14', scene: 's4', who: 'N', cap: 'Orang kata semua bayi asalnya perempuan. Itu mitos. Asalnya, badan kita nampak sama.', gap: 0.7 },

  // ---- S5: kenapa tak dibuang
  { id: 'e2', scene: 's5', who: 'E', cap: 'Habis tu, kenapa saya tak pernah buang kamu?', gap: 0.3 },
  { id: 'k1', scene: 's5', who: 'K', cap: 'Sebab pelan ni dikongsi, puan! Perempuan perlukan puting. Dan kami duduk sini pun, tak bebankan sesiapa.', gap: 0.45 },
  { id: 'n15', scene: 's5', who: 'N', cap: 'Lain pula tikus jantan. Hormon dia sendiri padamkan puting dia, sebelum lahir.', gap: 0.65 },

  // ---- S6: fungsi
  { id: 'e3', scene: 's6', who: 'E', cap: 'Jadi, kamu berdua ada buat kerja ke tidak?', gap: 0.25 },
  { id: 'k2', scene: 's6', who: 'K', cap: 'Ada, puan!', gap: 0.5 },
  { id: 'n16', scene: 's6', who: 'N', cap: 'Kerja pertama, sensor. Penuh saraf. Sejuk, geseran, sentuhan, semua terasa. Dalam satu kajian, lebih separuh lelaki kata ia zon erogen.', gap: 0.55 },
  { id: 'n17', scene: 's6', who: 'N', cap: 'Kerja kedua, penanda untuk doktor. Paras puting sama dengan saraf T4. Doktor guna untuk semak bius, dan kecederaan saraf tunjang.', say: 'Kerja kedua, penanda untuk doktor. Paras puting sama dengan saraf ti empat. Doktor guna untuk semak bius, dan kecederaan saraf tunjang.', gap: 0.55 },
  { id: 'n18', scene: 's6', who: 'N', cap: 'Kerja ketiga, puting kosong. Versi asli! Di Afrika Tengah, ada bapa kaum Aka bagi bayi hisap putingnya, supaya tenang bila ibu tiada.', gap: 0.7 },

  // ---- S7: kejutan dari Pahang
  { id: 'n19', scene: 's7', who: 'N', cap: 'Susu? Lelaki sihat memang tak keluarkan susu. Tapi, dengar ni.', gap: 0.5 },
  { id: 'n20', scene: 's7', who: 'N', cap: 'Tahun 1992, di hutan Krau, Pahang, saintis periksa sepuluh kelawar jantan dewasa.', gap: 0.4 },
  { id: 'n21', scene: 's7', who: 'N', cap: 'Sepuluh-sepuluh, ada susu! Ya, jantan. Di Malaysia!', gap: 0.9 },

  // ---- S8: penggera
  { id: 'n22', scene: 's8', who: 'N', cap: 'Tapi yang ni, serius. Kira-kira satu dalam seratus kes kanser payudara, berlaku pada lelaki.', gap: 0.4 },
  { id: 'n23', scene: 's8', who: 'N', cap: 'Kalau ada ketulan, puting tertarik ke dalam, atau keluar cecair, jangan malu. Jumpa doktor.', gap: 0.75 },

  // ---- S9: keputusan
  { id: 'n24', scene: 's9', who: 'N', cap: 'Evolusi pun tutup fail.', gap: 0.35 },
  { id: 'e4', scene: 's9', who: 'E', cap: 'Baiklah. Kamu berdua, kekal bertugas.', gap: 0.95 },
  { id: 'n25', scene: 's9', who: 'N', cap: 'Jadi, lain kali depan cermin, ingat. Itu bukan kesilapan.', gap: 0.45 },
  { id: 'n26', scene: 's9', who: 'N', cap: 'Itu tanda, kita semua, lelaki dan perempuan, bermula dengan pelan yang sama.', gap: 0 },
];

// Sumber dipaparkan di skrin sewaktu fakta berkenaan disebut.
export const CITES = {
  n6: 'Moran dkk., Science Advances 2015',
  n9: 'StatPearls: Mammary Gland',
  n12: 'StatPearls: Sexual Development',
  n14: 'Endotext: Sexual Differentiation',
  n15: 'Watson & Khaled, Development 2008',
  n16: 'Levin & Meston, J Sex Med 2006',
  n17: 'StatPearls: Dermatomes',
  n18: 'B. Hewlett, dilapor The Guardian 2005',
  n20: 'Francis dkk., Nature 1994',
  n21: 'Francis dkk., Nature 1994',
  n22: 'CDC: Breast Cancer in Men',
  n23: 'CDC: Breast Cancer in Men',
};

export const LEAD = 0.35;   // senyap sebelum ayat pertama
export const TAIL = 4.6;    // kad sumber di hujung
