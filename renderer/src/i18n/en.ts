// Idioma de referència (06 §9): `es.ts`/`ca.ts` han de tenir exactament la mateixa forma
// (comprovat per TypeScript via `Messages`, com al panell — `HellMC-Client-Panel/frontend`).
export interface Messages {
  nav: {
    ariaLabel: string
    home: string
    servers: string
    versions: string
    news: string
    appearance: string
    wardrobe: string
    friends: string
    settings: string
    discord: string
    website: string
  }
  ui: {
    svcAuth: string
    svcServices: string
    svcSession: string
    minecraftChecking: string
    minecraftDown: string
    minecraftPartial: string
    minecraftOk: string
    aboutServer: string
    aboutTitle: string
    accounts: string
    addAccount: string
    all: string
    allF: string
    alwaysOn: string
    assetsCredits: string
    availableAt: string
    copyAddress: string
    toastClose: string
    notifications: string
    copied: string
    copyFailed: string
    credits: string
    descAutoConnect: string
    descDetached: string
    descFullscreen: string
    descLanguage: string
    descPerformance: string
    descResolution: string
    descScale: string
    descSidebar: string
    descTheme: string
    details: string
    diskSize: string
    featured: string
    filter: string
    filterByTag: string
    folder: string
    installedF: string
    jvmArgs: string
    lastUpdate: string
    main: string
    mcLoader: string
    modsHint: string
    noConnection: string
    offlineLabel: string
    open: string
    optional: string
    pickVersion: string
    players: string
    ramHint: string
    requiredMods: string
    rescan: string
    revision: string
    search: string
    searchServer: string
    searchVersion: string
    serverNews: string
    size: string
    social: string
    source: string
    state: string
    suggestedJava: string
    switchAccount: string
    update: string
    updateAll: string
    versionLabel: string
    versionSettings: string
    versionsAvailable: string
    viewAllNews: string
    withUpdate: string
    working: string
    installAndPlay: string
    updateAndPlay: string
  }
  placeholder: {
    comingSoon: string
  }
  auth: {
    error: {
      NO_PROFILE: string
      NO_XBOX_ACCOUNT: string
      XBL_BANNED: string
      UNDER_18: string
      UNKNOWN: string
    }
  }
  network: {
    offline: string
    sessionInvalid: string
  }
  legal: {
    title: string,
    intro: string,
    privacyLink: string,
    termsLink: string,
    acceptLabel: string,
    telemetryTitle: string,
    telemetryHelp: string,
    errorReportTitle: string,
    errorReportHelp: string,
    continue: string,
    quit: string,
    updated: string,
    notOfficial: string
  },
  errorPrompt: {
    title: string,
    body: string,
    send: string,
    skip: string,
    never: string,
    show: string,
    hide: string,
    previewLabel: string
  },
  boot: {
    updateRequired: {
      download: string
      restart: string
      none: string
      ready: string
      downloading: string
      checking: string
      check: string
      body: string
      title: string
    }
    starting: string
    needNetworkTitle: string
    needNetworkBody: string
    signatureTitle: string
    signatureBody: string
    retry: string
    errorTitle: string
    errorBody: string
    errorCopy: string
  }
  welcome: {
    title: string
    subtitle: string
    start: string
    language: string
    theme: string
    themeSystem: string
    themeDark: string
    themeLight: string
    loginTitle: string
    loginSubtitle: string
    microsoftContinue: string
    microsoftHint: string
    offlineLink: string
    offlineTitle: string
    offlineSubtitle: string
    offlineUsername: string
    offlinePlay: string
    offlineHint: string
    microsoftLink: string
    invalidUsername: string
    waitingTitle: string
    waitingBody: string
    cancel: string
    retry: string
  }
  settings: {
    nav: {
      account: string
      game: string
      java: string
      launcher: string
      friends: string
      updates: string
      about: string
    }
    account: {
      status: {
        checking: string
        invalid: string
        offline: string
        ok: string
      }
      microsoftTitle: string
      microsoftConnect: string
      offlineTitle: string
      offlineUsernamePlaceholder: string
      addOffline: string,
      wipeTitle: string,
      wipeHelp: string,
      wipeButton: string,
      wipeConfirmTitle: string,
      wipeConfirmMessage: string,
      wipeConfirm: string,
      wipeCancel: string,
      removeConfirmTitle: string,
      removeConfirmMessage: string,
      wipeGameRunning: string
      empty: string
      active: string
      select: string
      remove: string
    }
    game: {
      title: string
      resolution: string
      width: string
      height: string
      fullscreen: string
      autoConnect: string
      launchDetached: string
      dataDirectory: string
      dataDirectoryChange: string
      dataDirectoryRestartHint: string
      dataDirectoryPending: string
      dataDirectoryRestartNow: string
      dataDirectoryNote: string
      sharedDataRoot: string
      sharedDataRootHelp: string
      sharedDataRootHellmc: string
      sharedDataRootSystem: string
    }
    java: {
      title: string
      globalExecutable: string
      globalExecutableHelp: string
      notSet: string
      choose: string
      clear: string
      detectedTitle: string
      detectedEmpty: string
      detecting: string
    }
    launcher: {
      title: string
      language: string
      theme: string
      themeSystem: string
      themeDark: string
      themeLight: string
      uiScale: string
      performance: string
      performanceAuto: string
      performanceOn: string
      performanceOff: string
      sidebarCollapsed: string
      devMode: string
      devModeHint: string,
      discordPresence: string,
      discordPresenceHelp: string,
      renewToken: string,
      renewTokenHelp: string,
      relay: string,
      relayHelp: string,
      hardwareAcceleration: string,
      hardwareAccelerationHelp: string,
      onGameStart: string,
      onGameStartHelp: string,
      onGameStartKeep: string,
      onGameStartMinimize: string,
      onGameStartClose: string,
      telemetry: string,
      telemetryHelp: string,
      errorReports: string,
      errorReportsHelp: string
    }
    updates: {
      download: string
      manualMac: string
      channelHelp: string
      channel: string
      title: string
      currentVersion: string
      checkNow: string
      checking: string
      upToDate: string
      available: string
      downloading: string
      ready: string
      readyHint: string
      error: string
    }
    about: {
      title: string
      forkNotice: string
      coreNotice: string
      nebulaNotice: string
      thirdPartyLicenses: string
      lgplLicense: string
      openLogs: string
      copyReport: string
      reportCopied: string
      viewLogs: string
      website: string
      source: string
      support: string
    }
  }
  home: {
    title: string
    loadingDistro: string
    noVersionAvailable: string
    playingAs: string
    play: string
    playServer: string
    playVersion: string
    change: string
    cancel: string
    offlineAccountWarning: string
    authInvalidTitle: string
    authInvalidBody: string
    authInvalidAction: string
    needNetworkTitle: string
    needNetworkBody: string
    close: string
    retry: string
    microsoftOffline: string
    eta: string
    more: string
    menuSettings: string
    menuCopyAddress: string
    phase: {
      idle: string
      starting: string
      'refreshing-distribution': string
      'validating-account': string
      'verifying-files': string
      downloading: string
      launching: string
      ready: string
      closed: string
      error: string
      'preparing-java': string
      'downloading-java': string
      'extracting-java': string
    }
    errors: {
      NO_ACCOUNT: string
      VERSION_NOT_FOUND: string
      AUTH_INVALID: string
      JAVA_NOT_CONFIGURED: string
      JAVA_SETUP_FAILED: string
      NEEDS_NETWORK: string
      LAUNCH_FAILED: string
      SPAWN_FAILED: string
      ALREADY_RUNNING: string
      VERSION_BUSY: string
      MODULE_HASH_MISSING: string
      MODULE_HASH_INVALID: string
      RECEIVER_EXITED: string
      GAME_EXITED: string
    }
  }
  launcherGroups: {
    appearance: string
    performance: string
    behavior: string
    privacy: string
    advanced: string
  }
  versionsPage: {
    standalone: string
    sortNewest: string
    sortOldest: string
  }
  updater: {
    updating: string
    installing: string
    downloading: string
    skip: string
    button: string
    buttonDownloading: string
    buttonMac: string
    restart: string
  }
  picker: {
    title: string
    close: string
    tabServers: string
    tabVersions: string
    search: string
    noResults: string
    noServers: string
  }
  servers: {
    empty: string
    versionsCount: string
    offlineCache: string
    offlineStale: string
    lastKnown: string
  }
  serverDetail: {
    notFound: string
    back: string
    version: string
    recommended: string
  }
  versions: {
    empty: string
    install: string
    installed: string
    notInstalled: string
    updateAvailable: string
  }
  versionDetail: {
    notFound: string
    back: string
    verify: string
    uninstall: string
    uninstallConfirm: {
      title: string
      message: string
      confirm: string
      cancel: string
    }
    changelog: string
    tabs: {
      summary: string
      mods: string
      java: string
      files: string
    }
    files: {
      path: string
      openFolder: string
      size: string
      notInstalled: string
    }
    mods: {
      search: string
      count: string
      required: string
      blocked: string
      alsoEnabled: string
      alsoDisabled: string
      andMore: string
      empty: string
    }
    dataSharing: {
      title: string
      help: string
      changeNotice: string,
      savesWarning: string
      forcedNotice: string
      forcedTooltip: string
    }
    java: {
      executable: string
      notConfigured: string
      noneFound: string
      detecting: string
      autoDetect: string
      chooseManually: string
      downloadAuto: string
      downloading: string
      downloadFailed: string
      jvmRejected: string
      forcedNote: string
      phase: {
        fetchingJdk: string
        downloadingJava: string
        extractingJava: string
      }
      minRam: string
      maxRam: string
    }
  }
  news: {
    title: string
    loading: string
    offlineCache: string
    filterAll: string
    global: string
    back: string
    openWeb: string
    refresh: string
    empty: string
    offlineBanner: string
  }
  instances: {
    running: string
    playing: string
    forceClose: string
    confirmTitle: string
    confirmMessage: string
    confirmForceClose: string
    cancel: string
  },
  friends: {
    subtitle: string
    needMicrosoft: string
    consentTitle: string
    consentIntro: string
    consentPoint1: string
    consentPoint2: string
    consentPoint3: string
    consentPoint4: string
    consentTerms: string
    consentAccept: string
    settingsOff: string
    connecting: string
    error: {
      auth: string
      network: string
      version: string
    }
    listTitle: string
    none: string
    add: string
    addTitle: string
    addPlaceholder: string
    invalidQuery: string
    requests: string
    accept: string
    decline: string
    sent: string
    cancel: string
    blocked: string
    unblock: string
    remove: string
    block: string
    blockTitle: string
    blockMessage: string
    yourCode: string
    copy: string
    copied: string
    codeHelp: string
    settingsTitle: string
    status: string
    statusOnline: string
    statusBusy: string
    statusInvisible: string
    hideServer: string
    allowRequests: string
    dataTitle: string
    dataHelp: string
    pause: string
    export: string
    exported: string
    delete: string
    deleteTitle: string
    deleteMessage: string
    offline: string
    online: string
    busy: string
    playingOn: string
    privateServer: string
    result: {
      sent: string
      accepted: string
      not_found: string
      self: string
      blocked: string
      exists: string
      limit: string
      closed: string
      disabled: string
      full: string
      ok: string
    }
    errors: {
      OFFLINE: string
      INVALID: string
      TIMEOUT: string
      NO_MICROSOFT: string
      UNKNOWN: string
    }
    events: {
      request: string
      accepted: string
      online: string
    }
  }
  wardrobe: {
    subtitle: string
    tabCosmetics: string
    tabEmotes: string
    slot: {
      head: string
      face: string
      back: string
      body: string
      feet: string
    },
    none: string
    equip: string
    unequip: string
    equipped: string
    emptyCosmetics: string
    generatingPreviews: string
    noPreview: string
    emptyEmotes: string
    wheel: string
    wheelHint: string
    sector: string
    emptySector: string
    clearSector: string
    placeHere: string
    delete: string
    deleteTitle: string
    deleteMessage: string
    deleteConfirm: string
    cancel: string
    gameHint: string
    viewerHint: string
    search: string
    noResults: string
    tabSettings: string
    hideOthers: string
    maxDistance: string
    autoCamera: string
    wheelKey: string
    menuKey: string
    errors: {
      UNKNOWN: string
      INVALID_MODEL: string
      INVALID_ID: string
      INVALID_ACCOUNT: string
      INVALID_SLOT: string
      INVALID_KIND: string
      NOT_FOUND: string
      WRONG_SLOT: string
      LIBRARY_FULL: string
      KEY_IN_USE: string
      INVALID_SETTINGS: string
      INVALID_PREVIEW: string
    }
  },
  skins: {
    subtitle: string
    tabSkins: string
    tabCapes: string
    offlineNotice: string
    mojangNotice: string
    currentTitle: string
    importCurrent: string
    addFile: string
    importByName: string
    namePlaceholder: string
    import: string
    libraryTitle: string
    empty: string
    apply: string
    applyLocal: string
    appliedMojang: string
    appliedLocal: string
    inUseLocal: string
    inUseMojang: string
    clearLocal: string
    variant: string
    variantClassic: string
    variantSlim: string
    rename: string
    renamePrompt: string
    delete: string
    deleteTitle: string
    deleteMessage: string
    deleteConfirm: string
    cancel: string
    save: string
    noCape: string
    noCapes: string
    activate: string
    capeActive: string
    capesOnlyMicrosoft: string
    capesTitle: string
    viewerIdle: string
    viewerWalk: string
    viewerHint: string
    loading: string
    previewing: string
    sourceFile: string
    sourceName: string
    sourceAccount: string
    viewerError: string
    cachedNotice: string
    viewerReload: string
    refresh: string
    errors: {
      NO_TOKEN: string
      NOT_FOUND: string
      RATE_LIMITED: string
      NETWORK: string
      REJECTED: string
      HTTP_ERROR: string
      INVALID_PNG: string
      INVALID_SIZE: string
      INVALID_VARIANT: string
      INVALID_NAME: string
      INVALID_URL: string
      INVALID_CAPE: string
      INVALID_ID: string
      LIBRARY_FULL: string
      NOT_MICROSOFT: string
      UNKNOWN: string
    }
  }
}

const en: Messages = {
  nav: {
    ariaLabel: 'Main navigation',
    home: 'Home',
    servers: 'Servers',
    versions: 'Versions',
    news: 'News',
    appearance: 'Appearance',
    wardrobe: 'Wardrobe',
    friends: 'Friends',
    settings: 'Settings',
    discord: 'Discord',
    website: 'Website'
  },
  ui: {
    svcAuth: 'Authentication',
    svcServices: 'Profile & skins',
    svcSession: 'Sessions',
    minecraftChecking: 'Checking Minecraft services…',
    minecraftDown: 'Minecraft services unreachable',
    minecraftPartial: 'Some Minecraft services unreachable',
    minecraftOk: 'Minecraft services online',
    aboutServer: 'About the server',
    aboutTitle: 'About HellMC Client',
    accounts: 'Accounts',
    addAccount: 'Add account',
    all: 'All',
    allF: 'All',
    alwaysOn: 'Always active',
    assetsCredits: 'Icons: Lucide (ISC). Interface font: system fonts.',
    availableAt: 'Available at',
    copyAddress: 'Copy address',
    toastClose: 'Dismiss notification',
    notifications: 'Notifications',
    copied: 'Address copied',
    copyFailed: 'Could not copy to the clipboard',
    credits: 'Credits and licenses',
    descAutoConnect: 'Join the server when the game opens (only if you picked a server)',
    descDetached: 'The game stays open if you close the launcher',
    descFullscreen: 'Start the game in fullscreen',
    descLanguage: 'Interface language',
    descPerformance: 'Turns off animations and effects on low-end computers',
    descResolution: 'Size of the game window',
    descScale: 'Scales the whole launcher',
    descSidebar: 'Show only icons in the sidebar',
    descTheme: 'Follow the system or pick one',
    details: 'Details',
    diskSize: 'Size on disk',
    featured: 'Featured',
    filter: 'Filter',
    filterByTag: 'Filter by tag',
    folder: 'Folder',
    installedF: 'Installed',
    jvmArgs: 'JVM arguments',
    lastUpdate: 'Last update: {date}',
    main: 'Main',
    mcLoader: 'Minecraft · loader',
    modsHint: 'Turn off a mod and the dependencies only it needs are turned off too; a dependency stays locked while any enabled mod needs it. The list is flat, with no subgroups.',
    noConnection: 'No connection',
    offlineLabel: 'Offline',
    open: 'Open',
    optional: 'Optional',
    pickVersion: 'Pick a version',
    players: 'players',
    ramHint: 'Total system memory: {total} GB. Leaving at least 2 GB free is recommended.',
    requiredMods: 'Required',
    rescan: 'Scan again',
    revision: 'Revision',
    search: 'Search',
    searchServer: 'Search a server…',
    searchVersion: 'Search a version…',
    serverNews: 'Server news',
    size: 'Size',
    social: 'Social links',
    source: 'Source',
    state: 'Status',
    suggestedJava: 'Suggested Java',
    switchAccount: 'Switch account',
    update: 'Update',
    updateAll: 'Update all',
    versionLabel: 'Version',
    versionSettings: 'Version settings',
    versionsAvailable: 'Available versions',
    viewAllNews: 'See all news →',
    withUpdate: 'With update',
    working: 'Working…',
    installAndPlay: 'Install and play',
    updateAndPlay: 'Update and play'
  },
  placeholder: {
    comingSoon: 'Coming soon.'
  },
  auth: {
    error: {
      NO_PROFILE: 'This Microsoft account has no Minecraft: Java Edition profile. Set it up at minecraft.net.',
      NO_XBOX_ACCOUNT: 'This Microsoft account has no Xbox account associated.',
      XBL_BANNED: 'Xbox Live is not available in the country of this Microsoft account.',
      UNDER_18: 'Accounts for users under 18 must be added to a Family by an adult.',
      UNKNOWN: 'Unknown error while signing in. Check the console for details.'
    }
  },
  network: {
    offline: 'Offline: showing saved data. Online servers will not be available.',
    sessionInvalid: 'Your account session is no longer valid. Go to Settings › Account and sign in again.'
  },
  legal: {
    title: "Before you start",
    intro: "HellMC Client connects to Microsoft, Mojang, GitHub and the servers shown in the launcher, so they can see your IP address. Please read how your data is handled:",
    privacyLink: "Privacy policy",
    termsLink: "Terms of use",
    acceptLabel: "I have read and accept the Terms of use and the Privacy policy.",
    telemetryTitle: "Help improve HellMC (optional)",
    telemetryHelp: "Share minimal anonymous usage data: a random ID, app version, operating system and whether the launcher was used. No name, no IP stored, no game data. You can change this later in Settings.",
    errorReportTitle: "Send error reports automatically (optional)",
    errorReportHelp: "If HellMC crashes, it sends a cleaned error report: error text, app version, operating system and the last log lines, with no paths, names, tokens or IP stored. It carries no ID unless you also share usage data. You can change this later in Settings.",
    continue: "Continue",
    quit: "Quit",
    updated: "We have updated our terms and privacy policy. Please review them to continue.",
    notOfficial: "HellMC Client is not affiliated with, endorsed or sponsored by Mojang Studios or Microsoft. Minecraft is a trademark of Mojang Synergies AB."
  },
  errorPrompt: {
    title: "HellMC closed with an error",
    body: "Last time HellMC closed because of an error. Do you want to send an anonymous report to help fix it? Nothing is sent unless you choose to.",
    send: "Send report",
    skip: "Don't send",
    never: "Don't ask again",
    show: "See what is sent",
    hide: "Hide what is sent",
    previewLabel: "Exact report that would be sent"
  },
  boot: {
    updateRequired: {
      download: 'Download the update',
      restart: 'Restart and install',
      none: 'No update found yet. Try again in a moment.',
      ready: 'Update ready. Restart the launcher to install it.',
      downloading: 'Downloading update… {percent}%',
      checking: 'Checking…',
      check: 'Check for updates',
      body: 'This version of HellMC Client is too old for the current distribution. Update to keep playing.',
      title: 'Update required',
    },
    starting: 'Starting…',
    needNetworkTitle: 'Connect to start',
    needNetworkBody: 'HellMC needs an internet connection the first time it runs.',
    signatureTitle: 'Could not verify the distribution',
    signatureBody: 'The server is not offering a validly signed distribution right now. This is not a connection problem: try again in a minute, and if it keeps happening let the HellMC team know.',
    retry: 'Try again',
    errorTitle: 'Something went wrong',
    errorBody: 'The interface hit an unexpected error. You can reload it; your data is safe.',
    errorCopy: 'Copy error details'
  },
  welcome: {
    title: 'Welcome to HellMC',
    subtitle: 'Play on our servers with everything installed and kept up to date automatically.',
    start: 'Get started',
    language: 'Language',
    theme: 'Theme',
    themeSystem: 'System',
    themeDark: 'Dark',
    themeLight: 'Light',
    loginTitle: 'Sign in',
    loginSubtitle: 'You need a Microsoft account with Minecraft: Java Edition.',
    microsoftContinue: 'Continue with Microsoft',
    microsoftHint: 'A Microsoft window will open. We never store your password.',
    offlineLink: 'No connection? Play offline',
    offlineTitle: 'Offline mode',
    offlineSubtitle: 'Without a Microsoft account you can only play single-player or on servers that do not require authentication.',
    offlineUsername: 'Username',
    offlinePlay: 'Play offline',
    offlineHint: 'No internet connection needed. Your identifier (UUID) is generated from the name.',
    microsoftLink: 'I have a Microsoft account',
    invalidUsername: 'Use 3–16 letters, numbers or underscores.',
    waitingTitle: 'Waiting for the Microsoft window…',
    waitingBody: 'Complete the sign-in in the window that just opened.',
    cancel: 'Cancel',
    retry: 'Try again'
  },
  settings: {
    nav: {
      account: 'Account',
      game: 'Game',
      java: 'Java',
      launcher: 'Launcher',
      friends: 'Friends',
      updates: 'Updates',
      about: 'About'
    },
    account: {
      status: {
        checking: 'Validating…',
        invalid: 'Session expired: sign in again',
        offline: 'Offline: could not validate',
        ok: 'Session valid',
      },
      microsoftTitle: 'Microsoft account',
      microsoftConnect: 'Add Microsoft account',
      offlineTitle: 'Offline account',
      offlineUsernamePlaceholder: 'Username',
      addOffline: 'Add account',
      wipeTitle: "Sign out and erase local data",
      wipeHelp: "Removes all accounts and saved sign-in tokens, your acceptance of the terms, cached data and logs. Your worlds and installed versions are kept. The launcher restarts.",
      wipeButton: "Erase…",
      wipeConfirmTitle: "Erase local data?",
      wipeConfirmMessage: "You will be signed out of all accounts and the launcher will restart.",
      wipeConfirm: "Erase and restart",
      wipeCancel: "Cancel",
      removeConfirmTitle: "Remove this account?",
      removeConfirmMessage: "It will be removed from this launcher. You can add it again later.",
      wipeGameRunning: "Close the game first.",
      empty: 'No accounts yet.',
      active: 'Active',
      select: 'Use this account',
      remove: 'Remove'
    },
    game: {
      title: 'Game',
      resolution: 'Window size',
      width: 'Width',
      height: 'Height',
      fullscreen: 'Launch in fullscreen',
      autoConnect: 'Auto-connect to the server',
      launchDetached: 'Keep the game running if the launcher closes',
      dataDirectory: 'Data folder',
      dataDirectoryChange: 'Change…',
      dataDirectoryRestartHint: 'Takes effect after restarting the launcher.',
      dataDirectoryPending: 'Will switch to {path} after restarting.',
      dataDirectoryRestartNow: 'Restart now',
      dataDirectoryNote: 'Existing data is not moved: versions are downloaded again in the new folder.',
      sharedDataRoot: 'Shared data location',
      sharedDataRootHelp: 'Where versions marked "shared" keep their worlds, resource packs, shaders, screenshots and options. Applies to all shared versions at once.',
      sharedDataRootHellmc: 'HellMC (default)',
      sharedDataRootSystem: 'System .minecraft'
    },
    java: {
      title: 'Java',
      globalExecutable: 'Global default Java executable',
      globalExecutableHelp: 'Used for versions you haven\'t set up yet. A version you already configured (Versions > detail > Java) keeps its own choice.',
      notSet: 'Not set — new versions auto-detect or ask, same as before.',
      choose: 'Choose…',
      clear: 'Clear',
      detectedTitle: 'Detected Java installations',
      detectedEmpty: 'No Java installations found on this system.',
      detecting: 'Scanning…'
    },
    launcher: {
      title: 'Launcher',
      language: 'Language',
      theme: 'Theme',
      themeSystem: 'System',
      themeDark: 'Dark',
      themeLight: 'Light',
      uiScale: 'Interface size',
      performance: 'Performance mode',
      performanceAuto: 'Automatic',
      performanceOn: 'On',
      performanceOff: 'Off',
      sidebarCollapsed: 'Collapse sidebar',
      devMode: 'Developer mode',
      devModeHint: 'Click the version number in About a few times to reveal this.',
      discordPresence: "Show activity on Discord",
      discordPresenceHelp: "Shows what you are playing in your Discord profile.",
      renewToken: "Renew the session while playing",
      renewTokenHelp: "Avoids having to restart the game when the Minecraft session expires (about every 24 h). The launcher must stay open: it does not work if the “When the game starts” option is “Close launcher”.",
      relay: "Connect with other HellMC users",
      relayHelp: "Lets players who also use the client see your HellMC badge, the cosmetics you wear and the emotes you perform. Your UUID, your name, the address of the server you play on, the list of players, your equipped cosmetics and your emotes are sent, and only users on the same server can see them.",
      hardwareAcceleration: "Hardware acceleration",
      hardwareAccelerationHelp: "Smoother interface on most computers. Turn it off if you see glitches. Applies after restarting.",
      onGameStart: "When the game starts",
      onGameStartHelp: "Closing the launcher frees memory on older computers; the game keeps running.",
      onGameStartKeep: "Keep open",
      onGameStartMinimize: "Minimize",
      onGameStartClose: "Close launcher",
      telemetry: "Share anonymous usage data",
      telemetryHelp: "Minimal and anonymous. Helps improve HellMC.",
      errorReports: "Send error reports automatically",
      errorReportsHelp: "Cleaned and anonymous. Without this, you are asked before sending any report."
    },
    updates: {
      download: 'Download the update',
      manualMac: 'Update {version} available. On macOS it must be downloaded and installed manually.',
      channelHelp: 'Receive beta versions before everyone else.',
      channel: 'Pre-release versions',
      title: 'Updates',
      currentVersion: 'Current version',
      checkNow: 'Check now',
      checking: 'Checking for updates…',
      upToDate: 'You\'re up to date.',
      available: 'Update {version} found — downloading in the background.',
      downloading: 'Downloading update… {percent}%',
      ready: 'Update ready.',
      readyHint: "Installs when the client opens, or now with the update button.",
      error: 'Couldn\'t check for updates: {message}'
    },
    about: {
      title: 'About',
      forkNotice: 'HellMC Client is a fork of HeliosLauncher by Daniel D. Scalzi (MIT license).',
      coreNotice: 'Uses HellMC-Core, a modified fork of helios-core (LGPL-3.0).',
      nebulaNotice: 'Distribution server based on Nebula (Daniel D. Scalzi, MIT).',
      thirdPartyLicenses: 'Third-party licenses',
      lgplLicense: 'LGPL-3.0 license (HellMC-Core)',
      openLogs: 'Open logs folder',
      copyReport: 'Copy diagnostic report',
      reportCopied: 'Report copied. Paste it when you ask for support.',
      viewLogs: 'View logs',
      website: 'Website',
      source: 'Source code',
      support: 'Support'
    }
  },
  home: {
    title: 'Home',
    loadingDistro: 'Loading distribution…',
    noVersionAvailable: 'No version available',
    playingAs: 'Playing as {name}',
    play: 'Play',
    playServer: 'Play on {name}',
    playVersion: 'Play · {name}',
    change: 'Change',
    cancel: 'Cancel',
    offlineAccountWarning: 'Offline account: you can only join servers that do not require authentication.',
    authInvalidTitle: 'Sign in again',
    authInvalidBody: 'Your account session is no longer valid.',
    authInvalidAction: 'Go to Account',
    needNetworkTitle: 'Connection required',
    needNetworkBody: 'An internet connection is needed to install or update this version.',
    close: 'Close',
    retry: 'Try again',
    microsoftOffline: 'No connection: you will not be able to join online servers.',
    eta: '{time} left',
    more: 'More options',
    menuSettings: 'Version settings',
    menuCopyAddress: 'Copy server address',
    phase: {
      idle: 'Idle',
      starting: 'Starting…',
      'refreshing-distribution': 'Checking for updates…',
      'validating-account': 'Validating account…',
      'verifying-files': 'Verifying files…',
      downloading: 'Downloading…',
      launching: 'Launching…',
      ready: 'Launched',
      closed: 'Closed',
      error: 'Error',
      'preparing-java': "Preparing Java…",
      'downloading-java': "Downloading Java…",
      'extracting-java': "Extracting Java…"
    },
    errors: {
      NO_ACCOUNT: "No account selected.",
      VERSION_NOT_FOUND: "This version was not found in the distribution.",
      AUTH_INVALID: "The account session is no longer valid. Sign in again.",
      JAVA_NOT_CONFIGURED: "Java could not be configured for this version. Pick one in Settings > Java.",
      JAVA_SETUP_FAILED: "Java could not be prepared automatically. Try again or pick one in Settings > Java.",
      NEEDS_NETWORK: "An internet connection is required to continue.",
      LAUNCH_FAILED: "The game could not be started.",
      SPAWN_FAILED: "The game process could not be opened.",
      ALREADY_RUNNING: "This version is already running or starting.",
      VERSION_BUSY: "This version is being installed, verified or removed. Wait for it to finish.",
      MODULE_HASH_MISSING: "A distribution module has no SHA-256 hash and cannot be verified. Contact the server administrator.",
      MODULE_HASH_INVALID: "A distribution module has a malformed SHA-256 hash. Contact the server administrator.",
      RECEIVER_EXITED: "The download process stopped unexpectedly. Antivirus software may have blocked it; try again or add an exception for HellMC.",
      GAME_EXITED: "The game closed unexpectedly (code {code})."
    }
  },
  launcherGroups: {
    appearance: 'Appearance',
    performance: 'Performance',
    behavior: 'Behavior',
    privacy: 'Privacy',
    advanced: 'Advanced'
  },
  versionsPage: {
    standalone: 'Standalone versions',
    sortNewest: 'Sort by Minecraft version: newest first',
    sortOldest: 'Sort by Minecraft version: oldest first'
  },
  updater: {
    updating: 'Updating the client…',
    installing: 'Installing version {version}. The client will restart by itself.',
    downloading: 'Downloading version {version}… {percent}%',
    skip: 'Skip',
    button: 'Update to {version}',
    buttonDownloading: 'Downloading {percent}%',
    buttonMac: 'Download {version}',
    restart: 'Install and restart'
  },
  picker: {
    title: 'Choose where to play',
    close: 'Close',
    tabServers: 'Servers',
    tabVersions: 'Versions',
    search: 'Search…',
    noResults: 'Nothing found.',
    noServers: 'No servers yet.'
  },
  servers: {
    empty: 'No servers published yet.',
    versionsCount: '{count} versions',
    offlineCache: 'You are offline. Showing the last saved list of servers; player counts are the last known ones.',
    offlineStale: 'Last known',
    lastKnown: 'Last known status, {time} ago'
  },
  serverDetail: {
    notFound: 'Server not found.',
    back: 'Back to servers',
    version: 'Version',
    recommended: 'recommended'
  },
  versions: {
    empty: 'No versions published yet.',
    install: 'Install',
    installed: 'Installed',
    notInstalled: 'Not installed',
    updateAvailable: 'Update available'
  },
  versionDetail: {
    notFound: 'Version not found.',
    back: 'Back to versions',
    verify: 'Verify',
    uninstall: 'Uninstall',
    uninstallConfirm: {
      title: 'Uninstall this version?',
      message: 'This frees {size} on disk. Mods, libraries and managed config are removed; your saves, screenshots and options are kept.',
      confirm: 'Uninstall',
      cancel: 'Cancel'
    },
    changelog: 'Changelog',
    tabs: {
      summary: 'Summary',
      mods: 'Mods',
      java: 'Java & memory',
      files: 'Files'
    },
    files: {
      path: 'Instance folder',
      openFolder: 'Open folder',
      size: 'Size on disk',
      notInstalled: 'Not installed yet — this is where it will be installed.'
    },
    mods: {
      search: 'Search mods…',
      count: '{enabled} of {total} enabled',
      required: 'Required',
      blocked: "Can't be disabled: it's required by {list}.",
      alsoEnabled: 'Also enabled (it needs them): {list}.',
      alsoDisabled: 'Also disabled (nothing else needs them): {list}.',
      andMore: 'and {count} more',
      empty: 'This version has no mods.'
    },
    dataSharing: {
      title: 'Share worlds, resource packs and options with other versions',
      help: 'Worlds, textures, shaders, screenshots and options are shared with the other versions that also have this on. Mods and mod configuration always stay separate per version.',
      changeNotice: 'This change applies the next time you play this version.',
      savesWarning: "Worlds are shared between versions. Back up important worlds before opening them in an older Minecraft version.",
      forcedNotice: 'This version always keeps its own data.',
      forcedTooltip: 'The server admin set this version to never share data with others.'
    },
    java: {
      executable: 'Java executable',
      notConfigured: 'Not configured',
      noneFound: 'No compatible Java installation found.',
      detecting: 'Detecting…',
      autoDetect: 'Auto-detect',
      chooseManually: 'Choose manually',
      downloadAuto: 'Download Java automatically',
      downloading: 'Downloading Java…',
      downloadFailed: 'Java download failed. Try again or choose a Java installation manually.',
      jvmRejected: 'These JVM options were rejected: options that load code (-javaagent, -agentlib…) need developer mode.',
      forcedNote: 'Chosen manually: it is used even if it does not match the recommended Java for this version.',
      phase: {
        fetchingJdk: 'Finding the right build…',
        downloadingJava: 'Downloading Java',
        extractingJava: 'Extracting…'
      },
      minRam: 'Minimum RAM',
      maxRam: 'Maximum RAM'
    }
  },
  news: {
    title: 'News',
    loading: 'Loading news…',
    offlineCache: 'Showing cached news (offline).',
    filterAll: 'All',
    global: 'Global',
    back: 'Back to news',
    openWeb: 'Open on the web',
    refresh: 'Refresh',
    empty: 'No news yet.',
    offlineBanner: 'Latest news downloaded: {date}'
  },
  instances: {
    running: '{count} running',
    playing: 'Playing {name}',
    forceClose: 'Force close',
    confirmTitle: 'Force close this instance?',
    confirmMessage: 'This will immediately close {version}. Any unsaved progress in that game will be lost.',
    confirmForceClose: 'Yes, force close',
    cancel: 'Cancel'
  },
  friends: {
    subtitle: 'See which friends are playing and where. Only for Microsoft accounts.',
    needMicrosoft: 'Friends only works with a Microsoft account. Offline accounts do not take part.',
    consentTitle: 'Turn on Friends',
    consentIntro: 'Play together: Friends puts your HellMC crew in one list.',
    consentPoint1: 'See who is online and which server they are playing on.',
    consentPoint2: 'Add friends by name or with a friend code that survives name changes.',
    consentPoint3: 'Choose your status (online, busy or invisible) and hide your server whenever you want.',
    consentPoint4: 'Get a heads-up when a friend sends a request or comes online. No chat, no noise.',
    consentTerms: 'I accept the privacy policy for Friends (section "Friends and status"). I can pause or delete my data at any time.',
    consentAccept: 'Turn on Friends',
    settingsOff: 'Friends is off. Turn it on in the Friends tab to manage its data.',
    connecting: 'Connecting to HellMC…',
    error: {
      auth: 'Could not sign in to the HellMC relay. Check your Microsoft session; it will retry.',
      network: 'Could not reach the HellMC relay. It will retry.',
      version: 'This client version is too old for Friends. Update the client.'
    },
    listTitle: 'Friends',
    none: 'You have no friends yet. Add one by name or friend code.',
    add: 'Add',
    addTitle: 'Add a friend',
    addPlaceholder: 'Player name or friend code',
    invalidQuery: 'Enter a valid player name (up to 16 letters, numbers or _) or an 8-character friend code.',
    requests: 'Requests',
    accept: 'Accept',
    decline: 'Decline',
    sent: 'Sent requests',
    cancel: 'Cancel',
    blocked: 'Blocked',
    unblock: 'Unblock',
    remove: 'Remove friend',
    block: 'Block',
    blockTitle: 'Block {name}?',
    blockMessage: 'They will no longer be able to send you requests, and the friendship (if any) will be removed. They will not be told.',
    yourCode: 'Your friend code',
    copy: 'Copy',
    copied: 'Copied',
    codeHelp: 'Share it so someone can add you even if you change your name.',
    settingsTitle: 'Preferences',
    status: 'Status',
    statusOnline: 'Online',
    statusBusy: 'Busy',
    statusInvisible: 'Invisible',
    hideServer: 'Hide the server I play on',
    allowRequests: 'Allow friend requests',
    dataTitle: 'Your data',
    dataHelp: 'Pausing hides you and keeps your data. Deleting removes your profile, friendships and blocks from the relay, and turns Friends off.',
    pause: 'Pause Friends',
    export: 'Export my data',
    exported: 'Data exported',
    delete: 'Delete my data',
    deleteTitle: 'Delete your Friends data?',
    deleteMessage: 'Your profile, friendships and blocks will be erased from the relay, and your friends will lose you from their list. This cannot be undone.',
    offline: 'Offline',
    online: 'Online',
    busy: 'Busy',
    playingOn: 'Playing on {server}',
    privateServer: 'Playing on a private server',
    result: {
      sent: 'Request sent.',
      accepted: 'You are now friends.',
      not_found: 'No user found with that name or code (they must have turned on Friends).',
      self: 'That is you.',
      blocked: 'You have blocked this user. Unblock them first.',
      exists: 'You are already friends or a request is pending.',
      limit: 'Too many requests today. Try again tomorrow.',
      closed: 'This user is not accepting requests.',
      disabled: 'Friends is not turned on.',
      full: 'The friends list is full.',
      ok: 'Done.'
    },
    errors: {
      OFFLINE: 'Not connected to the HellMC relay.',
      INVALID: 'Invalid request.',
      TIMEOUT: 'The relay did not respond in time.',
      NO_MICROSOFT: 'Friends needs a Microsoft account.',
      UNKNOWN: 'Something went wrong.'
    },
    events: {
      request: '{name} sent you a friend request',
      accepted: '{name} is now your friend',
      online: '{name} is online'
    }
  },
  wardrobe: {
    subtitle: 'Cosmetics and emotes you wear in game',
    tabCosmetics: 'Cosmetics',
    tabEmotes: 'Emotes',
    slot: {
      head: 'Head',
      face: 'Face',
      back: 'Back',
      body: 'Body',
      feet: 'Feet'
    },
    none: 'Nothing equipped',
    equip: 'Equip',
    unequip: 'Take off',
    equipped: 'Equipped',
    emptyCosmetics: 'No cosmetics available yet. Administrators add them and they show up here on their own.',
    generatingPreviews: 'Generating previews…',
    noPreview: 'No preview',
    emptyEmotes: 'No emotes available yet. Administrators add them and they show up here on their own.',
    wheel: 'Emote wheel',
    wheelHint: 'Pick a sector, then pick the emote to place in it. In game: hold B.',
    sector: 'Sector {n}',
    emptySector: 'Empty',
    clearSector: 'Empty this sector',
    placeHere: 'Place in sector {n}',
    delete: 'Delete',
    deleteTitle: 'Delete this item?',
    deleteMessage: '«{name}» will be removed from this computer and from your wardrobe.',
    deleteConfirm: 'Yes, delete',
    cancel: 'Cancel',
    gameHint: 'Changes show in game within a second; no restart needed.',
    viewerHint: 'Click a name to preview it · drag to rotate',
    search: 'Search…',
    noResults: 'No results.',
    tabSettings: 'Settings',
    hideOthers: 'Hide other players’ cosmetics',
    maxDistance: 'Maximum distance (blocks)',
    autoCamera: 'Switch camera when doing an emote',
    wheelKey: 'Emote wheel key',
    menuKey: 'In-game wardrobe key',
    errors: {
      UNKNOWN: 'Something went wrong with the wardrobe.',
      INVALID_MODEL: 'The file is not a valid Blockbench model (max. 8 MB).',
      INVALID_ID: 'Invalid item.',
      INVALID_ACCOUNT: 'Select an account first.',
      INVALID_SLOT: 'Invalid slot.',
      INVALID_KIND: 'Invalid item type.',
      NOT_FOUND: 'Item not found.',
      WRONG_SLOT: 'This cosmetic goes in a different slot.',
      LIBRARY_FULL: 'Your wardrobe is full.',
      KEY_IN_USE: 'That key is already used by the other action.',
      INVALID_SETTINGS: 'Invalid settings.',
      INVALID_PREVIEW: 'The preview could not be saved.'
    }
  },
  skins: {
    subtitle: 'Skins and capes for your account',
    tabSkins: 'Skins',
    tabCapes: 'Capes',
    offlineNotice: 'Offline account: the skin you choose is saved only on this computer and only you will see it. No other player will see it. To change your skin for everyone you need a Microsoft account.',
    mojangNotice: 'Changes are sent to Mojang and everyone sees them on every server. It can take a moment, and you will see it in game after you reconnect.',
    currentTitle: 'Current skin on your account',
    importCurrent: 'Save my current skin',
    addFile: 'Add PNG file',
    importByName: 'Import by player name',
    namePlaceholder: 'Player name',
    import: 'Import',
    libraryTitle: 'My skins',
    empty: 'You have no saved skins yet. Add a PNG file or import one by player name.',
    apply: 'Apply to my account',
    applyLocal: 'Use this skin',
    appliedMojang: 'Skin updated on your Microsoft account.',
    appliedLocal: 'Skin saved. Only you will see it.',
    inUseLocal: 'In use (only you)',
    inUseMojang: 'In use',
    clearLocal: 'Stop using it',
    variant: 'Arm model',
    variantClassic: 'Classic',
    variantSlim: 'Slim',
    rename: 'Rename',
    renamePrompt: 'Name',
    delete: 'Delete',
    deleteTitle: 'Delete this skin?',
    deleteMessage: '«{name}» will be removed from your saved skins on this computer. It will not change your account.',
    deleteConfirm: 'Yes, delete',
    cancel: 'Cancel',
    save: 'Save',
    noCape: 'No cape',
    noCapes: 'Your account has no capes.',
    activate: 'Wear this cape',
    capeActive: 'In use',
    capesOnlyMicrosoft: 'Capes are only available with a Microsoft account.',
    capesTitle: 'Your capes',
    viewerIdle: 'Still',
    viewerWalk: 'Walking',
    viewerHint: 'Drag to rotate · scroll to zoom',
    loading: 'Loading…',
    previewing: 'Preview',
    sourceFile: 'File',
    sourceName: 'Imported',
    sourceAccount: 'My account',
    viewerError: 'The 3D preview could not start on this computer.',
    cachedNotice: 'Mojang can’t be reached: showing the last saved skin.',
    refresh: 'Refresh from Mojang',
    viewerReload: 'Reload viewer',
    errors: {
      NO_TOKEN: 'Your Microsoft session has expired. Sign in again from Settings › Account.',
      NOT_FOUND: 'Not found.',
      RATE_LIMITED: 'Too many requests. Wait a minute and try again.',
      NETWORK: 'No connection to Minecraft services.',
      REJECTED: 'Minecraft rejected the change.',
      HTTP_ERROR: 'Minecraft services returned an error. Try again later.',
      INVALID_PNG: 'The file is not a valid PNG skin (max 1 MB).',
      INVALID_SIZE: 'The skin must be 64×64 or 64×32 pixels.',
      INVALID_VARIANT: 'Invalid arm model.',
      INVALID_NAME: 'Enter a valid Minecraft name (3–16 letters, numbers or _).',
      INVALID_URL: 'Invalid texture address.',
      INVALID_CAPE: 'Invalid cape.',
      INVALID_ID: 'Invalid item.',
      LIBRARY_FULL: 'Your skin library is full.',
      NOT_MICROSOFT: 'This needs a Microsoft account.',
      UNKNOWN: 'Something went wrong.'
    }
  }
}

export default en
