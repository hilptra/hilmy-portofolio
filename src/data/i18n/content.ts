import { aboutContent } from "@/data/about";
import { activityContent, type MilestoneEntry } from "@/data/activity";
import { certificationContent } from "@/data/certification";
import { contactContent } from "@/data/contact";
import {
  expertiseContent,
  type TechCategory,
  type TechCategoryId,
} from "@/data/expertise";
import { journeyContent, type JourneyEntry } from "@/data/journey";
import type { SectionId } from "@/data/navigation";
import { selectedWorksContent, type ProjectEntry } from "@/data/projects";
import {
  HIDDEN_COLLECTIBLES,
  RPG_QUESTS,
  WORLD_LOCATIONS,
  type CollectibleId,
  type HiddenCollectible,
  type QuestId,
  type RpgQuest,
  type WorldLocation,
} from "@/data/rpg-exploration";
import {
  ARCHIPELAGO_REALM_NODES,
  type ArchipelagoRealmNode,
} from "@/data/world-map-archipelago";
import { formatMonthYear, formatPeriodRange } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale-store";

export function getAboutContent(locale: Locale) {
  if (locale === "en") {
    return {
      ...aboutContent,
      sidebar: {
        ...aboutContent.sidebar,
        educationValue: `Bachelor of Information Systems · Universitas Bina Sarana Informatika (${formatPeriodRange(2023, 9, "present", "en")} · GPA 3.68/4.00)`,
      },
    };
  }

  return {
    sectionIndex: "02 / Tentang",
    eyebrow: "Full-Stack Developer",
    headlineLines: [
      "Sistem terstruktur,",
      "kode yang praktis,",
      "sentuhan manusia.",
    ] as const,
    paragraphs: [
      "Saya mahasiswa Sistem Informasi di Universitas Bina Sarana Informatika yang berdomisili di Jakarta Timur, dengan fokus pada pengembangan web full-stack dan arsitektur perangkat lunak yang praktis. Melalui studi akademik, pengalaman magang, dan proyek nyata, saya membangun aplikasi yang andal serta berkolaborasi secara efektif di dalam tim.",
    ] as const,
    sidebar: {
      roleLabel: "Peran",
      roleValue: "Full-Stack Developer",
      educationLabel: "Pendidikan",
      educationValue: `S1 Sistem Informasi · Universitas Bina Sarana Informatika (${formatPeriodRange(2023, 9, "present", "id")} · IPK 3.68/4.00)`,
      explorationLabel: "Eksplorasi",
      explorationValue: "Pengembangan Aplikasi Web & Mobile",
    },
    principles: [
      {
        index: "01",
        title: "Mudah Dirawat",
        summary: "Kode yang jelas dan bertipe ketat agar mudah dikembangkan.",
      },
      {
        index: "02",
        title: "Arsitektur Terstruktur",
        summary:
          "Pemisahan yang rapi antara data, logika backend, dan antarmuka.",
      },
      {
        index: "03",
        title: "Pemecahan Masalah Praktis",
        summary:
          "Alur kerja yang lugas dan dirancang untuk kebutuhan produk nyata.",
      },
    ],
  };
}

const EXPERTISE_ID_LABELS: Record<
  TechCategoryId,
  { label: string; description: string }
> = {
  languages: {
    label: "Bahasa Pemrograman",
    description:
      "Bahasa pemrograman inti untuk antarmuka frontend bertipe aman dan logika aplikasi di sisi server.",
  },
  frontend: {
    label: "Frontend",
    description:
      "Framework UI, mesin template, dan styling untuk membangun antarmuka yang responsif serta aksesibel.",
  },
  backend: {
    label: "Backend",
    description:
      "Framework sisi server untuk menyusun API, alur bisnis, dan integrasi basis data.",
  },
  database: {
    label: "Basis Data & Manajemen",
    description:
      "Basis data relasional serta klien administrasi untuk pemodelan dan pemeriksaan data.",
  },
  ecosystem: {
    label: "Ekosistem Kreatif & Pengembangan",
    description:
      "Pustaka grafis, mesin animasi, layanan eksternal, serta perkakas paket dan pengujian API.",
  },
  "local-env": {
    label: "Lingkungan Pengembangan Lokal",
    description:
      "Stack server lokal untuk menjalankan PHP, basis data, dan aplikasi web selama pengembangan.",
  },
  "dev-apps": {
    label: "Aplikasi Pengembangan",
    description:
      "Editor kode dan lingkungan pengembangan agentik untuk pengerjaan rekayasa perangkat lunak sehari-hari.",
  },
  "ai-tools": {
    label: "Alat & Platform AI",
    description:
      "Asisten AI dan platform model bahasa yang digunakan untuk riset, pemecahan masalah, dan integrasi fitur.",
  },
  design: {
    label: "Desain & Prototipe",
    description:
      "Alat desain UI/UX dan prototipe visual untuk merancang antarmuka sebelum implementasi.",
  },
};

const TECH_ID_DESCRIPTIONS: Record<
  string,
  { context: string; description: string }
> = {
  typescript: {
    context: "Bahasa",
    description:
      "Bahasa utama untuk membangun komponen React bertipe aman, model data terstruktur, dan arsitektur frontend yang mudah dirawat.",
  },
  php: {
    context: "Bahasa",
    description:
      "Bahasa sisi server bersama Laravel dan CodeIgniter untuk menangani routing, kueri data, dan aplikasi web server-rendered.",
  },
  nextjs: {
    context: "Framework React",
    description:
      "Framework React lengkap untuk arsitektur App Router, pemisahan server/client, dan pengiriman halaman statis maupun dinamis.",
  },
  react: {
    context: "Pustaka UI",
    description:
      "Pustaka komponen untuk menyusun tampilan UI interaktif, katalog proyek, dan antarmuka deklaratif.",
  },
  "tailwind-css": {
    context: "Styling",
    description:
      "Framework CSS utility-first yang dipadukan dengan design token kustom untuk jarak konsisten, permukaan Pixel RPG, dan layout responsif.",
  },
  alpinejs: {
    context: "JS Ringan",
    description:
      "Lapisan JavaScript minimal untuk menambahkan interaksi sisi klien langsung di dalam template Blade.",
  },
  blade: {
    context: "Templating",
    description:
      "Mesin template sisi server Laravel untuk menyusun layout HTML dan tampilan katalog terstruktur.",
  },
  laravel: {
    context: "Framework Backend",
    description:
      "Framework backend utama untuk RESTful API, alur order dan webhook, serta aplikasi web server-rendered.",
  },
  codeigniter: {
    context: "Framework Backend",
    description:
      "Framework MVC PHP ringan yang digunakan untuk pemeliharaan dan pembaruan aplikasi web sisi server.",
  },
  postgresql: {
    context: "DB Relasional",
    description:
      "Basis data relasional untuk menyimpan data katalog, pesanan, dan status transaksi pembayaran di Gamevo Store.",
  },
  mysql: {
    context: "DB Relasional",
    description:
      "Basis data relasional untuk menyimpan data katalog dan catatan aplikasi di berbagai proyek web.",
  },
  phpmyadmin: {
    context: "Manajemen DB",
    description:
      "Alat administrasi berbasis web untuk memeriksa tabel, menjalankan kueri SQL, dan mengelola basis data MySQL lokal.",
  },
  heidisql: {
    context: "Klien DB",
    description:
      "Klien basis data desktop untuk menelusuri skema, memeriksa baris data, dan menguji kueri SQL selama pengembangan.",
  },
  threejs: {
    context: "Mesin 3D",
    description:
      "Library grafis 3D JavaScript untuk scene WebGL, pencahayaan, dan rendering kamera.",
  },
  "react-three-fiber": {
    context: "Renderer R3F",
    description:
      "Renderer React deklaratif untuk scene graph Three.js, pencahayaan, dan frame loop.",
  },
  gsap: {
    context: "Mesin Animasi",
    description:
      "Mesin animasi dengan ScrollTrigger dan matchMedia untuk animasi masuk yang scoped dan menghormati reduced-motion.",
  },
  "midtrans-sandbox": {
    context: "Payment Sandbox",
    description:
      "Integrasi gateway pembayaran khusus sandbox untuk menguji alur Snap payment dan rekonsiliasi status webhook di Gamevo Store.",
  },
  cloudinary: {
    context: "Layanan Media",
    description:
      "Layanan media cloud untuk mengelola dan menyajikan gambar produk di Pakelagi.",
  },
  enzonic: {
    context: "Layanan",
    description:
      "Layanan eksternal yang diintegrasikan dalam alur kerja proyek Pakelagi.",
  },
  ethiodeploy: {
    context: "Platform",
    description:
      "Platform yang digunakan dalam pengaturan dan pengiriman proyek Pakelagi.",
  },
  postman: {
    context: "Pengujian API",
    description:
      "Klien API untuk memeriksa, menguji, dan memverifikasi endpoint backend selama pengembangan.",
  },
  git: {
    context: "Kontrol Versi",
    description:
      "Sistem kontrol versi untuk pengembangan berbasis branch dan riwayat rilis bertahap.",
  },
  pnpm: {
    context: "Package Manager",
    description:
      "Package manager cepat dan ketat untuk mengelola dependensi workspace dan integritas lockfile.",
  },
  composer: {
    context: "Package Manager PHP",
    description:
      "Manajer dependensi PHP untuk memasang dan mengelola paket Laravel maupun CodeIgniter.",
  },
  laragon: {
    context: "Stack Server Lokal",
    description:
      "Lingkungan pengembangan lokal terisolasi untuk menjalankan layanan PHP, Laravel, Apache/Nginx, dan MySQL di Windows.",
  },
  xampp: {
    context: "Stack Server Lokal",
    description:
      "Bundel lintas platform Apache, MariaDB/MySQL, dan PHP untuk menjalankan proyek web secara lokal.",
  },
  "visual-studio-code": {
    context: "Editor Kode",
    description:
      "Editor kode utama untuk pengembangan TypeScript, PHP, Tailwind CSS, dan alur kerja full-stack.",
  },
  antigravity: {
    context: "IDE Agentik",
    description:
      "Lingkungan kerja pengembangan agentik untuk audit terstruktur, implementasi bertahap, dan verifikasi teknis.",
  },
  chatgpt: {
    context: "Asisten AI",
    description:
      "Platform AI percakapan untuk eksplorasi teknis, diskusi pemecahan masalah, dan penyusunan draf dokumentasi.",
  },
  claude: {
    context: "Asisten AI",
    description:
      "Asisten AI untuk menelaah arsitektur kode, peninjauan refactoring, dan penulisan teknis.",
  },
  "google-gemini": {
    context: "Platform & API AI",
    description:
      "Platform dan API AI multimodal yang menggerakkan asisten streaming Pemandu Pixel di portfolio ini.",
  },
  "google-stitch": {
    context: "Referensi Desain UI",
    description:
      "Alat desain UI berbantuan AI yang menjadi referensi visual utama arah Pixel RPG pada portfolio ini.",
  },
  figma: {
    context: "Prototipe UI/UX",
    description:
      "Alat desain antarmuka kolaboratif untuk wireframing, eksplorasi layout, dan spesifikasi komponen.",
  },
};

export function getExpertiseContent(locale: Locale): {
  allCategoryDescription: string;
  categories: readonly TechCategory[];
} {
  if (locale === "en") {
    return {
      allCategoryDescription: expertiseContent.allCategoryDescription,
      categories: expertiseContent.categories,
    };
  }

  return {
    allCategoryDescription:
      "Seluruh 33 teknologi, lingkungan kerja, dan alat pendukung yang tersusun dalam 9 kategori.",
    categories: expertiseContent.categories.map((category) => {
      const catId = category.id;
      const catIdCopy = EXPERTISE_ID_LABELS[catId];
      return {
        ...category,
        label: catIdCopy.label,
        description: catIdCopy.description,
        technologies: category.technologies.map((tech) => {
          const override = TECH_ID_DESCRIPTIONS[tech.id];
          return override
            ? {
                ...tech,
                context: override.context,
                description: override.description,
              }
            : tech;
        }),
      };
    }),
  };
}

const PROJECTS_ID: Record<
  string,
  Pick<
    ProjectEntry,
    | "subtitle"
    | "category"
    | "role"
    | "status"
    | "objective"
    | "features"
    | "contribution"
    | "projectFocus"
  >
> = {
  "gamevo-store": {
    subtitle: "Platform Top-Up Game Full-Stack",
    category: "Platform Web Full-Stack",
    role: "Proyek Individu — Pengembangan Full-Stack",
    status: "Lingkungan Sandbox · Repositori Tertunda",
    objective:
      "Membangun platform top-up game end-to-end yang mencakup penelusuran katalog game, autentikasi, manajemen pesanan, dan alur pembayaran Midtrans Snap Sandbox.",
    features: [
      "Katalog game & produk top-up",
      "Autentikasi & manajemen pesanan",
      "Alur pembayaran Midtrans Snap Sandbox",
      "Webhook pembayaran & rekonsiliasi status",
      "Alur pemenuhan top-up & pemulihan",
    ],
    contribution:
      "Merancang dan mengimplementasikan frontend Next.js/TypeScript serta backend Laravel/PostgreSQL, termasuk integrasi Midtrans Snap Sandbox dan rekonsiliasi transaksi.",
    projectFocus:
      "Keandalan alur transaksional, rekonsiliasi status webhook, dan pengujian pembayaran khusus Sandbox.",
  },
  "city-library": {
    subtitle: "Aplikasi Manajemen Perpustakaan Berbasis Web",
    category: "Aplikasi Web",
    role: "Proyek Individu — Pengembangan Web Full-Stack",
    status: "Live Deployment",
    objective:
      "Menyediakan pengalaman perpustakaan digital terstruktur untuk menelusuri katalog buku, menjelajahi kategori serta rekomendasi, dan pendaftaran keanggotaan.",
    features: [
      "Perpustakaan digital & katalog buku",
      "Kategori & rekomendasi",
      "Pendaftaran keanggotaan",
      "Pertanyaan yang sering diajukan (FAQ)",
    ],
    contribution:
      "Membangun aplikasi full-stack Laravel dengan persistensi MySQL, template Blade server-rendered, dan interaksi ringan Alpine.js.",
    projectFocus:
      "Penemuan katalog yang terorganisir dan kejelasan web server-rendered.",
  },
  pakelagi: {
    subtitle: "Platform Marketplace Preloved",
    category: "Marketplace Full-Stack",
    role: "Proyek Individu — Pengembangan Full-Stack",
    status: "Live Deployment",
    objective:
      "Membuat marketplace fesyen preloved yang berfokus pada penyajian katalog produk yang rapi dan penelusuran belanja yang mudah.",
    features: [
      "Katalog produk fesyen preloved",
      "Penemuan & penyajian produk",
      "Pengiriman media melalui Cloudinary",
    ],
    contribution:
      "Mengembangkan storefront Next.js dan backend Laravel/MySQL, mengintegrasikan pengelolaan media Cloudinary, serta memverifikasi endpoint API dengan Postman.",
    projectFocus:
      "Penyajian visual produk dan pengiriman frontend-backend yang terpisah.",
  },
  "personal-portfolio": {
    subtitle: "Portfolio Developer Full-Stack Interaktif",
    category: "Portfolio Pixel RPG Interaktif",
    role: "Proyek Individu — Desain & Rekayasa",
    status: "Dalam Pengembangan",
    objective:
      "Menampilkan karya Full-Stack Developer melalui portfolio Pixel RPG interaktif dengan navigasi voxel archipelago, koreografi animasi sadar reduced-motion, dan layout responsif yang aksesibel.",
    features: [
      "Antarmuka Pixel RPG & HUD eksplorasi dunia",
      "Sistem dua tema Midnight Fantasy & Pastel Candy Fantasy",
      "Navigasi Voxel Archipelago & Peta Dunia interaktif",
      "Karakter pixel interaktif & animasi scroll GSAP terarah",
      "Navigasi aksesibel & layout mobile-first responsif",
    ],
    contribution:
      "Arsitektur berkelanjutan, arah visual, antarmuka Pixel RPG dan peta dunia, animasi karakter pixel interaktif, sistem dua tema, serta pengaturan animasi GSAP yang menghormati reduced-motion.",
    projectFocus:
      "Desain interaksi aksesibel, performa rendering bertahap, dan batasan server/client yang bersih.",
  },
};

export function getProjects(locale: Locale): readonly ProjectEntry[] {
  if (locale === "en") return selectedWorksContent.projects;
  return selectedWorksContent.projects.map((project) => {
    const translated = PROJECTS_ID[project.slug];
    return translated ? { ...project, ...translated } : project;
  });
}

export function getJourneyEntries(locale: Locale): readonly JourneyEntry[] {
  if (locale === "en") {
    return journeyContent.entries.map((entry) => {
      if (entry.id === "sqa-internship") {
        return {
          ...entry,
          period: formatPeriodRange(2026, 11, "present", "en"),
        };
      }
      if (entry.id === "maritim-muda-nusantara") {
        return {
          ...entry,
          period: formatPeriodRange(2026, 7, { year: 2026, month: 9 }, "en"),
        };
      }
      return {
        ...entry,
        period: formatPeriodRange(2025, 7, { year: 2026, month: 1 }, "en"),
      };
    });
  }

  return [
    {
      ...journeyContent.entries[0],
      period: formatPeriodRange(2026, 11, "present", "id"),
      status: "QUEST AKTIF",
      description:
        "Pemantauan dan evaluasi kualitas layanan, pemeriksaan kepatuhan SOP, serta pelaporan operasional dalam peran magang yang sedang berjalan.",
      details: [
        "Pemantauan dan evaluasi kualitas layanan",
        "Pemeriksaan kepatuhan SOP",
        "Pencatatan dan dokumentasi temuan",
        "Pelaporan operasional dan rekapitulasi data",
        "Aktivitas audit langsung",
      ],
    },
    {
      ...journeyContent.entries[1],
      period: formatPeriodRange(2026, 7, { year: 2026, month: 9 }, "id"),
      status: "SELESAI",
      description:
        "Berkontribusi dalam pengembangan dan pemeliharaan website BECdex dan MaritimMuda.id, eksplorasi Flutter, serta kolaborasi tim menggunakan Git.",
      details: [
        "Berkontribusi pada pengembangan dan pemeliharaan website",
        "Mengimplementasikan pembaruan UI, konten, dan visual",
        "Mengembangkan fitur edit chat dan komentar untuk BECdex",
        "Bekerja dengan Next.js dan Laravel untuk BECdex",
        "Bekerja dengan CodeIgniter untuk MaritimMuda.id",
        "Mengeksplorasi proyek Flutter yang ada dan berkolaborasi dengan tim pengembang menggunakan Git",
      ],
    },
    {
      ...journeyContent.entries[2],
      period: formatPeriodRange(2025, 7, { year: 2026, month: 1 }, "id"),
      status: "SELESAI",
      description:
        "Berinteraksi langsung dengan 20+ pelanggan sembari mendukung koordinasi tim, operasional, serta standar kualitas dan kebersihan produk.",
      details: [
        "Berinteraksi langsung dengan 20+ pelanggan",
        "Mendukung koordinasi tim dan aktivitas operasional",
        "Menjaga kualitas produk dan standar kebersihan",
      ],
    },
  ];
}

export function getActivityContent(locale: Locale): {
  eyebrow: string;
  title: string;
  entries: readonly MilestoneEntry[];
} {
  if (locale === "en") {
    return {
      eyebrow: activityContent.eyebrow,
      title: activityContent.title,
      entries: [
        {
          ...activityContent.entries[0],
          period: formatPeriodRange(2024, 9, { year: 2025, month: 9 }, "en"),
        },
        {
          ...activityContent.entries[1],
          period: formatMonthYear(2025, 6, "en"),
        },
        activityContent.entries[2],
        {
          ...activityContent.entries[3],
          period: formatMonthYear(2024, 5, "en"),
        },
      ],
    };
  }

  return {
    eyebrow: "Organisasi, Relawan & Akademik",
    title: "Aktivitas",
    entries: [
      {
        ...activityContent.entries[0],
        title: "Staf Keuangan",
        period: formatPeriodRange(2024, 9, { year: 2025, month: 9 }, "id"),
        category: "Organisasi",
        summary:
          "Mengelola iuran keanggotaan 30+ anggota, anggaran operasional, pembelian perlengkapan olahraga, dan pencatatan keuangan.",
        details: [
          "Mengelola iuran keanggotaan untuk 30+ anggota",
          "Mengelola anggaran dan pengeluaran operasional, termasuk pembelian perlengkapan olahraga",
          "Menjaga catatan keuangan yang akurat dan akuntabilitas keuangan",
        ],
      },
      {
        ...activityContent.entries[1],
        title: "Pembicara / Relawan Proyek Akhir Mata Kuliah",
        period: formatMonthYear(2025, 6, "id"),
        category: "Relawan",
        summary:
          "Menyampaikan materi edukasi tentang toleransi beragama dan harmoni sosial melalui aktivitas interaktif.",
        details: [
          "Menyampaikan materi edukasi tentang toleransi beragama dan harmoni sosial",
          "Melibatkan peserta melalui aktivitas interaktif",
          "Mendorong kesadaran akan keberagaman dan hidup berdampingan secara damai",
        ],
      },
      {
        ...activityContent.entries[2],
        title: "Penulis Makalah Riset",
        organization: "Analisis Sentimen Publik IKN di TikTok",
        category: "Riset Akademik",
        summary:
          "Menyusun penelitian analisis sentimen publik terhadap pembangunan Ibu Kota Nusantara (IKN) di TikTok dengan pendekatan analisis data.",
        details: [
          "Judul: Public Sentiment Analysis of the Nusantara Capital City (IKN) Development on TikTok",
          "Menyusun penelitian analisis sentimen publik terhadap pembangunan IKN di TikTok menggunakan pendekatan analisis data",
        ],
        linkLabel: "Baca Jurnal",
      },
      {
        ...activityContent.entries[3],
        title: "Pembicara / Relawan Proyek Akhir Mata Kuliah",
        period: formatMonthYear(2024, 5, "id"),
        category: "Relawan",
        summary:
          "Menyampaikan sesi motivasi penetapan tujuan dan membimbing siswa mengenali potensi diri.",
        details: [
          "Menyampaikan sesi motivasi tentang penetapan tujuan dan meraih cita-cita",
          "Membimbing siswa mengenali potensi diri dan menetapkan target masa depan",
          "Memfasilitasi aktivitas interaktif untuk membangun rasa percaya diri",
        ],
      },
    ],
  };
}

export function getCertificationContent(locale: Locale): {
  eyebrow: string;
  title: string;
  entries: readonly MilestoneEntry[];
} {
  if (locale === "en") {
    return {
      eyebrow: certificationContent.eyebrow,
      title: certificationContent.title,
      entries: [
        {
          ...certificationContent.entries[0],
          period: formatMonthYear(2026, 12, "en"),
        },
        {
          ...certificationContent.entries[1],
          period: formatMonthYear(2025, 9, "en"),
          expiresAt: formatMonthYear(2028, 9, "en"),
        },
        {
          ...certificationContent.entries[2],
          period: formatMonthYear(2025, 9, "en"),
          expiresAt: formatMonthYear(2028, 9, "en"),
        },
      ],
    };
  }

  return {
    eyebrow: "Sertifikasi Terverifikasi",
    title: "Sertifikasi",
    entries: [
      {
        ...certificationContent.entries[0],
        period: formatMonthYear(2026, 12, "id"),
        category: "Sertifikasi Profesional",
        summary:
          "Kredensial resmi IBM untuk membangun alur kerja AI agent.",
        details: [
          "Penerbit: IBM",
          `Diterbitkan: ${formatMonthYear(2026, 12, "id")}`,
          "ID Kredensial: 83ccbcc1-c1d6-429a-9701-18136838e837",
        ],
        linkLabel: "Lihat Kredensial",
      },
      {
        ...certificationContent.entries[1],
        period: formatMonthYear(2025, 9, "id"),
        expiresAt: formatMonthYear(2028, 9, "id"),
        category: "Sertifikasi Profesional",
        summary:
          "Sertifikasi Dicoding Indonesia yang membahas penerapan alur kerja Data Science dengan Microsoft Fabric.",
        details: [
          "Penerbit: Dicoding Indonesia",
          `Diterbitkan: ${formatMonthYear(2025, 9, "id")} · Berlaku hingga: ${formatMonthYear(2028, 9, "id")}`,
          "ID Kredensial: L4PQ9KYD7PO1",
        ],
        linkLabel: "Lihat Kredensial",
      },
      {
        ...certificationContent.entries[2],
        period: formatMonthYear(2025, 9, "id"),
        expiresAt: formatMonthYear(2028, 9, "id"),
        category: "Sertifikasi Profesional",
        summary:
          "Membahas dasar-dasar Kecerdasan Buatan, konsep machine learning, pemrosesan data, dan penerapan AI.",
        details: [
          "Dasar-dasar Kecerdasan Buatan",
          "Konsep machine learning",
          "Pemrosesan data",
          "Penerapan AI dalam kehidupan sehari-hari dan industri",
        ],
        linkLabel: "Lihat Kredensial",
      },
    ],
  };
}

export function getContactContent(locale: Locale) {
  if (locale === "en") return contactContent;
  return {
    ...contactContent,
    sectionIndex: "06 / Kontak",
    eyebrow: "Hubungi Saya",
    headlineLines: ["Mari bangun", "sesuatu yang", "bermakna."] as const,
    supportingCopy:
      "Hubungi melalui email atau terhubung lewat GitHub dan LinkedIn untuk mendiskusikan proyek web full-stack, ide rekayasa perangkat lunak, atau eksperimen kreatif.",
  };
}

const WORLD_LOCATIONS_ID: Record<
  SectionId,
  Pick<WorldLocation, "name" | "sectionLabel" | "description" | "guardians">
> = {
  home: {
    name: "Sky Sanctuary",
    sectionLabel: "Beranda",
    description: "Pulau utama developer dan gerbang masuk dunia.",
    guardians: "Thor",
  },
  about: {
    name: "Lore Village",
    sectionLabel: "Tentang",
    description: "Status pemain, biografi, pendidikan, dan prinsip rekayasa.",
    guardians: "Spider-Man & Iron Man",
  },
  expertise: {
    name: "Arcane Workshop",
    sectionLabel: "Keahlian",
    description: "Inventaris stack teknologi dan inspektor item.",
    guardians: "Deadpool",
  },
  work: {
    name: "Project Archipelago",
    sectionLabel: "Proyek",
    description: "Katalog proyek pilihan dan studi kasus full-stack.",
    guardians: "Thor & Hulk",
  },
  journey: {
    name: "Forest Trail",
    sectionLabel: "Pengalaman",
    description: "Pengalaman profesional dan riwayat perjalanan karier.",
    guardians: "Captain America & Black Panther",
  },
  activity: {
    name: "Lantern Plaza",
    sectionLabel: "Aktivitas",
    description: "Kontribusi organisasi, relawan, dan riset akademik.",
    guardians: "Komunitas & Riset",
  },
  certification: {
    name: "Crystal Archive",
    sectionLabel: "Sertifikasi",
    description: "Sertifikasi terverifikasi dan kredensial pembelajaran.",
    guardians: "Arsip Pengetahuan",
  },
  contact: {
    name: "Warp Portal",
    sectionLabel: "Kontak",
    description: "Kanal komunikasi langsung dan gerbang portal.",
    guardians: "Doctor Strange & Scarlet Witch",
  },
};

export function getWorldLocations(locale: Locale): readonly WorldLocation[] {
  if (locale === "en") return WORLD_LOCATIONS;
  return WORLD_LOCATIONS.map((loc) => ({
    ...loc,
    ...WORLD_LOCATIONS_ID[loc.id],
  }));
}

const QUESTS_ID: Record<
  QuestId,
  Pick<RpgQuest, "title" | "description" | "achievementLabel">
> = {
  "meet-developer": {
    title: "Kenali Developer",
    description: "Temukan Sky Sanctuary dan Lore Village.",
  },
  "skill-explorer": {
    title: "Penjelajah Keahlian",
    description: "Periksa inventaris teknologi di Arcane Workshop.",
  },
  "project-hunter": {
    title: "Pemburu Proyek",
    description: "Jelajahi katalog Project Archipelago.",
  },
  "quest-historian": {
    title: "Sejarawan Quest",
    description: "Telusuri Forest Trail untuk riwayat pengalaman.",
  },
  "activity-enthusiast": {
    title: "Penggiat Aktivitas",
    description: "Jelajahi aktivitas, organisasi, dan riset di Lantern Plaza.",
  },
  "knowledge-keeper": {
    title: "Penjaga Pengetahuan",
    description: "Telusuri sertifikasi dan pencapaian di Crystal Archive.",
  },
  "portal-messenger": {
    title: "Utusan Portal",
    description: "Kunjungi Warp Portal dan temukan jalur kontak yang tersedia.",
  },
  "full-journey": {
    title: "Perjalanan Penuh",
    description: "Temukan seluruh delapan realm di portfolio ini.",
    achievementLabel: "Realm Explorer",
  },
};

export function getRpgQuests(locale: Locale): readonly RpgQuest[] {
  if (locale === "en") return RPG_QUESTS;
  return RPG_QUESTS.map((quest) => ({
    ...quest,
    ...QUESTS_ID[quest.id],
  }));
}

const COLLECTIBLES_ID: Record<
  CollectibleId,
  Pick<HiddenCollectible, "name" | "description" | "hint">
> = {
  "arc-reactor": {
    name: "Arc Reactor",
    description:
      "Inti energi bersih miniatur yang menggerakkan modul UI interaktif.",
    hint: "Periksa kartu Player Status di Lore Village.",
  },
  "spider-token": {
    name: "Spider Token",
    description:
      "Emblem jaring tenun yang tertinggal di tepian Adventurer Biography.",
    hint: "Lihat di dekat header bagian Lore Village.",
  },
  "mjolnir-fragment": {
    name: "Mjolnir Fragment",
    description:
      "Pecahan logam Uru bermuatan petir dari jembatan Archipelago.",
    hint: "Cari di sekitar header Project Archipelago.",
  },
  "infinity-shard": {
    name: "Infinity Shard",
    description:
      "Kristal dimensional bercahaya yang beresonansi di sisi Warp Portal.",
    hint: "Periksa sudut atas panggung Warp Portal.",
  },
};

export function getHiddenCollectibles(
  locale: Locale,
): readonly HiddenCollectible[] {
  if (locale === "en") return HIDDEN_COLLECTIBLES;
  return HIDDEN_COLLECTIBLES.map((item) => ({
    ...item,
    ...COLLECTIBLES_ID[item.id],
  }));
}

export function getArchipelagoRealmNodes(
  locale: Locale,
): readonly ArchipelagoRealmNode[] {
  if (locale === "en") return ARCHIPELAGO_REALM_NODES;
  return ARCHIPELAGO_REALM_NODES.map((node) => ({
    ...node,
    title: WORLD_LOCATIONS_ID[node.sectionId].name,
  }));
}
