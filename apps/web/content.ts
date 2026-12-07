export const LANGS = ["en", "es"] as const;
export type Lang = (typeof LANGS)[number];

export const SITE_URL = "https://cuts.vicent.io";
export const CONTACT = "hello@vicent.io";
export const REPO = "https://github.com/vigosan/cuts";
export const UPDATED = "2026-11-03";
export const VERSION = "1.9.2";
export const AUDIO_VIDEO = {
  video: "audio.mp4",
  poster: "audio-poster.jpg",
  darkVideo: "audio-dark.mp4",
  darkPoster: "audio-dark-poster.jpg",
} as const;
export const SCREENSHOTS = ["timeline", "framing", "dark"] as const;
export const IPHONE_SCREENSHOTS = ["home", "cut", "carousel"] as const;
export const DARK_SCREENSHOTS = { timeline: "timeline-dark", framing: "framing-dark", dark: "light" } as const;
export const DROPS_VIDEO = {
  video: "drops.mp4",
  poster: "drops-poster.jpg",
  darkVideo: "drops-dark.mp4",
  darkPoster: "drops-dark-poster.jpg",
} as const;

const RELEASES = "https://github.com/vigosan/cuts-releases/releases/latest/download";
export const DOWNLOADS = {
  mac: `${RELEASES}/Cuts-mac.dmg`,
  windows: `${RELEASES}/Cuts-windows.exe`,
  linux: `${RELEASES}/Cuts-linux.AppImage`,
} as const;
export const BREW = "brew install --cask vigosan/cuts/cuts";
export const APP_STORE = "https://apps.apple.com/app/id6826686848";

export const FFMPEG_FILES = {
  source: "/ffmpeg/ffmpeg-9.0.2.tar.xz",
  build: "/ffmpeg/BUILD-FFmpeg.txt",
  buildWindows: "/ffmpeg/BUILD-FFmpeg-windows.txt",
  buildLinux: "/ffmpeg/BUILD-FFmpeg-linux.txt",
  license: "/ffmpeg/LICENSE-FFmpeg.txt",
  openh264: "/ffmpeg/LICENSE-OpenH264.txt",
} as const;

export const content = {
  en: {
    lang: "en",
    other: "es",
    switchLabel: "Español",
    theme: { system: "Theme: system", light: "Theme: light", dark: "Theme: dark" },
    consent: {
      text: "May this website use Google Analytics cookies to count visits? The app never tracks you.",
      accept: "Accept",
      decline: "Decline",
    },
    routes: { home: "/", privacy: "/privacy", support: "/support", ffmpeg: "/ffmpeg", stats: "/stats" },
    meta: {
      title: "Cuts: cut your best moments into clips",
      image: "/og-en.png",
      description:
        "An app for Mac, iPhone, Windows and Linux to mark the best moments of a long video and export them as short clips, ready for an Instagram carousel.",
    },
    home: {
      tagline: "Cut your best moments into clips",
      intro:
        "Cuts listens to your set, video or audio, finds the drops and turns them into clips for your Instagram carousel.",
      free: "Free",
      requirements: { mac: "macOS 13 or later", windows: "Windows 10 or later", linux: "AppImage x86_64" },
      download: { mac: "Download for Mac", windows: "Download for Windows", linux: "Download for Linux", also: "Also for" },
      brew: "Or with Homebrew:",
      copy: "Copy",
      copied: "Copied",
      appStore: { link: "Mac App Store" },
      iphone: {
        link: "iPhone",
        title: "Also on your iPhone",
        text: "Record your set on your phone, cut the best moments into a carousel and post it. No computer needed: the iPhone app suggests the drops, frames each clip and exports the carousel to Photos.",
        alts: {
          cut: "Cuts on iPhone: the video, the timeline with ten suggested clips and the carousel",
          carousel: "The carousel expanded, with every clip in posting order",
          home: "Opening a set from Photos or Files, with the recent videos below",
        },
        download: "Download on the App Store",
        requirements: "iOS 18 or later",
      },
      platforms: { mac: "Mac", windows: "Windows", linux: "Linux" },
      version: `Version ${VERSION}`,
      downloads: { one: "new install", other: "new installs" },
      dropsTitle: "Let Cuts find the drops",
      dropsText:
        "Press Suggest moments and Cuts listens to the whole session. It spots every breakdown and the moment the track comes back in full, the drop, and picks the strongest ones, spread across the set. Each becomes a clip with the build-up before and the mix after, ready to fine-tune or remove like any other.",
      dropsAlt: "Pressing Suggest moments: Cuts adds ten clips spread across the whole session",
      audioTitle: "Only have the audio? Cuts makes the video",
      audioText:
        "Open the recording of your set as MP3, WAV, M4A, AAC or FLAC and pick a background: a photo, your cover art or a looping video. Add the real waveform of the audio and a progress bar, each in its own colour, and place them on the picture. Cut clips for the carousel as usual, or export the full recording as one video, in 16:9 for YouTube.",
      audioAlt: "Opening an MP3, adding a cover as the background and turning on the waveform and the progress bar",
      featuresTitle: "What it does",
      features: [
        {
          title: "Mark",
          items: [
            "Mark clips while you listen with [I] and [O]. Play or pause with [Space].",
            "Every mark lands on the nearest kick. Hold [⌥] (Alt on Windows and Linux) to mark exactly where you are. A dragged edge stays exactly where you leave it.",
            "Split the clip under the playhead in two with [S].",
            "Step through the clips with [↑] and [↓], and move the start or end of the selected one to the playhead with [⇧I] and [⇧O].",
            "Clips up to 59 seconds are carousel-ready. Longer ones are allowed for regular posts.",
          ],
        },
        {
          title: "Timeline",
          items: [
            "Video frames and the audio waveform, like in a video editor.",
            "Drag clips and their edges, and zoom in to fine-tune to the second.",
            "While you mark, the clip's seconds count up and change colour past 59.",
            "On Mac, open all the videos of a session at once: each name shows on the timeline and you cut from all of them.",
          ],
        },
        {
          title: "Fades and format",
          items: [
            "Fades to black or white, and smooth audio fades, per clip.",
            "The audio fade is a volume line on the waveform: drag its handles from half a second to five.",
            "Original, or 4:5, 1:1 and 9:16 at 1080 px: drag the frame to choose the shot, or fit the whole video over a blurred background.",
            "Put a PNG over every clip, like your logo or your handle: drag it on the video and pull a corner, or pinch on iPhone, to resize it.",
          ],
        },
        {
          title: "Export",
          items: [
            "Export in one click and watch each clip tick off in the list. Hover the button to stop.",
            "Reorder clips by dragging. The order in the list is the order you post.",
            "Export just the clips you pick with [⌘]-click (Ctrl on Windows and Linux), each with its carousel number.",
            "The first clip starts on a real frame, so the cover is never black.",
            "Save the current frame as a photo from the File menu, framed like the clips, to open the carousel.",
            "Cuts remembers your fades, format and folder for the next video.",
            "Reopen your last videos from the start screen, with the clips you marked.",
          ],
        },
      ],
      shortcuts: "Press [?] to see every keyboard shortcut.",
      closingTitle: "Try it on your next session",
      privacyTitle: "Private by design",
      privacy: "Everything happens on your computer. No account, no uploads, no tracking.",
      timelineTitle: "A timeline like a video editor",
      timelineText:
        "Frames and the waveform show where every moment is. The clip you select stays clear, with edges you can drag and its fades drawn at each end.",
      timelineAlt: "Close-up of the timeline: video frames, audio waveform and a selected clip with its edges",
      framingTitle: "Framed for Instagram",
      framingText: "In 4:5, 1:1 or 9:16, drag the frame over the video to choose what stays in shot, clip by clip.",
      framingAlt: "Cuts in 4:5 format with the crop frame over the video",
      darkTitle: "Light or dark",
      darkText: "Cuts follows your system's light or dark appearance.",
      darkAlt: "Cuts in dark mode",
    },
    privacy: {
      title: "Privacy policy",
      updated: `Last updated ${UPDATED}`,
      sections: [
        {
          heading: "The app",
          body: [
            "Cuts does not collect, store or share any personal data. It has no accounts, analytics, advertising or third-party SDKs.",
            "Cuts only connects to the internet to check for new versions: when it opens and every two hours, it asks GitHub, where its releases are published, whether there is a newer one, and downloads it if there is. GitHub receives technical request data, such as your IP address, to answer. The Mac App Store and Microsoft Store versions never do this, as their store updates them.",
            "Your videos never leave your computer. Cuts reads the video you open and writes the exported clips to the folder you choose, by default Cuts inside your Movies or Videos folder.",
            "So you can pick up where you left off, Cuts saves on your computer the clips you mark in each video: their times, order and settings. This stays on your computer, is never sent anywhere, and is deleted when you remove all the clips of a video or uninstall the app.",
            "To remove everything Cuts creates, delete the exported clips and uninstall the app.",
          ],
        },
        {
          heading: "The iPhone app",
          body: [
            "Cuts for iPhone does not collect, store or share any personal data either, and it never connects to the internet itself.",
            "To open a video, Cuts asks for access to your Photos. It reads the original video you choose, without copying it, and saves the clips you export to an album called Cuts. If the video is only in iCloud, Photos downloads it from iCloud for you, under Apple's privacy policy.",
            "Videos you choose from the Files app, including iCloud Drive, are opened where they are. Cuts keeps a reference to them so they appear again under Recent.",
            "Everything else happens on your iPhone: listening to the audio, the thumbnails and the export. The clips you mark in each video, the list of recent videos and your settings stay on your iPhone and are deleted when you delete the app.",
            "Open Instagram only opens the Instagram app. Cuts never posts anything for you.",
          ],
        },
        {
          heading: "This website",
          body: [
            "This website is hosted on Vercel, which processes technical request data, such as your IP address, to deliver the pages.",
            "If you accept, the website uses Google Analytics, a service of Google Ireland Limited, to count visits and see which pages are read. It sets cookies (_ga and _ga_ followed by an ID) that last up to two years and sends Google data such as the pages you visit, your browser, device and approximate location. Google may process this data outside the European Union under its standard contractual clauses. If you decline, or until you answer, Google Analytics is never loaded.",
            "The website also stores your language, your answer about analytics for six months, and, in your browser only, your light or dark theme.",
            "You can change your answer at any time with Cookies at the bottom of every page, which also deletes the Google Analytics cookies.",
          ],
        },
        {
          heading: "Contact",
          body: [`Questions about privacy: ${CONTACT}.`],
        },
      ],
    },
    support: {
      title: "Support",
      email: "Email support",
      body: [
        `For help, bug reports or feature ideas, write to ${CONTACT}. Please include your system and its version (macOS, Windows, Linux or iOS) and, if you can, the file type of the video you were using.`,
        "Clips are saved by default to Cuts › the name of your video, inside your Movies folder on Mac or your Videos folder on Windows and Linux. You can choose another folder from the Folder field before exporting.",
        "On iPhone, clips are saved to an album called Cuts in Photos, in carousel order.",
      ],
    },
    ffmpeg: {
      title: "FFmpeg",
      body: [
        "Cuts includes FFmpeg, built from the official source code without any GPL or non-free components, and licensed under the GNU Lesser General Public License version 2.1.",
        "On Linux, Cuts encodes H.264 with OpenH264, built from Cisco's official source code and licensed under the BSD 2-Clause license.",
        "The exact source code and build details used for the app are available here:",
      ],
      links: {
        source: "FFmpeg 9.0.2 source code",
        build: "Build details for Mac",
        buildWindows: "Build details for Windows",
        buildLinux: "Build details for Linux",
        license: "License (LGPL v2.1)",
        openh264: "OpenH264 license (BSD 2-Clause)",
      },
    },
    stats: {
      title: "How many people install Cuts",
      lede: "Cuts has no telemetry, so it doesn't know who uses it. What it can count is how many times each installer is downloaded from GitHub and how many first downloads Apple reports from the App Store. These figures come from that.",
      total: "New installs since {date}, updates and bots left out",
      mac: "Mac",
      windows: "Windows",
      ios: "iPhone",
      lastWeek: "in the last 7 days",
      lastMonth: "in the last 30 days",
      weeklyTitle: "New installs per week",
      partialWeek: "Partial week",
      usageTitle: "Computers using Cuts",
      usageFigure: { one: "computer updated to {version}", other: "computers updated to {version}" },
      usageText: "The computers that updated to the same version, the most downloaded one of each week. It is a minimum, because anyone who does not open Cuts on those days is not counted.",
      versionsTitle: "Latest versions",
      versionsText: "How many Macs and PCs updated to each version and how many new installs it brought.",
      versionsVersion: "Version",
      versionsUpdates: "Updates",
      versionsInstalls: "New installs",
      howTitle: "How it's counted",
      how: [
        "On Mac only the .dmg installer counts. Updates download another file, so they don't mix. Installing or upgrading with Homebrew also downloads the .dmg.",
        "On Windows the installer is also the update, but every update also downloads a small file a new install never needs. Taking it off leaves the new installs.",
        "Each version gets one or two downloads from bots that fetch every file. They are taken off using a file no person needs.",
        "Linux is not counted. Bots outnumber people there and there is no way to tell them apart.",
        "The iPhone and Mac App Store figures are the first downloads Apple reports, which arrive a day or two late. Updates and re-downloads are left out.",
        "The Microsoft Store version is not counted.",
      ],
      measuredSince: "GitHub only keeps today's total. Everything before {date} is rebuilt from each version's date, and since then a snapshot is stored every day.",
      error: "The figures could not be loaded. Try reloading the page.",
    },
    footer: { privacy: "Privacy", support: "Support", ffmpeg: "FFmpeg", stats: "Stats", cookies: "Cookies", github: "GitHub", by: "Made by" },
  },
  es: {
    lang: "es",
    other: "en",
    switchLabel: "English",
    theme: { system: "Tema: sistema", light: "Tema: claro", dark: "Tema: oscuro" },
    consent: {
      text: "¿Puede esta web usar cookies de Google Analytics para contar las visitas? La app nunca te rastrea.",
      accept: "Aceptar",
      decline: "Rechazar",
    },
    routes: { home: "/es", privacy: "/es/privacidad", support: "/es/soporte", ffmpeg: "/es/ffmpeg", stats: "/es/estadisticas" },
    meta: {
      title: "Cuts: corta tus mejores momentos en clips",
      image: "/og-es.png",
      description:
        "Una app para Mac, iPhone, Windows y Linux que marca los mejores momentos de un vídeo largo y los exporta como clips cortos, listos para un carrusel de Instagram.",
    },
    home: {
      tagline: "Corta tus mejores momentos en clips",
      intro:
        "Cuts escucha tu sesión, vídeo o audio, encuentra los subidones y los convierte en clips para tu carrusel de Instagram.",
      free: "Gratis",
      requirements: { mac: "macOS 13 o posterior", windows: "Windows 10 o posterior", linux: "AppImage x86_64" },
      download: { mac: "Descargar para Mac", windows: "Descargar para Windows", linux: "Descargar para Linux", also: "También para" },
      brew: "O con Homebrew:",
      copy: "Copiar",
      copied: "Copiado",
      appStore: { link: "Mac App Store" },
      iphone: {
        link: "iPhone",
        title: "También en tu iPhone",
        text: "Graba tu sesión con el móvil, corta los mejores momentos en un carrusel y publícalo. Sin ordenador: la app del iPhone sugiere los subidones, encuadra cada clip y exporta el carrusel a Fotos.",
        alts: {
          cut: "Cuts en el iPhone: el vídeo, la línea de tiempo con diez clips sugeridos y el carrusel",
          carousel: "El carrusel ampliado, con todos los clips en el orden de publicación",
          home: "Abriendo una sesión desde Fotos o Archivos, con los vídeos recientes debajo",
        },
        download: "Descargar en la App Store",
        requirements: "iOS 18 o posterior",
      },
      platforms: { mac: "Mac", windows: "Windows", linux: "Linux" },
      version: `Versión ${VERSION}`,
      downloads: { one: "instalación nueva", other: "instalaciones nuevas" },
      dropsTitle: "Cuts encuentra los subidones por ti",
      dropsText:
        "Pulsa Sugerir momentos y Cuts escucha la sesión entera. Detecta cada bajón y el momento en que la pista vuelve con toda su fuerza, el drop, y se queda con los más intensos, repartidos por todo el set. Cada uno se convierte en un clip con la subida antes y la mezcla después, listo para retocarlo o quitarlo como cualquier otro.",
      dropsAlt: "Al pulsar Sugerir momentos, Cuts añade diez clips repartidos por toda la sesión",
      audioTitle: "¿Solo tienes el audio? Cuts hace el vídeo",
      audioText:
        "Abre la grabación de tu sesión en MP3, WAV, M4A, AAC o FLAC y elige un fondo: una foto, tu portada o un vídeo en bucle. Añade la onda real del audio y una barra de progreso, cada una con su color, y colócalas sobre la imagen. Corta clips para el carrusel como siempre, o exporta la grabación completa en un solo vídeo, en 16:9 para YouTube.",
      audioAlt: "Al abrir un MP3, se añade una portada de fondo y se activan la onda y la barra de progreso",
      featuresTitle: "Qué hace",
      features: [
        {
          title: "Marcar",
          items: [
            "Marca clips mientras escuchas con [I] y [O]. Reproduce o pausa con [Espacio].",
            "Cada marca cae en el golpe más cercano. Mantén [⌥] (Alt en Windows y Linux) para marcar justo donde estás. Un borde que arrastras se queda justo donde lo sueltas.",
            "Parte en dos el clip bajo el cursor con [S].",
            "Recorre los clips con [↑] y [↓], y lleva el inicio o el fin del seleccionado al cursor con [⇧I] y [⇧O].",
            "Los clips de hasta 59 segundos valen para carrusel. Los más largos, para publicaciones normales.",
          ],
        },
        {
          title: "Línea de tiempo",
          items: [
            "Fotogramas del vídeo y forma de onda del audio, como en un editor de vídeo.",
            "Arrastra los clips y sus bordes, y haz zoom para afinar al segundo.",
            "Mientras marcas, los segundos del clip se cuentan y cambian de color al pasar de 59.",
            "En Mac, abre todos los vídeos de una sesión a la vez: cada nombre aparece en la línea de tiempo y cortas de todos.",
          ],
        },
        {
          title: "Fundidos y formato",
          items: [
            "Fundidos a negro o a blanco, y fundidos de audio suaves, en cada clip.",
            "El fundido de audio es una línea de volumen sobre la onda: arrastra sus tiradores de medio segundo a cinco.",
            "Original, o 4:5, 1:1 y 9:16 a 1080 px: arrastra el recuadro para elegir el plano, o encaja el vídeo entero sobre un fondo desenfocado.",
            "Pon un PNG encima de todos los clips, como tu logo o tu usuario: arrástralo sobre el vídeo y tira de una esquina, o pellizca en el iPhone, para cambiar su tamaño.",
          ],
        },
        {
          title: "Exportar",
          items: [
            "Exporta en un clic y mira cómo se marca cada clip en la lista. Pasa el cursor por el botón para detenerla.",
            "Ordena los clips arrastrándolos. El orden de la lista es el orden en que publicas.",
            "Exporta solo los clips que elijas con [⌘]-clic (Ctrl en Windows y Linux), cada uno con su número del carrusel.",
            "El primer clip empieza con imagen, así la portada nunca sale negra.",
            "Guarda el fotograma actual como foto desde el menú Archivo, con el mismo encuadre, para abrir el carrusel.",
            "Cuts recuerda tus fundidos, formato y carpeta para el siguiente vídeo.",
            "Vuelve a abrir tus últimos vídeos desde la pantalla de inicio, con los clips que marcaste.",
          ],
        },
      ],
      shortcuts: "Pulsa [?] para ver todos los atajos de teclado.",
      closingTitle: "Pruébala con tu próxima sesión",
      privacyTitle: "Privada por diseño",
      privacy: "Todo ocurre en tu ordenador. Sin cuentas, sin subidas, sin rastreo.",
      timelineTitle: "Una línea de tiempo como la de un editor de vídeo",
      timelineText:
        "Los fotogramas y la forma de onda te enseñan dónde está cada momento. El clip que seleccionas se ve limpio, con bordes que puedes arrastrar y sus fundidos dibujados en cada extremo.",
      timelineAlt: "Detalle de la línea de tiempo: fotogramas, forma de onda y un clip seleccionado con sus bordes",
      framingTitle: "Encuadrado para Instagram",
      framingText: "En 4:5, 1:1 o 9:16, arrastra el recuadro sobre el vídeo para elegir qué queda en el plano, clip a clip.",
      framingAlt: "Cuts en formato 4:5 con el recuadro de recorte sobre el vídeo",
      darkTitle: "Claro u oscuro",
      darkText: "Cuts sigue la apariencia clara u oscura de tu sistema.",
      darkAlt: "Cuts en modo oscuro",
    },
    privacy: {
      title: "Política de privacidad",
      updated: `Última actualización: ${UPDATED}`,
      sections: [
        {
          heading: "La app",
          body: [
            "Cuts no recopila, guarda ni comparte ningún dato personal. No tiene cuentas, analítica, publicidad ni SDK de terceros.",
            "Cuts solo se conecta a internet para buscar nuevas versiones: al abrirse y cada dos horas pregunta a GitHub, donde se publican sus versiones, si hay una más reciente y, si la hay, la descarga. GitHub recibe datos técnicos de la petición, como tu dirección IP, para responder. Las versiones de la Mac App Store y de Microsoft Store nunca lo hacen, porque las actualiza su tienda.",
            "Tus vídeos nunca salen de tu ordenador. Cuts lee el vídeo que abres y guarda los clips en la carpeta que elijas, por defecto Cuts dentro de tu carpeta Películas o Vídeos.",
            "Para que puedas seguir donde lo dejaste, Cuts guarda en tu ordenador los clips que marcas en cada vídeo: sus tiempos, su orden y sus ajustes. Esto se queda en tu ordenador, nunca se envía a ningún sitio y se borra cuando eliminas todos los clips de un vídeo o desinstalas la app.",
            "Para borrar todo lo que crea Cuts, elimina los clips exportados y desinstala la app.",
          ],
        },
        {
          heading: "La app de iPhone",
          body: [
            "Cuts para iPhone tampoco recopila, guarda ni comparte ningún dato personal, y nunca se conecta a internet por su cuenta.",
            "Para abrir un vídeo, Cuts pide acceso a tus Fotos. Lee el vídeo original que eliges, sin copiarlo, y guarda los clips que exportas en un álbum llamado Cuts. Si el vídeo solo está en iCloud, Fotos lo descarga de iCloud por ti, según la política de privacidad de Apple.",
            "Los vídeos que eliges desde la app Archivos, incluido iCloud Drive, se abren donde están. Cuts guarda una referencia a ellos para que vuelvan a aparecer en Recientes.",
            "Todo lo demás ocurre en tu iPhone: escuchar el audio, las miniaturas y la exportación. Los clips que marcas en cada vídeo, la lista de vídeos recientes y tus ajustes se quedan en tu iPhone y se borran al eliminar la app.",
            "Abrir Instagram solo abre la app de Instagram. Cuts nunca publica nada por ti.",
          ],
        },
        {
          heading: "Esta web",
          body: [
            "Esta web está alojada en Vercel, que procesa datos técnicos de las peticiones, como tu dirección IP, para servir las páginas.",
            "Si aceptas, la web usa Google Analytics, un servicio de Google Ireland Limited, para contar las visitas y ver qué páginas se leen. Guarda cookies (_ga y _ga_ seguida de un identificador) que duran hasta dos años y envía a Google datos como las páginas que visitas, tu navegador, tu dispositivo y tu ubicación aproximada. Google puede tratar estos datos fuera de la Unión Europea con sus cláusulas contractuales tipo. Si rechazas, o mientras no respondas, Google Analytics nunca se carga.",
            "La web también guarda tu idioma, tu respuesta sobre la analítica durante seis meses y, solo en tu navegador, el tema claro u oscuro.",
            "Puedes cambiar tu respuesta cuando quieras con Cookies, al pie de cada página, que además borra las cookies de Google Analytics.",
          ],
        },
        {
          heading: "Contacto",
          body: [`Dudas sobre privacidad: ${CONTACT}.`],
        },
      ],
    },
    support: {
      title: "Soporte",
      email: "Escribir a soporte",
      body: [
        `Para ayuda, errores o ideas, escribe a ${CONTACT}. Indica tu sistema y su versión (macOS, Windows, Linux o iOS) y, si puedes, el tipo de archivo del vídeo que usabas.`,
        "Los clips se guardan por defecto en Cuts › el nombre de tu vídeo, dentro de tu carpeta Películas en Mac o Vídeos en Windows y Linux. Puedes elegir otra carpeta en el campo Carpeta antes de exportar.",
        "En el iPhone, los clips se guardan en un álbum llamado Cuts en Fotos, en el orden del carrusel.",
      ],
    },
    ffmpeg: {
      title: "FFmpeg",
      body: [
        "Cuts incluye FFmpeg, compilado desde el código oficial sin componentes GPL ni non-free, con licencia GNU Lesser General Public License versión 2.1.",
        "En Linux, Cuts codifica H.264 con OpenH264, compilado desde el código oficial de Cisco, con licencia BSD 2-Clause.",
        "El código fuente exacto y los detalles de compilación que usa la app están aquí:",
      ],
      links: {
        source: "Código fuente de FFmpeg 9.0.2",
        build: "Detalles de compilación para Mac",
        buildWindows: "Detalles de compilación para Windows",
        buildLinux: "Detalles de compilación para Linux",
        license: "Licencia (LGPL v2.1)",
        openh264: "Licencia de OpenH264 (BSD 2-Clause)",
      },
    },
    stats: {
      title: "Cuánta gente instala Cuts",
      lede: "Cuts no tiene telemetría, así que no sabe quién lo usa. Lo que sí puede contar es cuántas veces se baja cada instalador en GitHub y cuántas primeras descargas comunica Apple de la App Store. Con eso salen estas cifras.",
      total: "Instalaciones nuevas desde el {date}, sin actualizaciones ni bots",
      mac: "Mac",
      windows: "Windows",
      ios: "iPhone",
      lastWeek: "en los últimos 7 días",
      lastMonth: "en los últimos 30 días",
      weeklyTitle: "Instalaciones nuevas por semana",
      partialWeek: "Semana incompleta",
      usageTitle: "Equipos que usan Cuts",
      usageFigure: { one: "equipo se actualizó a la {version}", other: "equipos se actualizaron a la {version}" },
      usageText: "Los equipos que se actualizaron a una misma versión, la más descargada de cada semana. Es un mínimo, porque quien no abre Cuts esos días no cuenta.",
      versionsTitle: "Últimas versiones",
      versionsText: "Cuántos Mac y PC se actualizaron a cada versión y cuántas instalaciones nuevas trajo.",
      versionsVersion: "Versión",
      versionsUpdates: "Actualizaciones",
      versionsInstalls: "Instalaciones nuevas",
      howTitle: "Cómo se cuenta",
      how: [
        "En Mac solo cuenta el instalador .dmg. Las actualizaciones bajan otro fichero, así que no se mezclan. Instalar o actualizar con Homebrew también baja el .dmg.",
        "En Windows el instalador también es la actualización, pero cada actualización baja además un fichero pequeño que una instalación nueva no necesita. Restándolo quedan las instalaciones nuevas.",
        "Cada versión recibe una o dos descargas de programas automáticos que se bajan todos los ficheros. Se restan usando un fichero que ninguna persona necesita.",
        "Linux no se cuenta. Allí las descargas automáticas superan a las de personas y no hay forma de separarlas.",
        "Las cifras del iPhone y de la Mac App Store son las primeras descargas que comunica Apple, que llegan con uno o dos días de retraso. Actualizaciones y redescargas quedan fuera.",
        "La versión de Microsoft Store no se cuenta.",
      ],
      measuredSince: "GitHub solo guarda el total de hoy. Lo anterior al {date} está reconstruido con la fecha de cada versión, y desde entonces se guarda una foto cada día.",
      error: "No se han podido cargar las cifras. Prueba a recargar la página.",
    },
    footer: { privacy: "Privacidad", support: "Soporte", ffmpeg: "FFmpeg", stats: "Estadísticas", cookies: "Cookies", github: "GitHub", by: "Hecho por" },
  },
} as const;

export type Content = (typeof content)[Lang];
