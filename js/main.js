(function () {
  'use strict';

  /* ==========================================================================
     1. NAVBAR SCROLL HIDE/SHOW & MOBILE HAMBURGER MENU (SEMUA HALAMAN)
     ========================================================================== */
  const header = document.querySelector('.header');
  const toggleBtn = document.querySelector('.header__toggle');
  const headerMenu = document.getElementById('headerMenu');

  function closeMobileMenu() {
    if (!toggleBtn || !headerMenu) return;
    headerMenu.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Buka menu navigasi');
  }

  if (toggleBtn && headerMenu) {
    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = headerMenu.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      if (isOpen && header) header.classList.remove('hide');
    });

    headerMenu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        closeMobileMenu();
      }
    });

    document.addEventListener('click', function (e) {
      if (headerMenu.classList.contains('open') && !header.contains(e.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMobileMenu();
        closeModal();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) {
        closeMobileMenu();
      }
    });
  }

  let lastScrollTop = 0;
  window.addEventListener('scroll', function () {
    if (!header) return;
    if (headerMenu && headerMenu.classList.contains('open')) {
      header.classList.remove('hide');
      return;
    }
    const currentScroll = window.scrollY;
    if (currentScroll <= 10) {
      header.classList.remove('hide');
    } else if (currentScroll > lastScrollTop && currentScroll > 90) {
      header.classList.add('hide');
    } else if (currentScroll < lastScrollTop) {
      header.classList.remove('hide');
    }
    lastScrollTop = Math.max(0, currentScroll);
  }, { passive: true });

  /* ==========================================================================
     2. MODAL & TOAST HELPER (BERSAMA)
     ========================================================================== */
  let modalEl = null;
  let toastEl = null;
  let toastTimer = null;

  function ensureUIHelpers() {
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.className = 'portal-modal';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.innerHTML =
        '<div class="portal-modal__dialog">' +
          '<div class="portal-modal__head">' +
            '<div>' +
              '<span class="portal-modal__badge" id="portalModalBadge"></span>' +
              '<h3 class="portal-modal__title" id="portalModalTitle"></h3>' +
            '</div>' +
            '<button type="button" class="portal-modal__close" aria-label="Tutup">&times;</button>' +
          '</div>' +
          '<div class="portal-modal__body" id="portalModalBody"></div>' +
          '<div class="portal-modal__actions" id="portalModalActions"></div>' +
        '</div>';
      document.body.appendChild(modalEl);

      modalEl.querySelector('.portal-modal__close').addEventListener('click', closeModal);
      modalEl.addEventListener('click', function (e) {
        if (e.target === modalEl) closeModal();
      });
    }

    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'portal-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
  }

  function openModal(opts) {
    ensureUIHelpers();
    const badgeEl = modalEl.querySelector('#portalModalBadge');
    const titleEl = modalEl.querySelector('#portalModalTitle');
    const bodyEl = modalEl.querySelector('#portalModalBody');
    const actionsEl = modalEl.querySelector('#portalModalActions');

    if (opts.badge) {
      badgeEl.textContent = opts.badge;
      badgeEl.style.display = 'inline-block';
    } else {
      badgeEl.style.display = 'none';
    }
    titleEl.textContent = opts.title || '';
    bodyEl.innerHTML = opts.bodyHtml || '';
    actionsEl.innerHTML = '';

    if (opts.primaryBtn) {
      const btn = opts.primaryBtn.href ? document.createElement('a') : document.createElement('button');
      btn.className = 'portal-btn portal-btn--primary';
      btn.textContent = opts.primaryBtn.label;
      if (opts.primaryBtn.href) {
        btn.href = opts.primaryBtn.href;
        if (opts.primaryBtn.external) {
          btn.target = '_blank';
          btn.rel = 'noopener noreferrer';
        }
      } else {
        btn.type = 'button';
        btn.addEventListener('click', opts.primaryBtn.onClick);
      }
      actionsEl.appendChild(btn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'portal-btn portal-btn--secondary';
    closeBtn.textContent = 'Tutup';
    closeBtn.addEventListener('click', closeModal);
    actionsEl.appendChild(closeBtn);

    modalEl.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showToast(message) {
    ensureUIHelpers();
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 3200);
  }

  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ==========================================================================
     3. DATA BERSAMA PORTAL KABUPATEN TUBAN
     ========================================================================== */
  const SERVICES_DATA = [
    {
      id: 'ikd',
      title: 'Identitas Kependudukan Digital (IKD / KTP Digital)',
      agency: 'Disdukcapil Tuban',
      category: 'kependudukan',
      icon: 'fa-solid fa-fingerprint',
      keywords: 'ktp digital ikd nik identitas kependudukan dukcapil',
      portalUrl: 'https://portaltuban.id/berita/ktp-digital-sudah-bisa-diaktifkan-di-tuban/',
      desc: 'Aktivasi KTP Digital (IKD) di ponsel warga Kabupaten Tuban untuk mempermudah akses layanan publik tanpa membawa fisik e-KTP.',
      requirements: ['KTP-el fisik yang masih berlaku', 'Ponsel Android/iOS dengan aplikasi IKD', 'Verifikasi QR Code di loket Disdukcapil atau Kecamatan']
    },
    {
      id: 'kk',
      title: 'Pembaruan & Cetak Kartu Keluarga Baru',
      agency: 'Disdukcapil Tuban',
      category: 'kependudukan',
      icon: 'fa-solid fa-users',
      keywords: 'kk kartu keluarga pembaruan cetak dukcapil kependudukan',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Layanan perubahan data anggota keluarga, pecah KK, atau cetak ulang Kartu Keluarga dengan tanda tangan elektronik (TTE).',
      requirements: ['Kartu Keluarga lama', 'Buku nikah / akta kelahiran terkait', 'Formulir F-1.02 dari desa/kelurahan']
    },
    {
      id: 'akta',
      title: 'Akta Kelahiran & Kematian Daring',
      agency: 'Disdukcapil Tuban',
      category: 'kependudukan',
      icon: 'fa-solid fa-baby',
      keywords: 'akta kelahiran kematian daring online dukcapil',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Pencatatan sipil akta kelahiran dan akta kematian secara daring tanpa perlu antre lama di kantor dinas.',
      requirements: ['Surat keterangan lahir/kematian dari fasilitas kesehatan', 'KK dan KTP-el orang tua/pelapor', 'Buku nikah / akta perkawinan']
    },
    {
      id: 'pindah',
      title: 'Surat Pindah Domisili Keluar / Masuk',
      agency: 'Disdukcapil Tuban',
      category: 'kependudukan',
      icon: 'fa-solid fa-map-location-dot',
      keywords: 'pindah domisili skpwni keluar masuk dukcapil',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Penerbitan Surat Keterangan Pindah Warga Negara Indonesia (SKPWNI) antar kecamatan maupun antar kabupaten/kota.',
      requirements: ['Kartu Keluarga asli', 'KTP-el pemohon', 'Alamat tujuan lengkap']
    },
    {
      id: 'kia',
      title: 'Penerbitan KIA (Kartu Identitas Anak)',
      agency: 'Disdukcapil Tuban',
      category: 'kependudukan',
      icon: 'fa-solid fa-id-card',
      keywords: 'kia kartu identitas anak kependudukan',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Kartu identitas resmi bagi anak usia 0–17 tahun kurang 1 hari sebagai syarat administrasi sekolah dan kesehatan.',
      requirements: ['Fotokopi Akta Kelahiran anak', 'KK dan KTP orang tua', 'Pas foto 2x3 (untuk anak usia 5 tahun ke atas)']
    },
    {
      id: 'nik',
      title: 'Sinkronisasi & Konsolidasi Data NIK',
      agency: 'Disdukcapil Tuban',
      category: 'kependudukan',
      icon: 'fa-solid fa-database',
      keywords: 'nik konsolidasi bpjs perbankan sinkronisasi data',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Pemadanan data NIK agar terbaca di layanan BPJS Kesehatan, perbankan, NPWP, dan bantuan sosial.',
      requirements: ['Foto/scan KTP-el & KK terbaru', 'Nomor telepon aktif untuk konfirmasi']
    },
    {
      id: 'rsud',
      title: 'Pendaftaran Online RSUD dr. R. Koesma',
      agency: 'RSUD dr. R. Koesma Tuban',
      category: 'kesehatan',
      icon: 'fa-solid fa-hospital',
      keywords: 'rsud koesma rumah sakit poliklinik antrean bpjs kesehatan',
      portalUrl: 'https://rsudkoesma.id/',
      desc: 'Pendaftaran antrean poliklinik rawat jalan, cek jadwal dokter spesialis, dan informasi ketersediaan kamar rawat inap RSUD Tuban.',
      requirements: ['Nomor Rekam Medis / NIK', 'Kartu BPJS Kesehatan & surat rujukan FKTP (untuk pasien JKN)']
    },
    {
      id: 'puskesmas',
      title: 'Layanan Puskesmas & Posyandu Terpadu',
      agency: 'Dinas Kesehatan P2KB Tuban',
      category: 'kesehatan',
      icon: 'fa-solid fa-stethoscope',
      keywords: 'puskesmas kesehatan imunisasi stunting ibu hamil bpjs',
      portalUrl: 'https://tubankab.go.id/page/puskesmas',
      desc: 'Informasi 33 Puskesmas se-Kabupaten Tuban, layanan pemeriksaan umum, KIA, imunisasi, dan konsultasi gizi keluarga.',
      requirements: ['KTP / KIA pasien', 'Kartu BPJS / KIS jika memiliki']
    },
    {
      id: 'ppdb',
      title: 'SPMB / PPDB SD & SMP Negeri Tuban',
      agency: 'Dinas Pendidikan Tuban',
      category: 'pendidikan',
      icon: 'fa-solid fa-school',
      keywords: 'ppdb spmb sekolah sd smp pendidikan zonasi prestasi',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Portal pendaftaran peserta didik baru jenjang SD dan SMP Negeri Kabupaten Tuban melalui jalur zonasi, afirmasi, dan prestasi.',
      requirements: ['Akta Kelahiran & Kartu Keluarga Tuban', 'Surat Keterangan Lulus / Ijazah jenjang sebelumnya']
    },
    {
      id: 'beasiswa',
      title: 'Beasiswa Mahasiswa Berprestasi & Kurang Mampu',
      agency: 'Dinas Pendidikan Tuban',
      category: 'pendidikan',
      icon: 'fa-solid fa-graduation-cap',
      keywords: 'beasiswa kuliah mahasiswa pendidikan bantuan',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Program bantuan biaya pendidikan bagi mahasiswa asli Kabupaten Tuban berprestasi akademik/non-akademik maupun keluarga prasejahtera.',
      requirements: ['KTP & KK Kabupaten Tuban', 'Kartu Hasil Studi (KHS) aktif', 'Surat keterangan aktif kuliah']
    },
    {
      id: 'oss',
      title: 'Perizinan Usaha & NIB (OSS / MPP Tuban)',
      agency: 'DPMPTSP & Mal Pelayanan Publik',
      category: 'ekonomi',
      icon: 'fa-solid fa-briefcase',
      keywords: 'perizinan usaha nib oss mpp umkm izin dagang',
      portalUrl: 'https://mpp.tubankab.go.id/entries?page=9',
      desc: 'Penerbitan Nomor Induk Berusaha (NIB), izin usaha mikro kecil, serta layanan 32 instansi terpadu di Mal Pelayanan Publik Tuban.',
      requirements: ['KTP-el & NPWP pelaku usaha', 'Email aktif dan data lokasi/bidang usaha (KBLI)']
    },
    {
      id: 'pangan',
      title: 'Pantauan Harga Bahan Pokok (Siskaperbapo)',
      agency: 'Diskopumdag Kab. Tuban',
      category: 'ekonomi',
      icon: 'fa-solid fa-basket-shopping',
      keywords: 'harga bahan pokok pangan sembako beras cabai minyak siskaperbapo pasar',
      portalUrl: 'https://siskaperbapo.jatimprov.go.id/',
      desc: 'Pemantauan harga harian beras, cabai, bawang, minyak goreng, dan komoditas pokok lainnya di Pasar Baru Tuban dan pasar kecamatan.',
      requirements: ['Akses terbuka gratis tanpa login', 'Data diperbarui setiap hari kerja oleh petugas pasar']
    },
    {
      id: 'pbb',
      title: 'Cek & Pembayaran Pajak Daerah / PBB-P2',
      agency: 'BPKPAD Kabupaten Tuban',
      category: 'ekonomi',
      icon: 'fa-solid fa-file-invoice-dollar',
      keywords: 'pajak daerah pbb sppt retribusi bpkpad',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Layanan pengecekan tagihan SPPT PBB-P2, mutasi objek pajak, dan pembayaran non-tunai melalui QRIS serta Bank Jatim.',
      requirements: ['Nomor Objek Pajak (NOP)', 'KTP wajib pajak (untuk mutasi/pembetulan data)']
    },
    {
      id: 'solar',
      title: 'Rekomendasi BBM Solar Subsidi Nelayan',
      agency: 'DKP2P Kabupaten Tuban',
      category: 'maritim',
      icon: 'fa-solid fa-anchor',
      keywords: 'solar nelayan bbm subsidi kusuka maritim kapal ikan',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Penerbitan surat rekomendasi pembelian solar bersubsidi bagi nelayan kapal perikanan kecil sepanjang 65 km pesisir Pantura Tuban.',
      requirements: ['Kartu KUSUKA aktif', 'Pas Kecil / dokumen kapal perikanan', 'KTP nelayan Kabupaten Tuban']
    },
    {
      id: 'pupuk',
      title: 'Kartu Tani & Alokasi Pupuk Bersubsidi',
      agency: 'DKP2P Kabupaten Tuban',
      category: 'maritim',
      icon: 'fa-solid fa-seedling',
      keywords: 'pupuk subsidi petani kartu tani pertanian e-rdkk',
      portalUrl: 'https://tubankab.go.id/page/instansi',
      desc: 'Cek kepesertaan e-RDKK, kuota pupuk bersubsidi, serta pendampingan penyuluh pertanian lapangan di 20 kecamatan.',
      requirements: ['Terdaftar dalam Kelompok Tani (Poktan)', 'KTP-el pemilik/penggarap lahan']
    }
  ];

  const HOME_NEWS = {
    semua: [
      {
        id: 'home-1',
        img: 'images/image copy 7.png',
        title: 'Gubernur Jatim Tekankan Sinergi TPID dan TP2DD, Bupati Tuban Siap Perkuat Pengendalian Inflasi dan Digitalisasi Daerah',
        excerpt: 'Tubankab - Pelaksanaan agenda High Level Meeting Tim Pengendalian Inflasi Daerah (TPID) dan Tim Percepatan dan Perluasan Digitalisasi Daerah (TP2DD) se-Jawa Timur.',
        meta: '24 Okt 2025 • Bagian Prokopim Setda',
        body: 'Pemerintah Kabupaten Tuban berkomitmen memperkuat sinergi pengendalian inflasi daerah melalui operasi pasar rutin, penguatan lumbung pangan desa, serta percepatan transaksi elektronifikasi pajak dan retribusi daerah berbasis QRIS di seluruh OPD dan pasar tradisional.'
      },
      {
        id: 'home-2',
        img: 'images/image copy 5.png',
        title: 'Kolaborasi Lintas Lembaga, Tuban Wujudkan Pangan Aman dan Bermutu',
        excerpt: 'Pangan yang aman dan bermutu menjadi prioritas dalam menjaga kesehatan masyarakat.',
        meta: '21 Okt 2025 • Dinas Ketahanan Pangan',
        body: 'Melalui pengawasan terpadu bersama BPOM dan dinas terkait, Kabupaten Tuban melakukan uji sampel berkala pada komoditas segar serta pendampingan sertifikasi PIRT bagi pelaku UMKM pangan lokal.'
      },
      {
        id: 'home-3',
        img: 'images/image copy 6.png',
        title: '56 Tim dari Sejumlah Daerah Ramaikan Piala PWI Tuban Esport Season III',
        excerpt: 'Ajang pertandingan esport kembali digelar oleh PWI Tuban untuk komunitas gamer.',
        meta: '19 Okt 2025 • Disbudporapar Tuban',
        body: 'Sebanyak 56 tim dari Kabupaten Tuban dan daerah sekitar berkompetisi secara sportif dalam Piala PWI Tuban Esport Season III sebagai wadah pembinaan atlet muda olahraga elektronik.'
      }
    ],
    bupati: [
      {
        id: 'home-b1',
        img: 'images/image copy 7.png',
        title: 'Bupati Tuban Tinjau Langsung Percepatan Rekonstruksi Jalan Poros Merakurak - Jenu',
        excerpt: 'Peningkatan konektivitas antar kecamatan terus dipacu untuk memperlancar distribusi hasil pertanian dan industri.',
        meta: '23 Okt 2025 • Bagian Prokopim Setda',
        body: 'Bupati Tuban meninjau progres pengerjaan rigid beton ruas Merakurak - Jenu yang selesai tiga pekan lebih cepat dari target kontrak, sehingga langsung dimanfaatkan warga untuk mobilitas harian.'
      },
      {
        id: 'home-b2',
        img: 'images/image copy 10.png',
        title: 'Mas Lindra Buka Rangkaian Hari Jadi Tuban ke-732 Bersama Ribuan Warga',
        excerpt: 'Momentum Hari Jadi Tuban menjadi ajang pelestarian budaya sekaligus penggerak ekonomi kreatif rakyat.',
        meta: '13 Nov 2025 • Bagian Prokopim Setda',
        body: 'Peringatan Hari Jadi Kabupaten Tuban ke-732 digelar meriah dengan kirab budaya, bazar ratusan UMKM lokal, serta layanan publik keliling di kawasan Alun-Alun Tuban.'
      },
      {
        id: 'home-b3',
        img: 'images/image copy 11.png',
        title: 'Wabup Tuban Serahkan Penghargaan kepada 120 Pendonor Darah Sukarela PMI',
        excerpt: 'Apresiasi atas dedikasi kemanusiaan relawan pendonor aktif 50 dan 75 kali di Kabupaten Tuban.',
        meta: '17 Sep 2026 • Bagian Prokopim Setda',
        body: 'Wakil Bupati Tuban menyampaikan terima kasih kepada para pendonor sukarela yang menjaga ketersediaan stok darah di UDD PMI Kabupaten Tuban sepanjang tahun.'
      }
    ],
    pariwisata: [
      {
        id: 'home-p1',
        img: 'images/image copy 8.png',
        title: 'Pawai Kreasi Budaya Ronggolawe Sedot Puluhan Ribu Wisatawan di Pusat Kota Tuban',
        excerpt: 'Atraksi seni tradisional, batik tulis Gedog, dan karnaval tematik memeriahkan jalur protokol Bumi Wali.',
        meta: '14 Nov 2025 • Disbudporapar Tuban',
        body: 'Pawai Kreasi Budaya Ronggolawe menampilkan 45 kontingen dari 20 kecamatan dengan balutan busana khas pesisir utara dan kisah heroik Ronggolawe.'
      },
      {
        id: 'home-p2',
        img: 'images/image copy 9.png',
        title: 'Tuban Fair 2025 Hadirkan Zona Kuliner Pesisir & Pameran Destinasi Wisata Alam',
        excerpt: 'Mempromosikan pesona Pantai Boom, Goa Akbar, Air Terjun Nglirip, dan wisata religi Sunan Bonang.',
        meta: '11 Nov 2025 • Disbudporapar Tuban',
        body: 'Tuban Fair 2025 mencatat peningkatan kunjungan wisatawan domestik sekaligus membuka ruang promosi paket wisata desa unggulan.'
      },
      {
        id: 'home-p3',
        img: 'images/image copy 10.png',
        title: 'Penataan Kawasan Wisata Religi Sunan Bonang Makin Nyaman dan Ramah Peziarah',
        excerpt: 'Revitalisasi jalur pedestrian, parkir terpadu, dan pusat oleh-oleh UMKM khas Tuban.',
        meta: '04 Nov 2025 • Disbudporapar Tuban',
        body: 'Pemkab Tuban merampungkan penataan koridor wisata religi Sunan Bonang yang terintegrasi dengan sentra kuliner dan kerajinan warga sekitar.'
      }
    ],
    ekonomi: [
      {
        id: 'home-e1',
        img: 'images/image copy 5.png',
        title: 'Dari Teras Rumah, Warga Karang Kembangkan Kampung Kuliner Gerakkan Ekonomi Lokal',
        excerpt: 'Inisiatif warga Kelurahan Karang mengubah teras rumah menjadi sentra kuliner sore yang ramai pembeli.',
        meta: '22 Okt 2025 • Diskopumdag Tuban',
        body: 'Lebih dari 40 pelaku UMKM rumahan kini bergabung dalam Kampung Kuliner Karang dengan dukungan fasilitasi QRIS, pelatihan kemasan higienis, dan izin PIRT gratis.'
      },
      {
        id: 'home-e2',
        img: 'images/image copy 9.png',
        title: 'Gerakan UMKM Batik Tulis Gedog Tembus Pasar Ekspor & Pameran Nasional',
        excerpt: 'Pengrajin batik tulis Gedog Kerek mendapat pendampingan desain modern dan pemasaran digital.',
        meta: '15 Okt 2025 • Diskopumdag Tuban',
        body: 'Batik tulis Gedog khas Tuban yang ditenun dari kapas lokal terus dipromosikan melalui katalog digital serta kerja sama dengan desainer nasional.'
      },
      {
        id: 'home-e3',
        img: 'images/image copy 7.png',
        title: 'Harga Bahan Pokok di Pasar Tuban Terpantau Stabil Jelang Akhir Tahun',
        excerpt: 'Tim TPID memastikan pasokan beras, gula, dan minyak goreng aman di seluruh pasar kecamatan.',
        meta: '10 Okt 2025 • Diskopumdag Tuban',
        body: 'Berdasarkan pantauan Siskaperbapo, harga beras medium dan minyak goreng curah di Pasar Baru Tuban berada dalam rentang stabil berkat kelancaran distribusi lokal.'
      }
    ]
  };

  const GALLERY_DATA = {
    foto: [
      { img: 'images/image copy 8.png', date: '14 November 2025', title: 'Pawai Kreasi Budaya Ronggolawe', desc: 'Dokumentasi kemeriahan pawai budaya tahunan Kabupaten Tuban yang diikuti perwakilan 20 kecamatan.' },
      { img: 'images/image copy 9.png', date: '11 November 2025', title: 'Tuban Fair 2025', desc: 'Pameran produk unggulan UMKM, inovasi OPD, dan panggung hiburan rakyat di GOR Rangga Jaya Anoraga.' },
      { img: 'images/image copy 10.png', date: '13 November 2025', title: 'Hari Jadi 732 Kabupaten Tuban', desc: 'Upacara dan prosesi kirab pusaka dalam rangka memperingati Hari Jadi ke-732 Bumi Wali.' },
      { img: 'images/image copy 11.png', date: '9 November 2025', title: 'Peringatan Hari Pahlawan 2025', desc: 'Upacara khidmat dan tabur bunga di Taman Makam Pahlawan Ronggolawe Kabupaten Tuban.' }
    ],
    video: [
      { img: 'images/image copy 10.png', date: 'Video • 04:32', title: 'Highlight Hari Jadi ke-732 Kabupaten Tuban', desc: 'Cuplikan resmi rangkaian perayaan Hari Jadi ke-732 Kabupaten Tuban: kirab budaya, bazar UMKM, dan konser rakyat.' },
      { img: 'images/image copy 8.png', date: 'Video • 03:18', title: 'Pesona Batik Tulis Gedog & Pawai Ronggolawe', desc: 'Liputan khusus pelestarian tenun dan batik tulis Gedog khas Kecamatan Kerek dalam parade budaya daerah.' },
      { img: 'images/image copy 7.png', date: 'Video • 05:10', title: 'Transformasi Digital & Mal Pelayanan Publik Tuban', desc: 'Profil layanan 32 loket terintegrasi di Gedung MPP Graha Sandiya untuk kemudahan administrasi warga.' },
      { img: 'images/image copy 5.png', date: 'Video • 02:45', title: 'Gerakan Pangan Aman & Ketahanan Pangan Desa', desc: 'Dokumentasi kolaborasi petani, UMKM, dan Pemkab Tuban mewujudkan kemandirian pangan bermutu.' }
    ]
  };

  const BERITA_ARTICLES = [
    {
      id: 'b-1',
      title: 'Pemkab Tuban Percepat Penguatan Digitalisasi Desa dan Akurasi Data Bansos 2026',
      date: '24 Okt 2025',
      month: 'Oktober',
      year: '2025',
      author: 'Bagian Prokopim Setda',
      category: 'pembangunan',
      categoryLabel: 'Layanan & Pembangunan',
      views: 1420,
      img: 'images/image copy 7.png',
      body: 'Pemerintah Kabupaten Tuban mempercepat integrasi sistem Desa Digital di 311 desa guna meningkatkan transparansi administrasi kependudukan serta pemutakhiran data penerima bantuan sosial agar semakin tepat sasaran pada tahun anggaran 2026.'
    },
    {
      id: 'b-2',
      title: 'Integrasi Identitas Kependudukan Digital (IKD) Capai Target 82% di 20 Kecamatan',
      date: '22 Okt 2025',
      month: 'Oktober',
      year: '2025',
      author: 'Disdukcapil Tuban',
      category: 'pembangunan',
      categoryLabel: 'Layanan & Pembangunan',
      views: 1385,
      img: 'images/image copy 5.png',
      body: 'Layanan jemput bola aktivasi IKD di kantor kecamatan, kampus, dan desa mendorong capaian aktivasi KTP Digital warga Tuban menembus 82% dari target tahunan.'
    },
    {
      id: 'b-3',
      title: 'Proyek Rekonstruksi Ruas Jalan Merakurak - Jenu Selesai Tiga Pekan Lebih Cepat',
      date: '18 Okt 2025',
      month: 'Oktober',
      year: '2025',
      author: 'Dinas PUPR PRKP Tuban',
      category: 'pembangunan',
      categoryLabel: 'Layanan & Pembangunan',
      views: 1290,
      img: 'images/image copy 6.png',
      body: 'Peningkatan struktur jalan poros Merakurak - Jenu rampung lebih cepat dengan standar mutu beton bertulang, memperlancar akses logistik pertanian dan aktivitas warga.'
    },
    {
      id: 'b-4',
      title: 'Jadwal dan Lokasi Pelaksanaan Ujian SKD Seleksi CPNS Formasi Daerah Kabupaten Tuban',
      date: '15 Okt 2025',
      month: 'Oktober',
      year: '2025',
      author: 'BKPSDM Kab. Tuban',
      category: 'pengumuman',
      categoryLabel: 'Pengumuman & SK',
      views: 2140,
      img: 'images/image copy 11.png',
      body: 'BKPSDM Kabupaten Tuban merilis jadwal resmi sesi ujian SKD berbasis CAT bagi pelamar CPNS formasi tenaga kesehatan, pendidikan, dan teknis. Peserta wajib membawa KTP asli dan kartu ujian.'
    },
    {
      id: 'b-5',
      title: 'Rangkaian Peringatan Hari Jadi Tuban ke-732 Resmi Dimulai: Parade Budaya & Bazar UMKM',
      date: '13 Nov 2025',
      month: 'November',
      year: '2025',
      author: 'Bagian Prokopim Setda',
      category: 'pemerintahan',
      categoryLabel: 'Pemerintahan & Bupati',
      views: 1875,
      img: 'images/image copy 10.png',
      body: 'Bupati Tuban secara resmi membuka rangkaian Hari Jadi Kabupaten Tuban ke-732 yang dimeriahkan oleh Pawai Kreasi Budaya Ronggolawe, Tuban Fair, dan pameran ratusan produk UMKM unggulan.'
    },
    {
      id: 'b-6',
      title: 'Bupati Tuban Dorong Sinergi Pengendalian Inflasi dan Elektronifikasi Transaksi Daerah',
      date: '11 Nov 2025',
      month: 'November',
      year: '2025',
      author: 'Bagian Prokopim Setda',
      category: 'pemerintahan',
      categoryLabel: 'Pemerintahan & Bupati',
      views: 1120,
      img: 'images/image copy 9.png',
      body: 'Dalam rapat koordinasi TPID dan TP2DD Jawa Timur, Bupati Tuban memaparkan strategi stabilisasi harga pangan pasar tradisional serta perluasan pembayaran non-tunai di seluruh layanan daerah.'
    },
    {
      id: 'b-7',
      title: 'Pengumuman Hasil Akhir Seleksi Calon Direktur PDAM Tirta Lestari Kabupaten Tuban',
      date: '05 Nov 2025',
      month: 'November',
      year: '2025',
      author: 'Panitia Seleksi BUMD',
      category: 'pengumuman',
      categoryLabel: 'Pengumuman & SK',
      views: 980,
      img: 'images/image copy 8.png',
      body: 'Panitia seleksi mengumumkan hasil akhir uji kelayakan dan kepatutan calon direksi Perumda Air Minum Tirta Lestari Kabupaten Tuban periode 2025–2030.'
    },
    {
      id: 'b-8',
      title: 'Wabup Tuban Apresiasi 120 Relawan Pendonor Darah Sukarela PMI Kabupaten Tuban',
      date: '17 Sep 2026',
      month: 'September',
      year: '2026',
      author: 'Bagian Prokopim Setda',
      category: 'pemerintahan',
      categoryLabel: 'Pemerintahan & Bupati',
      views: 845,
      img: 'images/image copy 11.png',
      body: 'Bertempat di Gedung Korpri Tuban, Wakil Bupati Tuban menyerahkan piagam penghargaan kepada para relawan donor darah aktif yang telah mencapai 50 dan 75 kali donor.'
    },
    {
      id: 'b-9',
      title: 'SK Bupati tentang Penetapan Kalender Event Pariwisata & Budaya Bumi Wali 2026',
      date: '12 Sep 2026',
      month: 'September',
      year: '2026',
      author: 'Disbudporapar Tuban',
      category: 'pengumuman',
      categoryLabel: 'Pengumuman & SK',
      views: 760,
      img: 'images/image copy 8.png',
      body: 'Pemerintah Kabupaten Tuban menetapkan 24 agenda unggulan pariwisata, festival budaya pesisir, dan lomba olahraga daerah dalam Kalender Event Bumi Wali Tahun 2026.'
    },
    {
      id: 'b-10',
      title: 'Kolaborasi Lintas Lembaga, Tuban Perluas Sertifikasi Pangan Aman untuk UMKM Lokal',
      date: '04 Sep 2026',
      month: 'September',
      year: '2026',
      author: 'Diskopumdag Tuban',
      category: 'pembangunan',
      categoryLabel: 'Layanan & Pembangunan',
      views: 910,
      img: 'images/image copy 5.png',
      body: 'Sebanyak 250 pelaku usaha kuliner dan olahan hasil laut mendapatkan pendampingan gratis pengurusan izin edar PIRT serta sertifikasi halal dari Pemkab Tuban.'
    }
  ];

  const PPID_DOCS = [
    {
      id: 'doc-1',
      year: '2025',
      title: 'Laporan Kinerja Instansi Pemerintah (LKJIP) Kab. Tuban',
      number: 'LKJIP/TUBAN/2025/REG-01',
      size: '6.4 MB (PDF)',
      category: 'kinerja',
      categoryLabel: 'Laporan Kinerja',
      summary: 'Dokumen pertanggungjawaban capaian kinerja sasaran strategis perangkat daerah dan realisasi program prioritas Pemerintah Kabupaten Tuban Tahun 2025.'
    },
    {
      id: 'doc-2',
      year: '2026',
      title: 'Perda APBD Kabupaten Tuban Tahun Anggaran 2026',
      number: 'PERDA/APBD/TUBAN/2026/02',
      size: '4.8 MB (PDF)',
      category: 'keuangan',
      categoryLabel: 'Keuangan APBD',
      summary: 'Ringkasan Peraturan Daerah tentang Anggaran Pendapatan dan Belanja Daerah (APBD) Kabupaten Tuban TA 2026 beserta rincian target pendapatan Rp 2,84 Triliun dan belanja Rp 2,98 Triliun.'
    },
    {
      id: 'doc-3',
      year: '2025',
      title: 'Rencana Pembangunan Jangka Menengah Daerah (RPJMD)',
      number: 'RPJMD/TUBAN/2025/REG-03',
      size: '9.2 MB (PDF)',
      category: 'kinerja',
      categoryLabel: 'Laporan Kinerja',
      summary: 'Dokumen perencanaan pembangunan 5 tahunan yang memuat visi, 4 pilar misi strategis, indikator makro daerah, dan arah kebijakan kewilayahan.'
    },
    {
      id: 'doc-4',
      year: '2026',
      title: 'Rencana Umum Pengadaan (RUP) Barang & Jasa Pemkab Tuban',
      number: 'LPSE/RUP/TUBAN/2026/04',
      size: '3.1 MB (PDF)',
      category: 'pengadaan',
      categoryLabel: 'Pengadaan & LPSE',
      summary: 'Daftar paket pengadaan barang, konstruksi, dan jasa konsultansi seluruh OPD Kabupaten Tuban yang diumumkan secara terbuka melalui SIRUP/LPSE.'
    },
    {
      id: 'doc-5',
      year: '2025',
      title: 'Rekapitulasi Kepatuhan Laporan Harta Kekayaan Pejabat Negara',
      number: 'LHKPN/TUBAN/2025/REG-05',
      size: '2.3 MB (PDF)',
      category: 'kinerja',
      categoryLabel: 'Laporan Kinerja',
      summary: 'Laporan tingkat kepatuhan pelaporan LHKPN jajaran pejabat struktural di lingkungan Pemerintah Kabupaten Tuban yang mencapai 100%.'
    },
    {
      id: 'doc-6',
      year: '2025',
      title: 'Ringkasan RKA-SKPD & Realisasi Belanja Daerah Semester II',
      number: 'BPKPAD/RKA/TUBAN/2025/06',
      size: '5.5 MB (PDF)',
      category: 'keuangan',
      categoryLabel: 'Keuangan APBD',
      summary: 'Publikasi realisasi anggaran per urusan pemerintahan, belanja modal infrastruktur, pendidikan, dan kesehatan oleh BPKPAD Kabupaten Tuban.'
    },
    {
      id: 'doc-7',
      year: '2025',
      title: 'Peraturan Bupati tentang Tata Kelola Sistem Pemerintahan Berbasis Elektronik (SPBE)',
      number: 'PERBUP/SPBE/TUBAN/2025/14',
      size: '1.9 MB (PDF)',
      category: 'regulasi',
      categoryLabel: 'Regulasi/Perda',
      summary: 'Pedoman integrasi aplikasi layanan publik, keamanan informasi, dan interoperabilitas satu data antar perangkat daerah di Kabupaten Tuban.'
    },
    {
      id: 'doc-8',
      year: '2024',
      title: 'Perda Penyelenggaraan Mal Pelayanan Publik & Perizinan Berusaha',
      number: 'PERDA/MPP/TUBAN/2024/08',
      size: '2.7 MB (PDF)',
      category: 'regulasi',
      categoryLabel: 'Regulasi/Perda',
      summary: 'Landasan hukum standar operasional layanan terpadu satu pintu, kepastian waktu layanan, serta bebas pungutan liar di MPP Graha Sandiya.'
    },
    {
      id: 'doc-9',
      year: '2026',
      title: 'Laporan Hasil Tender & Katalog Elektronik Lokal Kabupaten Tuban',
      number: 'LPSE/EKATALOG/TUBAN/2026/09',
      size: '4.1 MB (PDF)',
      category: 'pengadaan',
      categoryLabel: 'Pengadaan & LPSE',
      summary: 'Rekapitulasi transaksi e-Katalog lokal yang melibatkan pelaku UMKM dan penyedia barang/jasa dalam negeri Kabupaten Tuban.'
    },
    {
      id: 'doc-10',
      year: '2025',
      title: 'Laporan Keuangan Pemerintah Daerah (LKPD) Opini WTP BPK RI',
      number: 'LKPD/BPK/TUBAN/2025/10',
      size: '7.6 MB (PDF)',
      category: 'keuangan',
      categoryLabel: 'Keuangan APBD',
      summary: 'Ikhtisar laporan keuangan audited Kabupaten Tuban yang berhasil mempertahankan opini Wajar Tanpa Pengecualian (WTP) dari BPK RI.'
    }
  ];

  /* ==========================================================================
     4. HALAMAN BERANDA (landing-page.html)
     ========================================================================== */
  const page = document.body.dataset.page;

  if (page === 'beranda') {
    const searchForm = document.getElementById('heroSearchForm');
    const searchInput = document.getElementById('heroSearchInput');
    const resultsBox = document.getElementById('heroSearchResults');

    const globalIndex = [
      ...SERVICES_DATA.map(function (s) {
        return { title: s.title, desc: s.agency + ' — ' + s.desc, badge: 'Layanan', url: 'layanan-publik.html?q=' + encodeURIComponent(s.title), hay: (s.title + ' ' + s.agency + ' ' + s.keywords).toLowerCase() };
      }),
      ...BERITA_ARTICLES.map(function (b) {
        return { title: b.title, desc: b.date + ' • ' + b.author, badge: 'Berita', url: 'berita.html?q=' + encodeURIComponent(b.title.slice(0, 28)), hay: (b.title + ' ' + b.author + ' ' + b.categoryLabel).toLowerCase() };
      }),
      ...PPID_DOCS.map(function (d) {
        return { title: d.title, desc: d.number + ' • ' + d.size, badge: 'PPID', url: 'ppid.html?q=' + encodeURIComponent(d.title.slice(0, 24)), hay: (d.title + ' ' + d.number + ' ' + d.categoryLabel).toLowerCase() };
      }),
      { title: 'Profil Kabupaten Tuban & Pimpinan Daerah', desc: 'Data wilayah, Bupati & Wakil Bupati, Visi Misi, serta Filosofi Lambang', badge: 'Profil', url: 'profil-daerah.html', hay: 'profil daerah bupati wakil bupati visi misi lambang luas wilayah' }
    ];

    function renderHeroSearch(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        resultsBox.classList.remove('open');
        resultsBox.innerHTML = '';
        return;
      }

      const matches = globalIndex.filter(function (item) {
        return item.hay.includes(q);
      }).slice(0, 6);

      if (matches.length === 0) {
        resultsBox.innerHTML =
          '<div class="search-results__header">' +
            '<span>Tidak ditemukan hasil untuk "<strong>' + escapeHtml(query) + '</strong>"</span>' +
            '<button type="button" class="search-results__close" id="closeHeroSearch">Tutup</button>' +
          '</div>' +
          '<p style="font-size:13px;color:#5b6b78;">Coba kata kunci lain seperti <strong>KTP Digital</strong>, <strong>RSUD</strong>, <strong>APBD</strong>, <strong>Perizinan</strong>, atau <strong>Berita</strong>.</p>';
      } else {
        resultsBox.innerHTML =
          '<div class="search-results__header">' +
            '<span>Menampilkan <strong>' + matches.length + '</strong> hasil teratas untuk "<strong>' + escapeHtml(query) + '</strong>"</span>' +
            '<button type="button" class="search-results__close" id="closeHeroSearch">Tutup</button>' +
          '</div>' +
          '<div class="search-results__list">' +
            matches.map(function (m) {
              return '<a class="search-result-item" href="' + m.url + '">' +
                '<div><strong>' + escapeHtml(m.title) + '</strong><small>' + escapeHtml(m.desc) + '</small></div>' +
                '<span class="search-result-badge">' + escapeHtml(m.badge) + '</span>' +
              '</a>';
            }).join('') +
          '</div>';
      }

      resultsBox.classList.add('open');
      const closeBtn = document.getElementById('closeHeroSearch');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          resultsBox.classList.remove('open');
        });
      }
    }

    if (searchForm && searchInput && resultsBox) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!searchInput.value.trim()) {
          showToast('Masukkan kata kunci pencarian terlebih dahulu.');
          searchInput.focus();
          return;
        }
        renderHeroSearch(searchInput.value);
      });

      searchInput.addEventListener('input', function () {
        if (searchInput.value.trim().length >= 2) {
          renderHeroSearch(searchInput.value);
        } else {
          resultsBox.classList.remove('open');
        }
      });
    }

    // Warta Bumi Wali Tabs
    const wartaTabs = document.querySelectorAll('[data-warta-tab]');
    const wartaContent = document.getElementById('wartaContent');

    function getAllHomeArticles() {
      const map = {};
      Object.keys(HOME_NEWS).forEach(function (k) {
        HOME_NEWS[k].forEach(function (a) { map[a.id] = a; });
      });
      map['pop-1'] = HOME_NEWS.ekonomi[0];
      map['pop-2'] = {
        id: 'pop-2',
        img: 'images/image copy 5.png',
        title: 'Integrasi Identitas Kependudukan Digital (IKD) Capai Target 82% di 20 Kecamatan',
        meta: '22 Okt 2025 • Disdukcapil Tuban',
        body: 'Aktivasi KTP Digital (IKD) di seluruh kecamatan di Kabupaten Tuban terus melaju cepat berkat layanan jemput bola petugas Disdukcapil.'
      };
      return map;
    }

    const homeArticleMap = getAllHomeArticles();

    function bindHomeArticleClicks(root) {
      root.querySelectorAll('[data-article-id]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          const art = homeArticleMap[el.dataset.articleId];
          if (!art) return;
          openModal({
            badge: 'Warta Bumi Wali',
            title: art.title,
            bodyHtml:
              '<img src="' + art.img + '" alt="' + escapeHtml(art.title) + '">' +
              '<p class="portal-modal__meta">' + escapeHtml(art.meta) + '</p>' +
              '<p>' + escapeHtml(art.body) + '</p>',
            primaryBtn: { label: 'Lihat Semua Berita', href: 'berita.html' }
          });
        });
      });
    }

    function renderWartaTab(key) {
      const items = HOME_NEWS[key] || HOME_NEWS.semua;
      const main = items[0];
      const subs = items.slice(1, 3);
      wartaContent.innerHTML =
        '<article class="berita-utama" data-article-id="' + main.id + '">' +
          '<div class="foto-berita"><img src="' + main.img + '" alt="' + escapeHtml(main.title) + '"></div>' +
          '<h3>' + escapeHtml(main.title) + '</h3>' +
          '<p>' + escapeHtml(main.excerpt) + '</p>' +
        '</article>' +
        '<div class="berita-kecil-grid">' +
          subs.map(function (s) {
            return '<article class="berita-kecil" data-article-id="' + s.id + '">' +
              '<div class="foto-berita-kecil"><img src="' + s.img + '" alt="' + escapeHtml(s.title) + '"></div>' +
              '<h4>' + escapeHtml(s.title) + '</h4>' +
              '<p>' + escapeHtml(s.excerpt) + '</p>' +
            '</article>';
          }).join('') +
        '</div>';
      bindHomeArticleClicks(wartaContent);
    }

    wartaTabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        wartaTabs.forEach(function (t) {
          t.classList.remove('aktif');
          t.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('aktif');
        btn.setAttribute('aria-selected', 'true');
        renderWartaTab(btn.dataset.wartaTab);
      });
    });

    bindHomeArticleClicks(document);

    // Pengumuman Resmi clicks
    const announcements = {
      pdam: {
        title: 'Hasil Akhir Seleksi Calon Direktur PDAM Tirta Lestari Kab. Tuban',
        body: 'Panitia Seleksi BUMD Kabupaten Tuban mengumumkan penetapan hasil akhir uji kelayakan dan kepatutan Calon Direktur Perumda Air Minum Tirta Lestari. Daftar nama peserta lolos dapat dilihat melalui papan pengumuman resmi dan dokumen PPID.'
      },
      perseroda: {
        title: 'Hasil Seleksi Calon Komisaris & Direktur PT Ronggolawe Sukses Mandiri',
        body: 'Pengumuman resmi hasil tahapan wawancara akhir seleksi Calon Komisaris dan Direktur Perseroda PT Ronggolawe Sukses Mandiri Kabupaten Tuban sesuai ketentuan perundang-undangan yang berlaku.'
      }
    };

    document.querySelectorAll('[data-announcement]').forEach(function (el) {
      function showAnn() {
        const info = announcements[el.dataset.announcement];
        if (!info) return;
        openModal({
          badge: 'Pengumuman Resmi',
          title: info.title,
          bodyHtml: '<p>' + escapeHtml(info.body) + '</p>',
          primaryBtn: { label: 'Buka Halaman Berita & SK', href: 'berita.html' }
        });
      }
      el.addEventListener('click', showAnn);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showAnn();
        }
      });
    });

    // Galeri Foto / Video Toggle
    const galeriBtns = document.querySelectorAll('[data-gallery-mode]');
    const galeriGrid = document.getElementById('galeriGrid');
    let currentGalleryMode = 'foto';

    function renderGallery(mode) {
      currentGalleryMode = mode;
      const list = GALLERY_DATA[mode] || GALLERY_DATA.foto;
      galeriGrid.innerHTML = list.map(function (item, idx) {
        return '<article class="kartu-galeri" data-gallery-idx="' + idx + '">' +
          '<div class="foto-placeholder">' +
            '<img src="' + item.img + '" alt="' + escapeHtml(item.title) + '">' +
            (mode === 'video' ? '<div class="video-play-badge"><span>&#9654;</span></div>' : '') +
          '</div>' +
          '<small>' + escapeHtml(item.date) + '</small>' +
          '<strong>' + escapeHtml(item.title) + '</strong>' +
        '</article>';
      }).join('');

      galeriGrid.querySelectorAll('.kartu-galeri').forEach(function (card) {
        card.addEventListener('click', function () {
          const item = list[Number(card.dataset.galleryIdx)];
          if (!item) return;
          openModal({
            badge: mode === 'video' ? 'Galeri Video Bumi Wali' : 'Galeri Foto Bumi Wali',
            title: item.title,
            bodyHtml:
              '<img src="' + item.img + '" alt="' + escapeHtml(item.title) + '">' +
              '<p class="portal-modal__meta">' + escapeHtml(item.date) + '</p>' +
              '<p>' + escapeHtml(item.desc) + '</p>'
          });
        });
      });
    }

    galeriBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        galeriBtns.forEach(function (b) {
          b.classList.remove('aktif');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('aktif');
        btn.setAttribute('aria-selected', 'true');
        renderGallery(btn.dataset.galleryMode);
      });
    });

    if (galeriGrid) renderGallery('foto');
  }

  /* ==========================================================================
     5. HALAMAN PROFIL DAERAH (profil-daerah.html)
     ========================================================================== */
  if (page === 'profil') {
    const pilarDetails = {
      '1': {
        title: 'Pilar 01 — Peningkatan Kualitas SDM',
        desc: 'Mewujudkan sumber daya manusia Kabupaten Tuban yang unggul, sehat, berkarakter, dan adaptif terhadap perkembangan teknologi.',
        points: ['Pemerataan akses pendidikan dasar dan beasiswa mahasiswa daerah', 'Penguatan layanan kesehatan primer di 33 Puskesmas dan RSUD dr. R. Koesma', 'Pelatihan vokasi dan literasi digital bagi pemuda dan pencari kerja']
      },
      '2': {
        title: 'Pilar 02 — Ekonomi Kerakyatan & Bahari',
        desc: 'Mendorong pertumbuhan ekonomi inklusif berbasis potensi pertanian, perikanan pesisir Pantura, pariwisata, dan UMKM lokal.',
        points: ['Penguatan sentra UMKM batik tulis Gedog dan kuliner lokal', 'Perlindungan nelayan pesisir melalui KUSUKA dan BBM bersubsidi', 'Modernisasi pertanian dan stabilisasi harga komoditas pangan']
      },
      '3': {
        title: 'Pilar 03 — Pemerataan Infrastruktur',
        desc: 'Mempercepat pembangunan infrastruktur konektivitas wilayah yang berkualitas, berkelanjutan, dan ramah lingkungan.',
        points: ['Rekonstruksi jalan poros kecamatan dan jembatan penghubung desa', 'Pembangunan ruang terbuka hijau dan penataan kawasan wisata', 'Peningkatan jaringan irigasi serta akses air bersih pedesaan']
      },
      '4': {
        title: 'Pilar 04 — Tata Kelola Akuntabel',
        desc: 'Mewujudkan reformasi birokrasi yang bersih, melayani, transparan, dan berbasis Sistem Pemerintahan Berbasis Elektronik (SPBE).',
        points: ['Integrasi 32 loket layanan dalam Mal Pelayanan Publik Graha Sandiya', 'Keterbukaan informasi publik dan transparansi APBD melalui PPID', 'Digitalisasi administrasi 311 desa melalui program Desa Digital']
      }
    };

    document.querySelectorAll('[data-pilar]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        const detail = pilarDetails[el.dataset.pilar];
        if (!detail) return;
        openModal({
          badge: '4 Pilar Misi Pembangunan',
          title: detail.title,
          bodyHtml:
            '<p>' + escapeHtml(detail.desc) + '</p>' +
            '<ul class="portal-modal__list">' +
              detail.points.map(function (pt) { return '<li>' + escapeHtml(pt) + '</li>'; }).join('') +
            '</ul>',
          primaryBtn: { label: 'Lihat Layanan Publik', href: 'layanan-publik.html' }
        });
      });
    });
  }

  /* ==========================================================================
     6. HALAMAN LAYANAN PUBLIK (layanan-publik.html)
     ========================================================================== */
  if (page === 'layanan') {
    const searchForm = document.getElementById('serviceSearchForm');
    const searchInput = document.getElementById('serviceSearchInput');
    const quickChips = document.querySelectorAll('.quick-chip');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const servicesGrid = document.getElementById('servicesGrid');
    const statusBar = document.getElementById('servicesStatus');

    let activeCategory = 'semua';
    let searchQuery = '';

    function renderServices() {
      const q = searchQuery.trim().toLowerCase();
      const filtered = SERVICES_DATA.filter(function (s) {
        const matchCat = activeCategory === 'semua' || s.category === activeCategory;
        const matchQuery = !q || (s.title + ' ' + s.agency + ' ' + s.keywords + ' ' + s.desc).toLowerCase().includes(q);
        return matchCat && matchQuery;
      });

      if (q || activeCategory !== 'semua') {
        statusBar.innerHTML =
          '<span>Menampilkan <strong>' + filtered.length + '</strong> layanan' +
          (q ? ' untuk pencarian "<strong>' + escapeHtml(searchQuery) + '</strong>"' : '') + '</span>' +
          '<button type="button" class="services-reset-btn" id="resetServicesBtn">Reset Filter</button>';
        document.getElementById('resetServicesBtn').addEventListener('click', resetServices);
      } else {
        statusBar.innerHTML = '<span>Menampilkan seluruh <strong>' + filtered.length + '</strong> layanan terpadu Kabupaten Tuban</span>';
      }

      if (filtered.length === 0) {
        servicesGrid.innerHTML =
          '<div class="empty-state">' +
            '<h4>Layanan tidak ditemukan</h4>' +
            '<p>Tidak ada layanan yang cocok dengan kata kunci "' + escapeHtml(searchQuery) + '".</p>' +
            '<button type="button" class="empty-state__btn" id="emptyResetBtn">Tampilkan Semua Layanan</button>' +
          '</div>';
        document.getElementById('emptyResetBtn').addEventListener('click', resetServices);
        return;
      }

      servicesGrid.innerHTML = filtered.map(function (s) {
        return '<article class="service-card">' +
          '<div class="card-icon"><i class="' + s.icon + '"></i></div>' +
          '<div class="card-content">' +
            '<h4>' + escapeHtml(s.title) + '</h4>' +
            '<p>' + escapeHtml(s.agency) + '</p>' +
          '</div>' +
          '<a href="#" class="card-link" data-service-id="' + s.id + '">Buka Portal <i class="fa-solid fa-arrow-right"></i></a>' +
        '</article>';
      }).join('');

      servicesGrid.querySelectorAll('[data-service-id]').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          const svc = SERVICES_DATA.find(function (item) { return item.id === link.dataset.serviceId; });
          if (!svc) return;
          openModal({
            badge: svc.agency,
            title: svc.title,
            bodyHtml:
              '<p>' + escapeHtml(svc.desc) + '</p>' +
              '<p style="margin-top:12px;font-weight:700;color:#1a2a36;">Persyaratan &amp; Informasi:</p>' +
              '<ul class="portal-modal__list">' +
                svc.requirements.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') +
              '</ul>' +
              '<p class="portal-modal__meta">Biaya Layanan: Gratis / Sesuai ketentuan Perda yang berlaku.</p>',
            primaryBtn: { label: 'Kunjungi Portal Resmi', href: svc.portalUrl, external: true }
          });
        });
      });
    }

    function setActiveCategory(cat) {
      activeCategory = cat;
      tabBtns.forEach(function (b) {
        const isAct = b.dataset.category === cat;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', String(isAct));
      });
    }

    function setActiveQuickChip(val) {
      quickChips.forEach(function (chip) {
        chip.classList.toggle('active', chip.dataset.quick.toLowerCase() === val.toLowerCase());
      });
    }

    function resetServices() {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      setActiveCategory('semua');
      setActiveQuickChip('');
      renderServices();
    }

    if (searchForm && searchInput) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        searchQuery = searchInput.value;
        setActiveCategory('semua');
        setActiveQuickChip(searchQuery);
        renderServices();
      });

      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        if (searchQuery.trim()) setActiveCategory('semua');
        setActiveQuickChip(searchQuery);
        renderServices();
      });
    }

    quickChips.forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        e.preventDefault();
        searchQuery = chip.dataset.quick;
        if (searchInput) searchInput.value = searchQuery;
        setActiveCategory('semua');
        setActiveQuickChip(searchQuery);
        renderServices();
        servicesGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveCategory(btn.dataset.category);
        renderServices();
      });
    });

    // Cek parameter ?q= dari Beranda atau Footer
    const urlParams = new URLSearchParams(window.location.search);
    const initialQ = urlParams.get('q');
    if (initialQ) {
      searchQuery = initialQ;
      if (searchInput) searchInput.value = initialQ;
      setActiveQuickChip(initialQ);
    }

    renderServices();
  }

  /* ==========================================================================
     7. HALAMAN PUBLIKASI & BERITA (berita.html)
     ========================================================================== */
  if (page === 'berita') {
    const searchInput = document.getElementById('newsSearchInput');
    const monthFilter = document.getElementById('newsMonthFilter');
    const yearFilter = document.getElementById('newsYearFilter');
    const catTabs = document.querySelectorAll('[data-news-cat]');
    const newsListEl = document.getElementById('newsList');
    const pageInfoEl = document.getElementById('newsPaginationInfo');
    const pageNumsEl = document.getElementById('newsPaginationNumbers');
    const downloadAnnBtn = document.getElementById('downloadAnnouncementBtn');

    let state = { query: '', month: 'all', year: 'all', category: 'all', page: 1 };
    const perPage = 5;

    function updateTabCounts() {
      catTabs.forEach(function (btn) {
        const cat = btn.dataset.newsCat;
        const count = cat === 'all'
          ? BERITA_ARTICLES.length
          : BERITA_ARTICLES.filter(function (a) { return a.category === cat; }).length;
        const baseLabel = btn.textContent.replace(/\s*\(\d+\)$/, '');
        btn.textContent = baseLabel + ' (' + count + ')';
      });
    }

    function renderNews() {
      const q = state.query.trim().toLowerCase();
      const filtered = BERITA_ARTICLES.filter(function (a) {
        const matchCat = state.category === 'all' || a.category === state.category;
        const matchMonth = state.month === 'all' || a.month === state.month;
        const matchYear = state.year === 'all' || a.year === state.year;
        const matchQ = !q || (a.title + ' ' + a.author + ' ' + a.body + ' ' + a.categoryLabel).toLowerCase().includes(q);
        return matchCat && matchMonth && matchYear && matchQ;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
      if (state.page > totalPages) state.page = 1;
      const start = (state.page - 1) * perPage;
      const visible = filtered.slice(start, start + perPage);

      if (filtered.length === 0) {
        newsListEl.innerHTML =
          '<div class="empty-state">' +
            '<h4>Berita tidak ditemukan</h4>' +
            '<p>Tidak ada rilis berita yang sesuai dengan filter atau kata kunci Anda.</p>' +
            '<button type="button" class="empty-state__btn" id="resetNewsBtn">Reset Semua Filter</button>' +
          '</div>';
        document.getElementById('resetNewsBtn').addEventListener('click', resetNewsFilters);
        pageInfoEl.textContent = 'Menampilkan 0 publikasi berita';
        pageNumsEl.innerHTML = '';
        return;
      }

      newsListEl.innerHTML = visible.map(function (a) {
        return '<article class="news-card">' +
          '<div class="news-image"><img src="' + a.img + '" alt="' + escapeHtml(a.title) + '"></div>' +
          '<div class="news-content">' +
            '<div class="news-top">' +
              '<p class="news-meta">' + escapeHtml(a.date) + ' • ' + escapeHtml(a.author) + ' • ' + escapeHtml(a.categoryLabel) + '</p>' +
              '<h3 class="news-title">' + escapeHtml(a.title) + '</h3>' +
              '<p class="news-stats"><i class="fa-regular fa-eye"></i> ' + a.views.toLocaleString('id-ID') + ' Pembaca</p>' +
            '</div>' +
            '<a href="#" class="read-more" data-read-news="' + a.id + '">Baca Artikel <i class="fa-solid fa-arrow-right"></i></a>' +
          '</div>' +
        '</article>';
      }).join('');

      newsListEl.querySelectorAll('[data-read-news]').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          const art = BERITA_ARTICLES.find(function (item) { return item.id === link.dataset.readNews; });
          if (!art) return;
          art.views += 1;
          renderNews();
          openModal({
            badge: art.categoryLabel,
            title: art.title,
            bodyHtml:
              '<img src="' + art.img + '" alt="' + escapeHtml(art.title) + '">' +
              '<p class="portal-modal__meta">' + escapeHtml(art.date) + ' • ' + escapeHtml(art.author) + ' • ' + art.views.toLocaleString('id-ID') + ' Pembaca</p>' +
              '<p>' + escapeHtml(art.body) + '</p>'
          });
        });
      });

      const endIdx = Math.min(start + visible.length, filtered.length);
      pageInfoEl.textContent = 'Menampilkan ' + (start + 1) + ' - ' + endIdx + ' dari ' + filtered.length + ' publikasi berita';

      let pagesHtml = '';
      for (let i = 1; i <= totalPages; i++) {
        pagesHtml += '<button type="button" class="page-num' + (i === state.page ? ' active' : '') + '" data-news-page="' + i + '">' + i + '</button>';
      }
      pageNumsEl.innerHTML = pagesHtml;

      pageNumsEl.querySelectorAll('[data-news-page]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.page = Number(btn.dataset.newsPage);
          renderNews();
          newsListEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }

    function resetNewsFilters() {
      state = { query: '', month: 'all', year: 'all', category: 'all', page: 1 };
      if (searchInput) searchInput.value = '';
      if (monthFilter) monthFilter.value = 'all';
      if (yearFilter) yearFilter.value = 'all';
      catTabs.forEach(function (t) {
        const isAll = t.dataset.newsCat === 'all';
        t.classList.toggle('active', isAll);
        t.setAttribute('aria-selected', String(isAll));
      });
      renderNews();
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        state.page = 1;
        renderNews();
      });
    }
    if (monthFilter) {
      monthFilter.addEventListener('change', function () {
        state.month = monthFilter.value;
        state.page = 1;
        renderNews();
      });
    }
    if (yearFilter) {
      yearFilter.addEventListener('change', function () {
        state.year = yearFilter.value;
        state.page = 1;
        renderNews();
      });
    }
    catTabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        catTabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        state.category = btn.dataset.newsCat;
        state.page = 1;
        renderNews();
      });
    });

    if (downloadAnnBtn) {
      downloadAnnBtn.addEventListener('click', function (e) {
        e.preventDefault();
        triggerDownload(
          'Pengumuman-CFD-Alun-Alun-Tuban-Q4.txt',
          'PEMERINTAH KABUPATEN TUBAN\nPENGUMUMAN RESMI\n\nPerihal: Penetapan Zona Bebas Kendaraan Bermotor (Car Free Day) Alun-Alun Tuban Periode Q4\nWaktu: Setiap Hari Minggu, pukul 05.30 - 09.00 WIB\nLokasi: Kawasan Alun-Alun Tuban & Jl. Veteran\n\nDiterbitkan oleh Dinas Perhubungan & Diskominfo SP Kabupaten Tuban.'
        );
        showToast('Dokumen pengumuman berhasil diunduh.');
      });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const initialQ = urlParams.get('q');
    if (initialQ && searchInput) {
      state.query = initialQ;
      searchInput.value = initialQ;
    }

    updateTabCounts();
    renderNews();
  }

  /* ==========================================================================
     8. HALAMAN PPID & ADUAN (ppid.html)
     ========================================================================== */
  if (page === 'ppid') {
    const searchForm = document.getElementById('ppidSearchForm');
    const searchInput = document.getElementById('ppidSearchInput');
    const catSelect = document.getElementById('ppidCategorySelect');
    const pillBtns = document.querySelectorAll('[data-ppid-cat]');
    const docListEl = document.getElementById('ppidDocList');
    const pageInfoEl = document.getElementById('ppidPaginationInfo');
    const pageNumsEl = document.getElementById('ppidPaginationPages');
    const downloadsCounterEl = document.getElementById('ppidTotalDownloads');

    let state = { query: '', category: 'all', page: 1 };
    let totalDownloads = 856;
    const perPage = 5;

    const pdfIconSvg =
      '<svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M4 2C2.89543 2 2 2.89543 2 4V40C2 41.1046 2.89543 42 4 42H32C33.1046 42 34 41.1046 34 40V12L24 2H4Z" fill="#DF2B2B"/>' +
        '<path d="M24 2V10C24 11.1046 24.8954 12 26 12H34L24 2Z" fill="#F89B9B"/>' +
        '<rect x="6" y="23" width="24" height="11" rx="2" fill="#B91C1C"/>' +
        '<text x="18" y="31.5" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">PDF</text>' +
      '</svg>';

    const eyeIconSvg =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>' +
        '<circle cx="12" cy="12" r="3" fill="currentColor"></circle>' +
      '</svg>';

    const dlIconSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
        '<polyline points="7 10 12 15 17 10"></polyline>' +
        '<line x1="12" y1="15" x2="12" y2="3"></line>' +
      '</svg>';

    function syncCategoryUI(cat) {
      state.category = cat;
      if (catSelect) catSelect.value = cat;
      pillBtns.forEach(function (btn) {
        const isAct = btn.dataset.ppidCat === cat;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-selected', String(isAct));
      });
    }

    function downloadDoc(doc) {
      totalDownloads += 1;
      if (downloadsCounterEl) downloadsCounterEl.textContent = totalDownloads.toLocaleString('id-ID');
      triggerDownload(
        doc.number.replace(/[^a-zA-Z0-9_-]/g, '-') + '.txt',
        'PPID PEMERINTAH KABUPATEN TUBAN\n=================================\n' +
        'Judul Dokumen : ' + doc.title + '\n' +
        'Nomor Dokumen : ' + doc.number + '\n' +
        'Kategori      : ' + doc.categoryLabel + '\n' +
        'Tahun         : ' + doc.year + '\n' +
        'Ukuran Asli   : ' + doc.size + '\n\n' +
        'Ringkasan:\n' + doc.summary + '\n'
      );
      showToast('Mengunduh "' + doc.title + '"...');
    }

    function renderDocs() {
      const q = state.query.trim().toLowerCase();
      const filtered = PPID_DOCS.filter(function (d) {
        const matchCat = state.category === 'all' || d.category === state.category;
        const matchQ = !q || (d.title + ' ' + d.number + ' ' + d.year + ' ' + d.categoryLabel + ' ' + d.summary).toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
      if (state.page > totalPages) state.page = 1;
      const start = (state.page - 1) * perPage;
      const visible = filtered.slice(start, start + perPage);

      if (filtered.length === 0) {
        docListEl.innerHTML =
          '<div class="empty-state">' +
            '<h4>Dokumen tidak ditemukan</h4>' +
            '<p>Tidak ada dokumen publik yang sesuai dengan pencarian Anda.</p>' +
            '<button type="button" class="empty-state__btn" id="resetPpidBtn">Tampilkan Semua Dokumen</button>' +
          '</div>';
        document.getElementById('resetPpidBtn').addEventListener('click', function () {
          state.query = '';
          state.page = 1;
          if (searchInput) searchInput.value = '';
          syncCategoryUI('all');
          renderDocs();
        });
        pageInfoEl.textContent = 'Menampilkan 0 Dokumen Publik';
        pageNumsEl.innerHTML = '';
        return;
      }

      docListEl.innerHTML = visible.map(function (d) {
        return '<article class="doc-card">' +
          '<div class="doc-card__left">' +
            '<div class="pdf-badge">' + pdfIconSvg + '</div>' +
            '<div class="doc-card__info">' +
              '<div class="doc-card__year">Tahun ' + escapeHtml(d.year) + ' • ' + escapeHtml(d.categoryLabel) + '</div>' +
              '<h3 class="doc-card__title">' + escapeHtml(d.title) + '</h3>' +
              '<div class="doc-card__meta">Nomor: ' + escapeHtml(d.number) + ' &bull; Ukuran: ' + escapeHtml(d.size) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="doc-card__actions">' +
            '<button type="button" class="btn-preview" data-preview-doc="' + d.id + '" aria-label="Pratinjau dokumen" title="Pratinjau Dokumen">' + eyeIconSvg + '</button>' +
            '<button type="button" class="btn-download" data-download-doc="' + d.id + '">' + dlIconSvg + ' Unduh</button>' +
          '</div>' +
        '</article>';
      }).join('');

      docListEl.querySelectorAll('[data-preview-doc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const doc = PPID_DOCS.find(function (item) { return item.id === btn.dataset.previewDoc; });
          if (!doc) return;
          openModal({
            badge: doc.categoryLabel + ' • Tahun ' + doc.year,
            title: doc.title,
            bodyHtml:
              '<p class="portal-modal__meta">Nomor: ' + escapeHtml(doc.number) + ' • Ukuran: ' + escapeHtml(doc.size) + '</p>' +
              '<p>' + escapeHtml(doc.summary) + '</p>',
            primaryBtn: {
              label: 'Unduh Dokumen',
              onClick: function () {
                downloadDoc(doc);
                closeModal();
              }
            }
          });
        });
      });

      docListEl.querySelectorAll('[data-download-doc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const doc = PPID_DOCS.find(function (item) { return item.id === btn.dataset.downloadDoc; });
          if (doc) downloadDoc(doc);
        });
      });

      const endIdx = Math.min(start + visible.length, filtered.length);
      pageInfoEl.textContent = 'Menampilkan ' + (start + 1) + ' - ' + endIdx + ' dari ' + filtered.length + ' Dokumen Publik';

      let pagesHtml = '';
      for (let i = 1; i <= totalPages; i++) {
        pagesHtml += '<button type="button" class="page-btn' + (i === state.page ? ' active' : '') + '" data-ppid-page="' + i + '">' + i + '</button>';
      }
      pageNumsEl.innerHTML = pagesHtml;

      pageNumsEl.querySelectorAll('[data-ppid-page]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.page = Number(btn.dataset.ppidPage);
          renderDocs();
          docListEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.query = searchInput ? searchInput.value : '';
        state.page = 1;
        syncCategoryUI(catSelect ? catSelect.value : 'all');
        renderDocs();
        document.getElementById('dokumen-populer').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        state.page = 1;
        renderDocs();
      });
    }

    if (catSelect) {
      catSelect.addEventListener('change', function () {
        state.page = 1;
        syncCategoryUI(catSelect.value);
        renderDocs();
      });
    }

    pillBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.page = 1;
        syncCategoryUI(btn.dataset.ppidCat);
        renderDocs();
      });
    });

    // Cek parameter ?kat= atau ?q= dari Beranda / Footer
    const urlParams = new URLSearchParams(window.location.search);
    const initialKat = urlParams.get('kat');
    const initialQ = urlParams.get('q');
    if (initialKat && ['keuangan', 'regulasi', 'pengadaan', 'kinerja'].includes(initialKat)) {
      syncCategoryUI(initialKat);
    }
    if (initialQ && searchInput) {
      state.query = initialQ;
      searchInput.value = initialQ;
    }

    renderDocs();
  }

  /* ==========================================================================
     9. UTILITAS ESCAPE HTML
     ========================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();