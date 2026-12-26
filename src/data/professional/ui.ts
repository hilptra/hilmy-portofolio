import type { Locale, LocaleMetadataMap } from "@/lib/i18n/locale-store";

export interface ProfessionalUiDictionary {
  metadata: {
    title: string;
    description: string;
  };
  navigation: {
    brandInitials: string;
    brandName: string;
    primaryNavAria: string;
    mobileNavAria: string;
    chapterNavAria: string;
    scrollProgressAria: string;
    menuLabel: string;
    closeMenuLabel: string;
    openMenuAria: string;
    closeMenuAria: string;
    languageGroupAria: string;
    switchToEnAria: string;
    switchToIdAria: string;
  };
  modeSwitcher: {
    toRpgLabel: string;
    toRpgAria: string;
    currentModeLabel: string;
  };
  hero: {
    eyebrow: string;
    greeting: string;
    name: string;
    role: string;
    summary: string;
    primaryCta: string;
    secondaryCta: string;
    scrollCue: string;
    photoAlt: string;
    locationLabel: string;
    locationValue: string;
    focusLabel: string;
  };
  about: {
    eyebrow: string;
    title: string;
    profileCardHeading: string;
    roleLabel: string;
    locationLabel: string;
    locationValue: string;
    educationLabel: string;
    focusLabel: string;
    principlesHeading: string;
  };
  skills: {
    eyebrow: string;
    title: string;
    subtitle: string;
    allCategoriesLabel: string;
    filterAriaLabel: string;
    categoriesCountLabel: (categories: number, tools: number) => string;
    relatedProjectsLabel: string;
    selectedToolLabel: string;
    usedInProjectsLabel: string;
    openProjectCta: string;
    workflowToolNote: string;
    clearSelectionLabel: string;
  };
  projects: {
    eyebrow: string;
    title: string;
    subtitle: string;
    featuredBadge: string;
    viewDetails: string;
    visitLive: string;
    viewRepo: string;
    closeModal: string;
    roleLabel: string;
    statusLabel: string;
    objectiveLabel: string;
    featuresLabel: string;
    contributionLabel: string;
    focusLabel: string;
    stackLabel: string;
    caseIndexAria: string;
    scrollHintDesktop: string;
  };
  timeline: {
    eyebrow: string;
    title: string;
    subtitle: string;
    experienceHeading: string;
    educationHeading: string;
    gpaLabel: string;
    showDetails: string;
    hideDetails: string;
  };
  activities: {
    eyebrow: string;
    title: string;
    subtitle: string;
    highlightsLabel: string;
    readPaperLabel: string;
  };
  certifications: {
    eyebrow: string;
    title: string;
    subtitle: string;
    issuerLabel: string;
    issuedLabel: string;
    expiresPrefix: string;
    credentialIdLabel: string;
    skillsLabel: string;
    verifyLabel: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    emailCardLabel: string;
    sendEmail: string;
    copyEmail: string;
    copied: string;
    copyFailed: string;
    channelsHeading: string;
    opensInNewTab: string;
  };
  footer: {
    kicker: string;
    statement: string;
    tagline: string;
    navHeading: string;
    navAria: string;
    socialHeading: string;
    copyrightOwner: string;
    backToTop: string;
  };
}

export const PROFESSIONAL_UI_DICTIONARY: Record<
  Locale,
  ProfessionalUiDictionary
> = {
  en: {
    metadata: {
      title: "Hilmy Putra — Full-Stack Developer",
      description:
        "Portfolio of Hilmy Putra — Information Systems undergraduate and Full-Stack Developer engineering structured web applications across Next.js, React, TypeScript, Laravel, and PostgreSQL/MySQL.",
    },
    navigation: {
      brandInitials: "HP",
      brandName: "Hilmy Putra",
      primaryNavAria: "Professional portfolio primary navigation",
      mobileNavAria: "Professional portfolio mobile navigation",
      chapterNavAria: "Section chapter index",
      scrollProgressAria: "Page scroll progress",
      menuLabel: "Menu",
      closeMenuLabel: "Close",
      openMenuAria: "Open navigation menu",
      closeMenuAria: "Close navigation menu",
      languageGroupAria: "Language switcher",
      switchToEnAria: "Switch language to English",
      switchToIdAria: "Switch language to Indonesian",
    },
    modeSwitcher: {
      toRpgLabel: "Pixel RPG Mode",
      toRpgAria: "Switch to interactive Pixel RPG portfolio mode",
      currentModeLabel: "Professional",
    },
    hero: {
      eyebrow: "Information Systems · Full-Stack Engineering",
      greeting: "Hilmy Putra",
      name: "Hilmy Putra",
      role: "Engineering structured web systems and tactile digital interfaces.",
      summary:
        "Based in East Jakarta. Working across Next.js, React, TypeScript, Laravel, and PostgreSQL/MySQL to deliver clean interfaces, reliable APIs, and maintainable architectures.",
      primaryCta: "Selected Work",
      secondaryCta: "Get in Touch",
      scrollCue: "Scroll to Profile",
      photoAlt: "Portrait of Hilmy Putra",
      locationLabel: "Based in",
      locationValue: "East Jakarta, ID",
      focusLabel: "Discipline",
    },
    about: {
      eyebrow: "Profile",
      title: "About Me",
      profileCardHeading: "Developer Snapshot",
      roleLabel: "Current Role",
      locationLabel: "Location",
      locationValue: "East Jakarta, Indonesia",
      educationLabel: "Education",
      focusLabel: "Primary Focus",
      principlesHeading: "Engineering Principles",
    },
    skills: {
      eyebrow: "Capabilities",
      title: "Technical Skills",
      subtitle:
        "Languages, frameworks, databases, and workflow tools applied across production and learning projects.",
      allCategoriesLabel: "All",
      filterAriaLabel: "Filter technical stack by category",
      categoriesCountLabel: (categories, tools) =>
        `${tools} tools across ${categories} categories`,
      relatedProjectsLabel: "Used in",
      selectedToolLabel: "Selected Stack",
      usedInProjectsLabel: "Connected Works",
      openProjectCta: "Inspect Project",
      workflowToolNote:
        "Core part of daily engineering workflow and local tooling.",
      clearSelectionLabel: "Reset",
    },
    projects: {
      eyebrow: "Portfolio",
      title: "Selected Projects",
      subtitle:
        "End-to-end web applications covering frontend interfaces, backend APIs, and database design.",
      featuredBadge: "Featured",
      viewDetails: "Project Details",
      visitLive: "Live Site",
      viewRepo: "Repository",
      closeModal: "Close",
      roleLabel: "Role",
      statusLabel: "Status",
      objectiveLabel: "Objective",
      featuresLabel: "Key Features",
      contributionLabel: "Contribution",
      focusLabel: "Engineering Focus",
      stackLabel: "Tech Stack",
      caseIndexAria: "Select project chapter",
      scrollHintDesktop: "Scroll or select a chapter to explore",
    },
    timeline: {
      eyebrow: "Background",
      title: "Experience & Education",
      subtitle:
        "Chronological record of internships, operational work, and formal undergraduate study.",
      experienceHeading: "Work Experience",
      educationHeading: "Education",
      gpaLabel: "GPA",
      showDetails: "Show details",
      hideDetails: "Hide details",
    },
    activities: {
      eyebrow: "Community & Research",
      title: "Activities",
      subtitle:
        "Organizational finance, educational volunteering, and academic sentiment analysis research.",
      highlightsLabel: "Key Responsibilities",
      readPaperLabel: "Read Paper",
    },
    certifications: {
      eyebrow: "Credentials",
      title: "Certifications",
      subtitle:
        "Verified training credentials across AI agents, applied data science, and AI fundamentals.",
      issuerLabel: "Issuer",
      issuedLabel: "Issued",
      expiresPrefix: "Expires",
      credentialIdLabel: "Credential ID",
      skillsLabel: "Covered Skills",
      verifyLabel: "Verify Credential",
    },
    contact: {
      eyebrow: "Get in Touch",
      title: "Contact",
      subtitle:
        "Open to discussing full-stack web projects, internship opportunities, and collaborative builds.",
      emailCardLabel: "Direct Email",
      sendEmail: "Send Email",
      copyEmail: "Copy Email",
      copied: "Email copied",
      copyFailed: "Copy failed",
      channelsHeading: "Professional Channels",
      opensInNewTab: "opens in a new tab",
    },
    footer: {
      kicker: "Full-Stack Developer · East Jakarta",
      statement:
        "Engineering clean web architecture from interface to database.",
      tagline: "Full-Stack Developer · East Jakarta, Indonesia",
      navHeading: "Index",
      navAria: "Professional footer navigation",
      socialHeading: "Channels",
      copyrightOwner: "Hilmy Putra",
      backToTop: "Back to top",
    },
  },
  id: {
    metadata: {
      title: "Hilmy Putra — Full-Stack Developer",
      description:
        "Portfolio Hilmy Putra — Mahasiswa Sistem Informasi dan Full-Stack Developer yang merancang aplikasi web terstruktur dengan Next.js, React, TypeScript, Laravel, dan PostgreSQL/MySQL.",
    },
    navigation: {
      brandInitials: "HP",
      brandName: "Hilmy Putra",
      primaryNavAria: "Navigasi utama portfolio profesional",
      mobileNavAria: "Navigasi mobile portfolio profesional",
      chapterNavAria: "Indeks bab halaman",
      scrollProgressAria: "Progres gulir halaman",
      menuLabel: "Menu",
      closeMenuLabel: "Tutup",
      openMenuAria: "Buka menu navigasi",
      closeMenuAria: "Tutup menu navigasi",
      languageGroupAria: "Pengalih bahasa",
      switchToEnAria: "Ubah bahasa ke English",
      switchToIdAria: "Ubah bahasa ke Bahasa Indonesia",
    },
    modeSwitcher: {
      toRpgLabel: "Mode Pixel RPG",
      toRpgAria: "Beralih ke mode portfolio interaktif Pixel RPG",
      currentModeLabel: "Profesional",
    },
    hero: {
      eyebrow: "Sistem Informasi · Rekayasa Full-Stack",
      greeting: "Hilmy Putra",
      name: "Hilmy Putra",
      role: "Membangun sistem web terstruktur dan antarmuka digital yang presisi.",
      summary:
        "Berdomisili di Jakarta Timur. Mengembangkan aplikasi menggunakan Next.js, React, TypeScript, Laravel, dan PostgreSQL/MySQL dengan antarmuka rapi, API andal, serta arsitektur yang mudah dirawat.",
      primaryCta: "Karya Pilihan",
      secondaryCta: "Hubungi Saya",
      scrollCue: "Gulir ke Profil",
      photoAlt: "Foto profil Hilmy Putra",
      locationLabel: "Berdomisili",
      locationValue: "Jakarta Timur, ID",
      focusLabel: "Disiplin",
    },
    about: {
      eyebrow: "Profil",
      title: "Tentang Saya",
      profileCardHeading: "Ringkasan Profil",
      roleLabel: "Peran Saat Ini",
      locationLabel: "Domisili",
      locationValue: "Jakarta Timur, Indonesia",
      educationLabel: "Pendidikan",
      focusLabel: "Fokus Utama",
      principlesHeading: "Prinsip Rekayasa",
    },
    skills: {
      eyebrow: "Kapabilitas",
      title: "Keahlian Teknis",
      subtitle:
        "Bahasa pemrograman, framework, basis data, dan perkakas kerja yang diterapkan pada proyek maupun lingkungan pengembangan.",
      allCategoriesLabel: "Semua",
      filterAriaLabel: "Filter keahlian teknis berdasarkan kategori",
      categoriesCountLabel: (categories, tools) =>
        `${tools} teknologi dalam ${categories} kategori`,
      relatedProjectsLabel: "Digunakan di",
      selectedToolLabel: "Teknologi Terpilih",
      usedInProjectsLabel: "Proyek Terkait",
      openProjectCta: "Lihat Proyek",
      workflowToolNote:
        "Bagian inti dari lingkungan kerja dan alur rekayasa sehari-hari.",
      clearSelectionLabel: "Reset",
    },
    projects: {
      eyebrow: "Portfolio",
      title: "Proyek Pilihan",
      subtitle:
        "Aplikasi web end-to-end mencakup antarmuka frontend, API backend, dan perancangan basis data.",
      featuredBadge: "Unggulan",
      viewDetails: "Detail Proyek",
      visitLive: "Kunjungi Situs",
      viewRepo: "Repositori",
      closeModal: "Tutup",
      roleLabel: "Peran",
      statusLabel: "Status",
      objectiveLabel: "Tujuan",
      featuresLabel: "Fitur Utama",
      contributionLabel: "Kontribusi",
      focusLabel: "Fokus Rekayasa",
      stackLabel: "Teknologi",
      caseIndexAria: "Pilih bab proyek",
      scrollHintDesktop: "Gulir atau pilih bab untuk menelusuri karya",
    },
    timeline: {
      eyebrow: "Latar Belakang",
      title: "Pengalaman & Pendidikan",
      subtitle:
        "Riwayat kronologis pengalaman magang, operasional, dan pendidikan sarjana.",
      experienceHeading: "Pengalaman Kerja",
      educationHeading: "Pendidikan",
      gpaLabel: "IPK",
      showDetails: "Lihat detail",
      hideDetails: "Sembunyikan",
    },
    activities: {
      eyebrow: "Komunitas & Riset",
      title: "Aktivitas",
      subtitle:
        "Kontribusi keuangan organisasi, relawan pendidikan, dan penelitian analisis sentimen akademik.",
      highlightsLabel: "Ringkasan Kontribusi",
      readPaperLabel: "Baca Jurnal",
    },
    certifications: {
      eyebrow: "Kredensial",
      title: "Sertifikasi",
      subtitle:
        "Sertifikasi terverifikasi di bidang AI agent, penerapan data science, dan dasar kecerdasan artifisial.",
      issuerLabel: "Penerbit",
      issuedLabel: "Diterbitkan",
      expiresPrefix: "Berlaku hingga",
      credentialIdLabel: "ID Kredensial",
      skillsLabel: "Keahlian Terkait",
      verifyLabel: "Lihat Kredensial",
    },
    contact: {
      eyebrow: "Terhubung",
      title: "Kontak",
      subtitle:
        "Terbuka untuk berdiskusi mengenai pengembangan web full-stack, peluang magang, maupun kolaborasi proyek.",
      emailCardLabel: "Email Langsung",
      sendEmail: "Kirim Email",
      copyEmail: "Salin Email",
      copied: "Email disalin",
      copyFailed: "Gagal menyalin",
      channelsHeading: "Kanal Profesional",
      opensInNewTab: "dibuka di tab baru",
    },
    footer: {
      kicker: "Full-Stack Developer · Jakarta Timur",
      statement:
        "Merancang arsitektur web yang rapi dari antarmuka hingga basis data.",
      tagline: "Full-Stack Developer · Jakarta Timur, Indonesia",
      navHeading: "Indeks",
      navAria: "Navigasi footer profesional",
      socialHeading: "Kanal",
      copyrightOwner: "Hilmy Putra",
      backToTop: "Kembali ke atas",
    },
  },
};

export const PROFESSIONAL_METADATA: LocaleMetadataMap = {
  en: PROFESSIONAL_UI_DICTIONARY.en.metadata,
  id: PROFESSIONAL_UI_DICTIONARY.id.metadata,
};

export function getProfessionalUi(locale: Locale): ProfessionalUiDictionary {
  return PROFESSIONAL_UI_DICTIONARY[locale];
}
