import type { Locale } from "@/lib/i18n/locale-store";

export interface UiDictionary {
  common: {
    skipToContent: string;
    close: string;
    previous: string;
    next: string;
    inspectDetails: string;
    visitWebsite: string;
    viewPaper: string;
    viewCredential: string;
    opensInNewTab: string;
    backToTop: string;
    backToTopBadge: string;
  };
  header: {
    primaryNavAria: string;
    mobileNavAria: string;
    worldMapDesktop: string;
    worldMapMobile: string;
    openMenuAria: string;
    closeMenuAria: string;
    languageGroupAria: string;
    switchToEnAria: string;
    switchToIdAria: string;
    themeGroupAria: string;
    themeDark: string;
    themePink: string;
    switchToDarkAria: string;
    switchToPinkAria: string;
    proModeDesktop: string;
    proModeMobile: string;
    switchToProAria: string;
    worldMapButtonAria: (discovered: number, total: number) => string;
    navLabels: {
      home: string;
      about: string;
      expertise: string;
      work: string;
      journey: string;
      activity: string;
      certification: string;
      contact: string;
    };
  };
  hero: {
    eyebrowGreeting: string;
    subtitle: string;
    subtitleRoles: readonly string[];
    description: string;
    exploreProjects: string;
    getInTouch: string;
    linksLabel: string;
    heroSpritesBtn: string;
    motionOn: string;
    motionOff: string;
    spriteModalSubtitle: string;
    spriteModalTitle: string;
    closeSpriteModalAria: string;
    spriteStateTablistAria: string;
  };
  about: {
    sectionTitle: string;
    playerTag: string;
    tapToTalk: string;
    tapToTalkAria: (line: string) => string;
    rolePrefix: string;
    educationHeading: string;
    biographyLabel: string;
    engineeringFocusLabel: string;
    ironManAria: string;
    profile: {
      sheetLabel: string;
      classLabel: string;
      statusLabel: string;
      statusValue: string;
      shortBio: string;
      attributesHeading: string;
      attributesBasis: string;
      equippedHeading: string;
      inspectHint: string;
      verifiedInLabel: string;
      toolsVerified: (count: number) => string;
      attrFrontend: string;
      attrBackend: string;
      attrDatabase: string;
      attrUiUx: string;
      attrProblemSolving: string;
      slotPrimary: string;
      slotFramework: string;
      slotInterface: string;
      slotStyling: string;
      slotBackend: string;
      slotServer: string;
      slotDatabase: string;
      slotGraphics: string;
      slotMotion: string;
    };
  };
  expertise: {
    sectionTitle: string;
    categoryTablistAria: string;
    allGear: (count: number) => string;
    itemInspectorLabel: string;
    selectedDetailsAria: string;
    rolePrefix: string;
    usedInProjects: string;
    deadpoolAria: string;
    deadpoolHover: string;
    deadpoolSpecial: string;
    deadpoolScrollBubble: string;
    deadpoolDefaultQuip: string;
    deadpoolInspectQuip: (techName: string) => string;
    deadpoolQuips: readonly string[];
  };
  projects: {
    sectionTitle: string;
    featuredBadge: string;
    paginationAria: string;
    pageStatus: (current: number, total: number) => string;
    inspectCardAria: (title: string, category: string) => string;
    visitWebsiteAria: (title: string) => string;
    closeModalAria: string;
    roleLabel: string;
    statusLabel: string;
    objectiveLabel: string;
    featuresLabel: string;
    contributionLabel: string;
    technologiesLabel: string;
    visitLiveSite: string;
    viewRepository: string;
    previewAlt: (title: string) => string;
  };
  journey: {
    sectionTitle: string;
    trailBadge: string;
    inspectLog: string;
    hideLog: string;
    activeQuestBadge: string;
    completedBadge: string;
  };
  milestones: {
    activityPrefix: string;
    certificationPrefix: string;
    inspectCardAria: (title: string, org: string) => string;
    openLinkAria: (label: string, title: string) => string;
    closeModalAria: string;
    issuerLabel: string;
    issuedLabel: string;
    expiresPrefix: string;
    credentialIdLabel: string;
    summaryLabel: string;
    skillsLabel: string;
    verifiedDetailsLabel: string;
  };
  sectionHeroes: {
    antmanAria: string;
    antmanHover: string;
    antmanSpecial: string;
    waspAria: string;
    waspHover: string;
    waspSpecial: string;
    visionAria: string;
    visionHover: string;
    visionSpecial: string;
    lokiAria: string;
    lokiHover: string;
    lokiSpecial: string;
  };
  contact: {
    sectionTitle: string;
    emailLabel: string;
    startConversation: string;
    openingPortal: string;
    copyEmail: string;
    copied: string;
    copyFailed: string;
    copiedStatus: string;
    copyFailedStatus: string;
    sendEmailAria: (email: string) => string;
    copyEmailAria: (email: string, isCopied: boolean) => string;
    channelAria: (label: string, value: string, external: boolean) => string;
  };
  footer: {
    identityLine: string;
    navAria: string;
    verifiedChannels: string;
    emailLabel: string;
    emailAria: (email: string) => string;
    channelAria: (label: string) => string;
  };
  rpg: {
    atlasLabel: (discovered: number, total: number) => string;
    worldMapTitle: string;
    closeWorldMap: string;
    closeWorldMapAria: string;
    experienceLabel: string;
    xpProgressAria: string;
    realmExplorerUnlocked: string;
    realmExplorerLocked: string;
    voxelArchipelagoHeading: string;
    selectIslandPrompt: (total: number) => string;
    activeQuestsHeading: (completed: number, total: number) => string;
    rewardBadgePrefix: string;
    donePrefix: string;
    artifactCollectionHeading: string;
    collectedCount: (collected: number, total: number) => string;
    collectibleXp: (xp: number, max: number) => string;
    discoveredStatus: string;
    lockedStatus: string;
    savedLocally: string;
    resetProgress: string;
    resetConfirmPrompt: string;
    resetConfirmYes: string;
    resetConfirmCancel: string;
    toastArtifactTitle: string;
    toastAchievementTitle: string;
    toastQuestTitle: string;
    dismissToastAria: (title: string) => string;
    collectArtifactAria: (name: string, xp: number) => string;
    collectArtifactTitle: (name: string, xp: number) => string;
    zoneAria: (code: string, title: string, discovered: boolean) => string;
    currentLocationBadge: string;
    currentRealmPrefix: string;
    enteringRealmLabel: string;
    realmGuardiansLabel: string;
    selectedRealmHeading: string;
    warpToRealm: string;
    openWorldMapShort: string;
    closeLandmarkAria: string;
    landmarkAria: (code: string, name: string) => string;
    realmPositionAria: (code: string, name: string) => string;
  };
  assistant: {
    triggerAria: string;
    triggerBadge: string;
    dialogTitle: string;
    dialogSubtitle: string;
    closeAria: string;
    minimizeAria: string;
    statusReady: string;
    statusThinking: string;
    statusStreaming: string;
    initialGreeting: string;
    suggestedHeading: string;
    suggestedPrompts: readonly {
      readonly id: string;
      readonly category: string;
      readonly prompt: string;
    }[];
    inputLabel: string;
    inputPlaceholder: string;
    sendLabel: string;
    stopLabel: string;
    retryLabel: string;
    jumpToLatest: string;
    thinkingLabel: string;
    completedAnnouncement: string;
    sessionNotice: string;
    userLabel: string;
    npcLabel: string;
    errorBadRequest: string;
    errorRateLimit: (retryAfterSec?: number) => string;
    errorUnavailable: string;
    errorTimeout: string;
    errorServer: string;
    errorNetwork: string;
    errorEmptyStream: string;
    errorInterrupted: string;
    errorTruncated: string;
    translatingNotice: string;
    translationError: string;
    retryTranslateLabel: string;
  };
}

export const UI_DICTIONARY: Record<Locale, UiDictionary> = {
  en: {
    common: {
      skipToContent: "Skip to content",
      close: "Close",
      previous: "Previous",
      next: "Next",
      inspectDetails: "Inspect Details",
      visitWebsite: "Visit Website",
      viewPaper: "Read Paper",
      viewCredential: "View Credential",
      opensInNewTab: "opens in a new tab",
      backToTop: "Back to top",
      backToTopBadge: "BACK TO TOP ↑",
    },
    header: {
      primaryNavAria: "Primary world navigation",
      mobileNavAria: "Mobile world navigation",
      worldMapDesktop: "WORLD MAP",
      worldMapMobile: "MAP",
      openMenuAria: "Open navigation menu",
      closeMenuAria: "Close navigation menu",
      languageGroupAria: "Language switcher",
      switchToEnAria: "Switch language to English",
      switchToIdAria: "Switch language to Indonesian",
      themeGroupAria: "Theme switcher",
      themeDark: "Dark",
      themePink: "Pink",
      switchToDarkAria: "Switch to Dark Pixel RPG theme",
      switchToPinkAria: "Switch to Pink Light theme",
      proModeDesktop: "Pro Mode",
      proModeMobile: "Professional Mode",
      switchToProAria: "Switch to Professional portfolio mode",
      worldMapButtonAria: (discovered, total) =>
        `Open World Map (${discovered} of ${total} realms discovered)`,
      navLabels: {
        home: "Home",
        about: "About",
        expertise: "Stack",
        work: "Projects",
        journey: "Journey",
        activity: "Activity",
        certification: "Certification",
        contact: "Contact",
      },
    },
    hero: {
      eyebrowGreeting: "Hi, I'm Hilmy Putra",
      subtitle: "Information Systems Student & Full-Stack Developer",
      subtitleRoles: [
        "Information Systems Student & Full-Stack Developer",
        "Full-Stack Web & API Developer",
        "Next.js & Laravel Developer",
      ],
      description:
        "Building structured, maintainable web applications across frontend interfaces, backend APIs, and relational databases with thoughtful interaction design.",
      exploreProjects: "Explore Projects",
      getInTouch: "Get in Touch",
      linksLabel: "LINKS:",
      heroSpritesBtn: "Hero Sprites",
      motionOn: "Motion: On",
      motionOff: "Motion: Off",
      spriteModalSubtitle: "16-BIT FAN-ART SPRITE SYSTEM",
      spriteModalTitle: "Superhero Sprites & Animation States",
      closeSpriteModalAria: "Close sprite sheet",
      spriteStateTablistAria: "Sprite animation state",
    },
    about: {
      sectionTitle: "Player Status & Lore",
      playerTag: "PLAYER_01",
      tapToTalk: "Tap to Talk",
      tapToTalkAria: (line) => `Tap to talk to Hilmy Putra — ${line}`,
      rolePrefix: "Role:",
      educationHeading: "EDUCATION",
      biographyLabel: "ADVENTURER BIOGRAPHY",
      engineeringFocusLabel: "ENGINEERING FOCUS",
      ironManAria: "Iron Man hovering companion — click to interact",
      profile: {
        sheetLabel: "CHARACTER PROFILE",
        classLabel: "CLASS",
        statusLabel: "STATUS",
        statusValue: "Information Systems Student · Active Builder",
        shortBio:
          "Building full-stack web applications with strict TypeScript, Laravel APIs, and relational databases.",
        attributesHeading: "CHARACTER ATTRIBUTES",
        attributesBasis: "Count reflects verified tools in stack",
        equippedHeading: "EQUIPPED TECHNOLOGY",
        inspectHint: "Hover, focus, or tap any attribute or item to inspect",
        verifiedInLabel: "VERIFIED IN",
        toolsVerified: (count) => `${count} verified`,
        attrFrontend: "Frontend Development",
        attrBackend: "Backend Development",
        attrDatabase: "Database & Data Management",
        attrUiUx: "UI/UX & Interface Implementation",
        attrProblemSolving: "Problem Solving",
        slotPrimary: "PRIMARY",
        slotFramework: "FRAMEWORK",
        slotInterface: "UI CORE",
        slotStyling: "STYLING",
        slotBackend: "BACKEND",
        slotServer: "SERVER",
        slotDatabase: "DATA VAULT",
        slotGraphics: "3D ENGINE",
        slotMotion: "MOTION",
      },
    },
    expertise: {
      sectionTitle: "Developer Inventory",
      categoryTablistAria: "Skill categories",
      allGear: (count) => `All Gear (${count})`,
      itemInspectorLabel: "ITEM INSPECTOR",
      selectedDetailsAria: "Selected technology details",
      rolePrefix: "Role:",
      usedInProjects: "USED IN VERIFIED PROJECTS",
      deadpoolAria:
        "Deadpool lounging on the Item Inspector — click for a katana dance and quip",
      deadpoolHover: "HEY YOU!",
      deadpoolSpecial: "KATANA TIME!",
      deadpoolScrollBubble: "CHECK THIS STACK!",
      deadpoolDefaultQuip: '"Oh, TypeScript? Love the strict types!"',
      deadpoolInspectQuip: (techName) =>
        `"Inspecting ${techName}? Solid choice!"`,
      deadpoolQuips: [
        '"Nice stack! Needs more tacos though."',
        '"Zero runtime surprises? I respect that."',
        '"4th wall check: you\'re doing great!"',
        '"Ooh, shiny developer inventory!"',
      ],
    },
    projects: {
      sectionTitle: "Selected Project Regions",
      featuredBadge: "FEATURED",
      paginationAria: "Project catalog pagination",
      pageStatus: (current, total) => `Page ${current} / ${total}`,
      inspectCardAria: (title, category) => `Inspect ${title} (${category})`,
      visitWebsiteAria: (title) =>
        `Visit ${title} website (opens in a new tab)`,
      closeModalAria: "Close project details",
      roleLabel: "Role",
      statusLabel: "Status",
      objectiveLabel: "Objective",
      featuresLabel: "Verified Scope & Features",
      contributionLabel: "Contribution",
      technologiesLabel: "Technologies",
      visitLiveSite: "Visit Live Site",
      viewRepository: "View Repository",
      previewAlt: (title) => `${title} web preview`,
    },
    journey: {
      sectionTitle: "Quest History",
      trailBadge: "TRAIL MILESTONES",
      inspectLog: "Inspect Log",
      hideLog: "Hide Log",
      activeQuestBadge: "ACTIVE QUEST",
      completedBadge: "COMPLETED",
    },
    milestones: {
      activityPrefix: "ACTIVITY",
      certificationPrefix: "RECORD",
      inspectCardAria: (title, org) => `Inspect ${title} (${org})`,
      openLinkAria: (label, title) =>
        `${label} for ${title} (opens in a new tab)`,
      closeModalAria: "Close details",
      issuerLabel: "Issuer",
      issuedLabel: "Issued",
      expiresPrefix: "Expires",
      credentialIdLabel: "Credential ID",
      summaryLabel: "Summary",
      skillsLabel: "Skills",
      verifiedDetailsLabel: "Verified Details",
    },
    sectionHeroes: {
      antmanAria: "Ant-Man — click or press Enter to trigger Quantum Shift",
      antmanHover: "READY TO SHRINK!",
      antmanSpecial: "QUANTUM SHIFT!",
      waspAria: "Wasp — click or press Enter to trigger Wing Blast",
      waspHover: "WINGS CHARGED!",
      waspSpecial: "WING BLAST!",
      visionAria: "Vision — click or press Enter to trigger Mind Stone Beam",
      visionHover: "STONE CALIBRATED",
      visionSpecial: "MIND STONE BEAM!",
      lokiAria: "Loki — click or press Enter to trigger Illusion Trick",
      lokiHover: "MISCHIEF AWAITS",
      lokiSpecial: "ILLUSION TRICK!",
    },
    contact: {
      sectionTitle: "Have a project in mind?",
      emailLabel: "EMAIL",
      startConversation: "Start a Conversation",
      openingPortal: "Opening Portal...",
      copyEmail: "Copy Email",
      copied: "Copied",
      copyFailed: "Copy Failed",
      copiedStatus: "Copied to clipboard.",
      copyFailedStatus: "Clipboard unavailable — please copy the address.",
      sendEmailAria: (email) => `Send email to ${email}`,
      copyEmailAria: (email, isCopied) =>
        isCopied
          ? `${email} copied to clipboard`
          : `Copy email address ${email}`,
      channelAria: (label, value, external) =>
        `${label}: ${value}${external ? " (opens in a new tab)" : ""}`,
    },
    footer: {
      identityLine:
        "Full-Stack Developer · Web Development & Mobile App Exploration",
      navAria: "Footer sections",
      verifiedChannels: "VERIFIED CHANNELS",
      emailLabel: "Email",
      emailAria: (email) => `Email ${email}`,
      channelAria: (label) => `${label} (opens in a new tab)`,
    },
    rpg: {
      atlasLabel: (discovered, total) =>
        `EXPLORATION ATLAS // ${discovered}/${total} REALMS`,
      worldMapTitle: "World Map & Quest Log",
      closeWorldMap: "CLOSE ×",
      closeWorldMapAria: "Close World Map modal",
      experienceLabel: "EXPERIENCE",
      xpProgressAria: "Exploration XP progress",
      realmExplorerUnlocked: "★ REALM EXPLORER UNLOCKED",
      realmExplorerLocked: "BADGE: REALM EXPLORER (LOCKED)",
      voxelArchipelagoHeading: "Voxel Archipelago",
      selectIslandPrompt: (total) => `Select an island (01–0${total})`,
      activeQuestsHeading: (completed, total) =>
        `Active Quests (${completed}/${total})`,
      rewardBadgePrefix: "Reward Badge:",
      donePrefix: "DONE",
      artifactCollectionHeading: "ARTIFACT COLLECTION",
      collectedCount: (collected, total) =>
        `COLLECTED: ${collected} / ${total}`,
      collectibleXp: (xp, max) => `COLLECTIBLE XP: ${xp} / ${max}`,
      discoveredStatus: "DISCOVERED",
      lockedStatus: "LOCKED",
      savedLocally: "Progress saved locally in browser",
      resetProgress: "Reset Progress",
      resetConfirmPrompt: "Reset all exploration progress?",
      resetConfirmYes: "Yes, Reset",
      resetConfirmCancel: "Cancel",
      toastArtifactTitle: "ARTIFACT DISCOVERED!",
      toastAchievementTitle: "ACHIEVEMENT UNLOCKED!",
      toastQuestTitle: "QUEST COMPLETE!",
      dismissToastAria: (title) => `Dismiss ${title} notification`,
      collectArtifactAria: (name, xp) =>
        `Collect hidden artifact: ${name} (+${xp} XP)`,
      collectArtifactTitle: (name, xp) => `${name} (+${xp} XP)`,
      zoneAria: (code, title, discovered) =>
        `Zone ${code}: ${title} — ${discovered ? "Discovered" : "Undiscovered"}`,
      currentLocationBadge: "HERE",
      currentRealmPrefix: "REALM",
      enteringRealmLabel: "ENTERING REALM",
      realmGuardiansLabel: "GUARDIANS",
      selectedRealmHeading: "SELECTED REALM",
      warpToRealm: "Warp to Realm →",
      openWorldMapShort: "World Map",
      closeLandmarkAria: "Close landmark details",
      landmarkAria: (code, name) =>
        `Realm ${code}: ${name} — inspect landmark details`,
      realmPositionAria: (code, name) =>
        `Current realm ${code}: ${name} — open World Map`,
    },
    assistant: {
      triggerAria: "Open Pixel Guide AI Companion chat",
      triggerBadge: "ASK PIXEL",
      dialogTitle: "PIXEL GUIDE",
      dialogSubtitle: "Portfolio AI Companion",
      closeAria: "Close AI Companion panel",
      minimizeAria: "Minimize AI Companion panel",
      statusReady: "Online",
      statusThinking: "Thinking...",
      statusStreaming: "Streaming...",
      initialGreeting:
        "Greetings, adventurer! I am Pixel Guide, Hilmy's portfolio companion. Ask me about his projects, tech stack, experience, or certifications.",
      suggestedHeading: "SUGGESTED QUESTS",
      suggestedPrompts: [
        {
          id: "about",
          category: "About",
          prompt: "Who is Hilmy Putra?",
        },
        {
          id: "skills",
          category: "Skills",
          prompt: "What technologies does Hilmy use?",
        },
        {
          id: "projects",
          category: "Projects",
          prompt: "Tell me about Gamevo Store.",
        },
        {
          id: "experience",
          category: "Experience",
          prompt: "What is Hilmy's professional experience?",
        },
      ],
      inputLabel: "Ask Pixel Guide a question",
      inputPlaceholder: "Ask about projects, skills, or experience...",
      sendLabel: "Send",
      stopLabel: "Stop",
      retryLabel: "Retry",
      jumpToLatest: "Latest ↓",
      thinkingLabel: "Pixel Guide is thinking...",
      completedAnnouncement: "Pixel Guide finished responding.",
      sessionNotice: "Chat is not saved after the session ends.",
      userLabel: "YOU",
      npcLabel: "PIXEL GUIDE",
      errorBadRequest:
        "That message could not be processed. Please check your input and try again.",
      errorRateLimit: (retryAfterSec) =>
        retryAfterSec
          ? `Rate limit reached. Please wait ${retryAfterSec}s before asking again.`
          : "Rate limit reached. Please wait a moment before asking again.",
      errorUnavailable:
        "Pixel Guide is temporarily unavailable. Please try again later.",
      errorTimeout:
        "The response took too long and timed out. Please try a shorter question.",
      errorServer: "Something went wrong on the server. Please try again.",
      errorNetwork:
        "Connection interrupted. Please check your network and try again.",
      errorEmptyStream:
        "No response was received from Pixel Guide. Please try again.",
      errorInterrupted:
        "Response stream was interrupted before finishing. Please try again.",
      errorTruncated:
        "Pixel Guide's reply was cut short before finishing. Please try again or ask a more specific question.",
      translatingNotice: "Translating conversation...",
      translationError:
        "Could not translate earlier messages. Showing original text.",
      retryTranslateLabel: "Retry translation",
    },
  },
  id: {
    common: {
      skipToContent: "Langsung ke konten",
      close: "Tutup",
      previous: "Sebelumnya",
      next: "Berikutnya",
      inspectDetails: "Lihat Detail",
      visitWebsite: "Buka Website",
      viewPaper: "Baca Jurnal",
      viewCredential: "Lihat Kredensial",
      opensInNewTab: "dibuka di tab baru",
      backToTop: "Kembali ke atas",
      backToTopBadge: "KE ATAS ↑",
    },
    header: {
      primaryNavAria: "Navigasi dunia utama",
      mobileNavAria: "Navigasi dunia mobile",
      worldMapDesktop: "PETA DUNIA",
      worldMapMobile: "PETA",
      openMenuAria: "Buka menu navigasi",
      closeMenuAria: "Tutup menu navigasi",
      languageGroupAria: "Pengalih bahasa",
      switchToEnAria: "Ubah bahasa ke English",
      switchToIdAria: "Ubah bahasa ke Bahasa Indonesia",
      themeGroupAria: "Pengalih tema",
      themeDark: "Gelap",
      themePink: "Pink",
      switchToDarkAria: "Ganti ke tema Dark Pixel RPG",
      switchToPinkAria: "Ganti ke tema Pink Light",
      proModeDesktop: "Mode Pro",
      proModeMobile: "Mode Profesional",
      switchToProAria: "Beralih ke mode portfolio Profesional",
      worldMapButtonAria: (discovered, total) =>
        `Buka Peta Dunia (${discovered} dari ${total} realm ditemukan)`,
      navLabels: {
        home: "Beranda",
        about: "Tentang",
        expertise: "Keahlian",
        work: "Proyek",
        journey: "Pengalaman",
        activity: "Aktivitas",
        certification: "Sertifikasi",
        contact: "Kontak",
      },
    },
    hero: {
      eyebrowGreeting: "Halo, saya Hilmy Putra",
      subtitle: "Mahasiswa Sistem Informasi & Full-Stack Developer",
      subtitleRoles: [
        "Mahasiswa Sistem Informasi & Full-Stack Developer",
        "Pengembang Web & API Full-Stack",
        "Next.js & Laravel Developer",
      ],
      description:
        "Membangun aplikasi web yang terstruktur dan mudah dirawat di sisi antarmuka frontend, backend API, dan basis data relasional dengan desain interaksi yang matang.",
      exploreProjects: "Jelajahi Proyek",
      getInTouch: "Hubungi Saya",
      linksLabel: "TAUTAN:",
      heroSpritesBtn: "Sprite Hero",
      motionOn: "Gerak: Aktif",
      motionOff: "Gerak: Nonaktif",
      spriteModalSubtitle: "SISTEM SPRITE FAN-ART 16-BIT",
      spriteModalTitle: "Sprite Superhero & State Animasi",
      closeSpriteModalAria: "Tutup daftar sprite",
      spriteStateTablistAria: "State animasi sprite",
    },
    about: {
      sectionTitle: "Status Pemain & Profil",
      playerTag: "PLAYER_01",
      tapToTalk: "Ketuk untuk Bicara",
      tapToTalkAria: (line) => `Ketuk untuk berbicara dengan Hilmy Putra — ${line}`,
      rolePrefix: "Peran:",
      educationHeading: "PENDIDIKAN",
      biographyLabel: "BIOGRAFI PETUALANG",
      engineeringFocusLabel: "FOKUS REKAYASA",
      ironManAria: "Pendamping melayang Iron Man — klik untuk berinteraksi",
      profile: {
        sheetLabel: "PROFIL KARAKTER",
        classLabel: "KELAS",
        statusLabel: "STATUS",
        statusValue: "Mahasiswa Sistem Informasi · Aktif Membangun",
        shortBio:
          "Membangun aplikasi web full-stack dengan TypeScript ketat, API Laravel, dan basis data relasional.",
        attributesHeading: "ATRIBUT KARAKTER",
        attributesBasis: "Jumlah merujuk pada teknologi terverifikasi di stack",
        equippedHeading: "TEKNOLOGI TERPASANG",
        inspectHint: "Arahkan, fokuskan, atau ketuk atribut/item untuk detail",
        verifiedInLabel: "TERVERIFIKASI DI",
        toolsVerified: (count) => `${count} terverifikasi`,
        attrFrontend: "Frontend Development",
        attrBackend: "Backend Development",
        attrDatabase: "Database & Data Management",
        attrUiUx: "UI/UX & Interface Implementation",
        attrProblemSolving: "Problem Solving",
        slotPrimary: "UTAMA",
        slotFramework: "FRAMEWORK",
        slotInterface: "INTI UI",
        slotStyling: "STYLING",
        slotBackend: "BACKEND",
        slotServer: "SERVER",
        slotDatabase: "BASIS DATA",
        slotGraphics: "MESIN 3D",
        slotMotion: "GERAK",
      },
    },
    expertise: {
      sectionTitle: "Inventaris Developer",
      categoryTablistAria: "Kategori keahlian",
      allGear: (count) => `Semua (${count})`,
      itemInspectorLabel: "INSPEKTOR ITEM",
      selectedDetailsAria: "Detail teknologi terpilih",
      rolePrefix: "Peran:",
      usedInProjects: "DIGUNAKAN DI PROYEK TERVERIFIKASI",
      deadpoolAria:
        "Deadpool bersantai di Inspektor Item — klik untuk aksi katana dan komentar",
      deadpoolHover: "HEI KAMU!",
      deadpoolSpecial: "WAKTUNYA KATANA!",
      deadpoolScrollBubble: "CEK STACK INI!",
      deadpoolDefaultQuip: '"Oh, TypeScript? Suka banget sama strict types!"',
      deadpoolInspectQuip: (techName) =>
        `"Sedang cek ${techName}? Pilihan mantap!"`,
      deadpoolQuips: [
        '"Stack-nya keren! Kurang taco aja nih."',
        '"Minim kejutan saat runtime? Keren."',
        '"Cek tembok ke-4: progres kamu mantap!"',
        '"Wah, inventaris developer yang berkilau!"',
      ],
    },
    projects: {
      sectionTitle: "Wilayah Proyek Pilihan",
      featuredBadge: "UNGGULAN",
      paginationAria: "Paginasi katalog proyek",
      pageStatus: (current, total) => `Halaman ${current} / ${total}`,
      inspectCardAria: (title, category) =>
        `Lihat detail ${title} (${category})`,
      visitWebsiteAria: (title) =>
        `Buka website ${title} (dibuka di tab baru)`,
      closeModalAria: "Tutup detail proyek",
      roleLabel: "Peran",
      statusLabel: "Status",
      objectiveLabel: "Tujuan",
      featuresLabel: "Cakupan & Fitur Terverifikasi",
      contributionLabel: "Kontribusi",
      technologiesLabel: "Teknologi",
      visitLiveSite: "Kunjungi Situs",
      viewRepository: "Lihat Repositori",
      previewAlt: (title) => `Pratinjau web ${title}`,
    },
    journey: {
      sectionTitle: "Riwayat Quest",
      trailBadge: "TONGGAK PERJALANAN",
      inspectLog: "Lihat Log",
      hideLog: "Tutup Log",
      activeQuestBadge: "QUEST AKTIF",
      completedBadge: "SELESAI",
    },
    milestones: {
      activityPrefix: "AKTIVITAS",
      certificationPrefix: "REKAMAN",
      inspectCardAria: (title, org) => `Lihat detail ${title} (${org})`,
      openLinkAria: (label, title) =>
        `${label} untuk ${title} (dibuka di tab baru)`,
      closeModalAria: "Tutup detail",
      issuerLabel: "Penerbit",
      issuedLabel: "Diterbitkan",
      expiresPrefix: "Berlaku hingga",
      credentialIdLabel: "ID Kredensial",
      summaryLabel: "Ringkasan",
      skillsLabel: "Keahlian",
      verifiedDetailsLabel: "Detail Terverifikasi",
    },
    sectionHeroes: {
      antmanAria: "Ant-Man — klik atau tekan Enter untuk mengaktifkan Quantum Shift",
      antmanHover: "SIAP MENGECIL!",
      antmanSpecial: "QUANTUM SHIFT!",
      waspAria: "Wasp — klik atau tekan Enter untuk mengaktifkan Wing Blast",
      waspHover: "SAYAP SIAP!",
      waspSpecial: "WING BLAST!",
      visionAria: "Vision — klik atau tekan Enter untuk mengaktifkan Mind Stone Beam",
      visionHover: "BATU TERKALIBRASI",
      visionSpecial: "MIND STONE BEAM!",
      lokiAria: "Loki — klik atau tekan Enter untuk mengaktifkan Illusion Trick",
      lokiHover: "TIPUAN MENANTI",
      lokiSpecial: "ILLUSION TRICK!",
    },
    contact: {
      sectionTitle: "Punya proyek untuk dibahas?",
      emailLabel: "EMAIL",
      startConversation: "Mulai Percakapan",
      openingPortal: "Membuka Portal...",
      copyEmail: "Salin Email",
      copied: "Tersalin",
      copyFailed: "Gagal Menyalin",
      copiedStatus: "Alamat email disalin ke papan klip.",
      copyFailedStatus: "Papan klip tidak tersedia — silakan salin manual.",
      sendEmailAria: (email) => `Kirim email ke ${email}`,
      copyEmailAria: (email, isCopied) =>
        isCopied
          ? `${email} telah disalin ke papan klip`
          : `Salin alamat email ${email}`,
      channelAria: (label, value, external) =>
        `${label}: ${value}${external ? " (dibuka di tab baru)" : ""}`,
    },
    footer: {
      identityLine:
        "Full-Stack Developer · Pengembangan Web & Eksplorasi Aplikasi Mobile",
      navAria: "Navigasi bagian footer",
      verifiedChannels: "KANAL TERVERIFIKASI",
      emailLabel: "Email",
      emailAria: (email) => `Kirim email ke ${email}`,
      channelAria: (label) => `${label} (dibuka di tab baru)`,
    },
    rpg: {
      atlasLabel: (discovered, total) =>
        `ATLAS EKSPLORASI // ${discovered}/${total} REALM`,
      worldMapTitle: "Peta Dunia & Log Quest",
      closeWorldMap: "TUTUP ×",
      closeWorldMapAria: "Tutup modal Peta Dunia",
      experienceLabel: "PENGALAMAN",
      xpProgressAria: "Progres XP eksplorasi",
      realmExplorerUnlocked: "★ REALM EXPLORER TERBUKA",
      realmExplorerLocked: "LENCANA: REALM EXPLORER (TERKUNCI)",
      voxelArchipelagoHeading: "Kepulauan Voxel",
      selectIslandPrompt: (total) => `Pilih pulau (01–0${total})`,
      activeQuestsHeading: (completed, total) =>
        `Quest Aktif (${completed}/${total})`,
      rewardBadgePrefix: "Hadiah Lencana:",
      donePrefix: "SELESAI",
      artifactCollectionHeading: "KOLEKSI ARTEFAK",
      collectedCount: (collected, total) =>
        `TERKUMPUL: ${collected} / ${total}`,
      collectibleXp: (xp, max) => `XP ARTEFAK: ${xp} / ${max}`,
      discoveredStatus: "DITEMUKAN",
      lockedStatus: "TERKUNCI",
      savedLocally: "Progres tersimpan lokal di browser",
      resetProgress: "Reset Progres",
      resetConfirmPrompt: "Reset seluruh progres eksplorasi?",
      resetConfirmYes: "Ya, Reset",
      resetConfirmCancel: "Batal",
      toastArtifactTitle: "ARTEFAK DITEMUKAN!",
      toastAchievementTitle: "PENCAPAIAN TERBUKA!",
      toastQuestTitle: "QUEST SELESAI!",
      dismissToastAria: (title) => `Tutup notifikasi ${title}`,
      collectArtifactAria: (name, xp) =>
        `Ambil artefak tersembunyi: ${name} (+${xp} XP)`,
      collectArtifactTitle: (name, xp) => `${name} (+${xp} XP)`,
      zoneAria: (code, title, discovered) =>
        `Zona ${code}: ${title} — ${discovered ? "Ditemukan" : "Belum Ditemukan"}`,
      currentLocationBadge: "LOKASI",
      currentRealmPrefix: "REALM",
      enteringRealmLabel: "MEMASUKI REALM",
      realmGuardiansLabel: "PENJAGA",
      selectedRealmHeading: "REALM TERPILIH",
      warpToRealm: "Menuju Realm →",
      openWorldMapShort: "Peta Dunia",
      closeLandmarkAria: "Tutup info landmark",
      landmarkAria: (code, name) =>
        `Realm ${code}: ${name} — lihat detail landmark`,
      realmPositionAria: (code, name) =>
        `Realm saat ini ${code}: ${name} — buka Peta Dunia`,
    },
    assistant: {
      triggerAria: "Buka obrolan Pemandu Pixel AI Companion",
      triggerBadge: "TANYA PIXEL",
      dialogTitle: "PEMANDU PIXEL",
      dialogSubtitle: "AI Companion Portfolio",
      closeAria: "Tutup panel AI Companion",
      minimizeAria: "Perkecil panel AI Companion",
      statusReady: "Siap",
      statusThinking: "Berpikir...",
      statusStreaming: "Menjawab...",
      initialGreeting:
        "Halo, petualang! Saya Pemandu Pixel, asisten portfolio Hilmy. Tanyakan tentang proyek, tech stack, pengalaman, atau sertifikasinya.",
      suggestedHeading: "PERTANYAAN CEPAT",
      suggestedPrompts: [
        {
          id: "about",
          category: "Tentang",
          prompt: "Siapa Hilmy Putra?",
        },
        {
          id: "skills",
          category: "Keahlian",
          prompt: "Teknologi apa saja yang dikuasai Hilmy?",
        },
        {
          id: "projects",
          category: "Proyek",
          prompt: "Ceritakan tentang proyek Gamevo Store.",
        },
        {
          id: "experience",
          category: "Pengalaman",
          prompt: "Apa saja pengalaman kerja Hilmy?",
        },
      ],
      inputLabel: "Tulis pertanyaan untuk Pemandu Pixel",
      inputPlaceholder: "Tanyakan proyek, keahlian, atau pengalaman...",
      sendLabel: "Kirim",
      stopLabel: "Hentikan",
      retryLabel: "Coba lagi",
      jumpToLatest: "Terbaru ↓",
      thinkingLabel: "Pemandu Pixel sedang berpikir...",
      completedAnnouncement: "Pemandu Pixel selesai menjawab.",
      sessionNotice: "Percakapan tidak disimpan setelah sesi berakhir.",
      userLabel: "ANDA",
      npcLabel: "PEMANDU PIXEL",
      errorBadRequest:
        "Pesan tidak dapat diproses. Periksa kembali pertanyaan Anda dan coba lagi.",
      errorRateLimit: (retryAfterSec) =>
        retryAfterSec
          ? `Batas permintaan tercapai. Silakan tunggu ${retryAfterSec} detik sebelum bertanya lagi.`
          : "Batas permintaan tercapai. Silakan tunggu sejenak sebelum bertanya lagi.",
      errorUnavailable:
        "Layanan Pemandu Pixel sedang tidak tersedia sementara. Silakan coba lagi nanti.",
      errorTimeout:
        "Waktu permintaan habis sebelum selesai. Silakan coba pertanyaan yang lebih ringkas.",
      errorServer: "Terjadi kesalahan pada server. Silakan coba lagi.",
      errorNetwork:
        "Koneksi terputus. Periksa jaringan Anda dan coba lagi.",
      errorEmptyStream:
        "Tidak ada jawaban yang diterima dari Pemandu Pixel. Silakan coba lagi.",
      errorInterrupted:
        "Aliran jawaban terputus sebelum selesai. Silakan coba lagi.",
      errorTruncated:
        "Jawaban Pemandu Pixel terpotong sebelum selesai. Silakan coba lagi atau ajukan pertanyaan yang lebih spesifik.",
      translatingNotice: "Menerjemahkan percakapan...",
      translationError:
        "Gagal menerjemahkan pesan sebelumnya. Menampilkan teks asli.",
      retryTranslateLabel: "Coba terjemahkan lagi",
    },
  },
};
