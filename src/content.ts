export type Lang = 'en' | 'es'
type T = Record<Lang, string>

export const EMAIL = 'alonso.antun@gmail.com'
export const GITHUB = 'https://github.com/iviFree'

export const ui = {
  skip: { en: 'Skip to content', es: 'Saltar al contenido' },
  navLabel: { en: 'Main', es: 'Principal' },
  nav: {
    work: { en: 'Work', es: 'Proyectos' },
    approach: { en: 'Approach', es: 'Enfoque' },
    experience: { en: 'Experience', es: 'Experiencia' },
    contact: { en: 'Contact', es: 'Contacto' },
  },
  langSwitch: { en: 'Ver en español', es: 'View in English' },
  langShort: { en: 'ES', es: 'EN' },
  home: { en: 'Alonso Antúnez, home', es: 'Alonso Antúnez, inicio' },
  motionToggle: { en: 'Motion', es: 'Movimiento' },
  metaDescription: {
    en: 'Alonso Antúnez is an Accessibility UX Engineer at Thomson Reuters and front-end developer in Mexico City. 15+ years designing and building inclusive web experiences.',
    es: 'Alonso Antúnez es ingeniero de accesibilidad y UX en Thomson Reuters y desarrollador front-end en la Ciudad de México. Más de 15 años diseñando y construyendo experiencias web inclusivas.',
  },

  heroEyebrow: { en: 'Accessibility UX Engineer · Mexico City', es: 'Ingeniero de accesibilidad y UX · Ciudad de México' },
  heroTitle: {
    en: 'I build digital products that feel like your brand and work for everyone.',
    es: 'Construyo productos digitales que se sienten como tu marca y funcionan para todas las personas.',
  },
  heroBody: {
    en: "Accessibility UX Engineer at Thomson Reuters, with a Master's in Software Development Management. For more than 15 years I've brought together brand research, UX/UI and engineering for Totalplay, Google, TikTok LIVE and El Palacio de Hierro, with AI built into how I work.",
    es: 'Ingeniero de accesibilidad y UX en Thomson Reuters, con maestría en Dirección de Desarrollo de Software. Desde hace más de 15 años uno investigación de marca, UX/UI e ingeniería para Totalplay, Google, TikTok LIVE y El Palacio de Hierro, con la IA integrada a mi forma de trabajar.',
  },
  heroCtaWork: { en: 'See my work', es: 'Ver proyectos' },
  heroCtaContact: { en: "Let's talk", es: 'Hablemos' },
  heroBig: { en: 'Accessible', es: 'Accesible' },

  marqueeLabel: { en: 'Brands I have worked with', es: 'Marcas con las que he trabajado' },
  pause: { en: 'Pause moving logos', es: 'Pausar logos en movimiento' },
  play: { en: 'Play moving logos', es: 'Reanudar logos en movimiento' },

  nowLabel: { en: 'Now', es: 'Hoy' },
  nowTitle: {
    en: 'Making Thomson Reuters products work for everyone.',
    es: 'Hago que los productos de Thomson Reuters funcionen para todas las personas.',
  },
  nowBody: {
    en: 'I’m an Accessibility UX Engineer in Thomson Reuters’ Engineering organization. Day to day I find and fix the accessibility issues in our products, and I research reusable solutions so teams don’t have to solve the same problem twice.',
    es: 'Soy ingeniero de accesibilidad y UX en el área de Ingeniería de Thomson Reuters. En el día a día encuentro y corrijo los problemas de accesibilidad de nuestros productos, e investigo soluciones reutilizables para que los equipos no tengan que resolver dos veces el mismo problema.',
  },
  nowHighlights: [
    {
      t: { en: 'Accessibility fixes', es: 'Corrección de accesibilidad' },
      d: {
        en: 'Screen reader announcements, colour contrast, keyboard navigation and focus: I diagnose and fix the issues that keep people out.',
        es: 'Lo que el lector de pantalla no anuncia, el contraste de color, la navegación con teclado y el foco: diagnostico y corrijo lo que deja fuera a las personas.',
      },
    },
    {
      t: { en: 'Accessible patterns research', es: 'Investigación de patrones accesibles' },
      d: {
        en: 'Reusable React accessibility hooks. Current prototype: a form that takes you straight to a single error, or shows an error summary when there are several, with an Alt + E shortcut that jumps only between the fields that need fixing.',
        es: 'Hooks de accesibilidad reutilizables en React. Prototipo actual: un formulario que te lleva directo al error cuando hay uno, o muestra un resumen cuando hay varios, con el atajo Alt + E para saltar solo entre los campos por corregir.',
      },
    },
    {
      t: { en: 'Design system education', es: 'Formación en el design system' },
      d: {
        en: 'I designed and built the tutorials section of the company’s design system in Storybook: how to implement its components in code and design, connect them and use their API.',
        es: 'Diseñé y desarrollé la sección de tutoriales del design system de la empresa en Storybook: cómo implementar sus componentes en código y en diseño, conectarlos y usar su API.',
      },
    },
  ],
  stats: [
    { n: '15+', label: { en: 'years designing and building for the web', es: 'años diseñando y desarrollando web' } },
    { n: '30+', label: { en: 'brands, agencies and institutions', es: 'marcas, agencias e instituciones' } },
    { n: 'AA', label: { en: 'WCAG 2.2 as my everyday baseline', es: 'WCAG 2.2 como mínimo, siempre' } },
  ],

  workLabel: { en: 'Selected work', es: 'Proyectos destacados' },
  workTitle: { en: 'Brands, products and the part I played in them.', es: 'Marcas, productos y lo que hice en cada uno.' },
  role: { en: 'Role', es: 'Rol' },
  year: { en: 'Year', es: 'Año' },
  stack: { en: 'Stack', es: 'Tecnología' },
  challenge: { en: 'The challenge', es: 'El reto' },
  whatIDid: { en: 'What I did', es: 'Qué hice' },
  readCase: { en: 'Read the case', es: 'Leer el caso' },
  closeCase: { en: 'Close the case', es: 'Cerrar el caso' },
  viewCase: { en: 'View the case', es: 'Ver el caso' },
  cursorView: { en: 'View', es: 'Ver' },
  caseLabel: { en: 'Case study', es: 'Caso de estudio' },
  allWork: { en: 'All work', es: 'Todo el trabajo' },
  nextProject: { en: 'Next project', es: 'Siguiente proyecto' },
  notFoundLabel: { en: 'Error 404', es: 'Error 404' },
  notFoundTitle: { en: 'Signal lost.', es: 'Señal perdida.' },
  notFoundBody: {
    en: 'This page doesn’t exist, or it moved. Everything else is still on air.',
    es: 'Esta página no existe o se movió. Todo lo demás sigue al aire.',
  },
  notFoundCta: { en: 'Back to home', es: 'Volver al inicio' },
  bootLines: [
    'init display :: instrument-sans/wdth',
    'mount a11y layer :: wcag 2.2 aa',
    'calibrate signal :: rgb split 1.5px',
    'load cases :: ok',
  ],
  visit: { en: 'Visit site', es: 'Ver sitio' },
  opensNew: { en: '(opens in a new tab)', es: '(se abre en otra pestaña)' },

  moreLabel: { en: 'More projects', es: 'Más proyectos' },

  introLabel: { en: 'Alonso Antúnez · Portfolio 2026', es: 'Alonso Antúnez · Portafolio 2026' },
  introTitle: { en: 'Where engineering meets brand.', es: 'Donde la ingeniería se encuentra con la marca.' },
  introBody: {
    en: 'Accessibility, UX and software development for products people trust.',
    es: 'Accesibilidad, UX y desarrollo de software para productos en los que la gente confía.',
  },
  scrollCue: { en: 'Scroll to enter', es: 'Desliza para entrar' },
  skipIntro: { en: 'Skip intro', es: 'Saltar intro' },

  approachLabel: { en: 'Approach', es: 'Enfoque' },
  approachTitle: { en: 'Good design is the one nobody gets left out of.', es: 'El buen diseño es el que no deja a nadie fuera.' },
  principles: [
    {
      t: { en: 'Accessible from the first sketch', es: 'Accesible desde el primer boceto' },
      d: {
        en: 'Accessibility is cheaper and better as a design decision than as a fix at the end. I bring it into flows, wireframes and components from day one.',
        es: 'La accesibilidad sale mejor y más barata como decisión de diseño que como parche al final. La meto desde los flujos, los wireframes y los componentes.',
      },
    },
    {
      t: { en: 'Semantic HTML first', es: 'Primero, HTML semántico' },
      d: {
        en: 'Native elements give keyboard support, focus and meaning for screen readers for free. ARIA only fills the gaps, never replaces them.',
        es: 'Los elementos nativos ya traen soporte de teclado, foco y significado para lectores de pantalla. ARIA solo llena huecos, nunca los sustituye.',
      },
    },
    {
      t: { en: 'Motion with consent', es: 'Movimiento con permiso' },
      d: {
        en: 'Animation should guide, not distract. This site turns off parallax and movement when your system asks for reduced motion, and the Motion switch at the top stops every animation and glitch.',
        es: 'La animación debe guiar, no distraer. Este sitio apaga el parallax y el movimiento si tu sistema pide reducirlo, y el botón Movimiento de arriba detiene todas las animaciones y glitches.',
      },
    },
    {
      t: { en: 'AI speeds me up; testing keeps it honest', es: 'La IA me acelera; las pruebas lo mantienen honesto' },
      d: {
        en: 'I use AI every day to prototype and build faster, but the logic, the decisions and the accessibility review stay with me: keyboard only, NVDA, VoiceOver, 400% zoom and contrast checks before anything ships.',
        es: 'Uso IA todos los días para prototipar y construir más rápido, pero la lógica, las decisiones y la revisión de accesibilidad son mías: solo teclado, NVDA, VoiceOver, zoom al 400% y revisión de contraste antes de publicar.',
      },
    },
  ],
  siteFeaturesLabel: { en: 'Built into this site', es: 'Lo que tiene este sitio' },
  siteFeatures: {
    en: ['Skip link and landmarks', 'Visible keyboard focus', 'AA colour contrast', 'Reduced-motion support', 'Motion on/off switch', 'Pausable marquee', 'Readable at 400% zoom'],
    es: ['Enlace para saltar y regiones', 'Foco de teclado visible', 'Contraste AA', 'Respeta "reducir movimiento"', 'Botón para apagar el movimiento', 'Carrusel con pausa', 'Legible con zoom al 400%'],
  },

  capLabel: { en: 'What I do', es: 'Qué hago' },
  capabilities: [
    {
      t: { en: 'Accessibility', es: 'Accesibilidad' },
      items: {
        en: ['WCAG 2.2 audits', 'Remediation plans', 'Accessible components and ARIA patterns', 'Screen reader and keyboard testing', 'Training and guidance for teams'],
        es: ['Auditorías WCAG 2.2', 'Planes de corrección', 'Componentes accesibles y patrones ARIA', 'Pruebas con lector de pantalla y teclado', 'Capacitación y guía para equipos'],
      },
    },
    {
      t: { en: 'UX / UI & Brand', es: 'UX / UI y marca' },
      items: {
        en: ['Brand research and corporate identity', 'User flows and wireframes', 'Prototyping', 'Interface design and design systems', 'Digital art direction'],
        es: ['Investigación de marca e identidad corporativa', 'Flujos y wireframes', 'Prototipos', 'Diseño de interfaces y sistemas de diseño', 'Dirección de arte digital'],
      },
    },
    {
      t: { en: 'Front-end', es: 'Front-end' },
      items: {
        en: ['Semantic HTML and modern CSS', 'JavaScript and React', 'Responsive, mobile-first builds', 'HTML email', 'Performance'],
        es: ['HTML semántico y CSS moderno', 'JavaScript y React', 'Sitios responsivos, mobile-first', 'Email en HTML', 'Rendimiento'],
      },
    },
    {
      t: { en: 'AI', es: 'IA' },
      items: {
        en: ['AI-assisted design and development', 'Rapid prototyping with AI', 'Turning business logic into working tools fast', 'Prompting and AI workflows', 'Reviewing AI-generated code for quality and accessibility'],
        es: ['Diseño y desarrollo asistidos por IA', 'Prototipos rápidos con IA', 'Convertir reglas de negocio en herramientas funcionales, rápido', 'Prompts y flujos de trabajo con IA', 'Revisión de código generado por IA: calidad y accesibilidad'],
      },
    },
  ],

  expLabel: { en: 'Experience', es: 'Experiencia' },
  expTitle: { en: 'From 3D and video to accessibility.', es: 'Del 3D y el video a la accesibilidad.' },
  eduLabel: { en: 'Education', es: 'Formación' },
  education: [
    { t: { en: "Master's in Software Development Management", es: 'Maestría en Dirección de Desarrollo de Software' }, s: 'Instituto de Estudios Universitarios (IEU) · 2026' },
    { t: { en: '6-month accessibility training program', es: 'Programa de formación en accesibilidad (6 meses)' }, s: 'Thomson Reuters' },
    { t: { en: 'BA in Advertising Design', es: 'Licenciatura en Diseño Publicitario' }, s: 'Instituto de Mercadotecnia y Publicidad' },
    { t: { en: 'Audio Engineering', es: 'Ingeniería en Audio' }, s: 'G. Martell' },
  ],
  now: { en: 'Now', es: 'Hoy' },

  contactLabel: { en: 'Contact', es: 'Contacto' },
  contactTitle: { en: "Let's build something everyone can use.", es: 'Construyamos algo que todos puedan usar.' },
  contactBody: {
    en: "Tell me about your product, your team or your accessibility goals. I'll bring the coffee.",
    es: 'Cuéntame de tu producto, tu equipo o tus metas de accesibilidad. El café lo pongo yo.',
  },
  resume: { en: 'Resume (PDF)', es: 'CV (PDF)' },
  archive: { en: 'Portfolio archive 2008–2020 (PDF)', es: 'Portafolio 2008–2020 (PDF)' },

  footer: {
    en: 'Designed and built in Mexico City with React, Motion and an AI-assisted workflow. Built to WCAG 2.2 AA: if something here doesn’t work for you, please tell me.',
    es: 'Diseñado y desarrollado en la Ciudad de México con React, Motion y un flujo de trabajo asistido por IA. Hecho con WCAG 2.2 AA: si algo aquí no te funciona, por favor avísame.',
  },
  backTop: { en: 'Back to top', es: 'Volver arriba' },
} satisfies Record<string, unknown>

export const brands = [
  'Thomson Reuters', 'Totalplay', 'Google', 'Waze', 'TikTok LIVE', 'El Palacio de Hierro', "Wendy's", 'Banco de Alimentos de México',
  'Internet NOX', 'CORPOGas', 'MUTEM', 'Vindow', 'Artifier', 'Manura',
]

export type Case = {
  id: string
  client: string
  via?: T
  summary: T
  role: T
  year: string
  stack: string
  img?: string
  alt?: T
  visual?: { big: string; label: T }
  challenge: T
  did: T
  url?: string
}

export const cases: Case[] = [
  {
    id: 'quinie-john',
    client: 'Quinie-John',
    via: { en: 'Own product · In development', es: 'Producto propio · En desarrollo' },
    summary: {
      en: 'A Liga MX prediction app, built end to end: brand, business rules, UX/UI and development.',
      es: 'Una app de quinielas de la Liga MX, hecha de punta a punta: marca, reglas de negocio, UX/UI y desarrollo.',
    },
    role: { en: 'Founder · Product, brand & engineering', es: 'Fundador · Producto, marca e ingeniería' },
    year: '2026',
    stack: 'Next.js · PWA · Encrypted data · AI-assisted development',
    img: '/work/quinie-john.webp',
    alt: {
      en: 'Quinie-John on a tablet and a phone, in its dark theme with lime green accents: the "My ticket" screen with Liga MX matches to pick home, draw or away, and the standings table with the prize pool.',
      es: 'Quinie-John en tableta y celular, en su tema oscuro con acentos verde lima: la pantalla "Mi boleto" con partidos de la Liga MX para elegir local, empate o visitante, y la tabla de posiciones con la bolsa del premio.',
    },
    challenge: {
      en: 'Friends’ football pools usually live in spreadsheets and group chats. The goal: a real product, with its own brand, clear rules and an experience people want to open every matchday.',
      es: 'Las quinielas entre amigos suelen vivir en hojas de cálculo y grupos de chat. El objetivo: un producto de verdad, con marca propia, reglas claras y una experiencia que den ganas de abrir cada jornada.',
    },
    did: {
      en: 'I’m doing all of it: brand research and corporate identity, the business rules and scoring system, the architecture, and the design and development of an installable web app with encrypted data.',
      es: 'Lo estoy haciendo todo: investigación de marca e identidad corporativa, las reglas de negocio y el sistema de puntos, la arquitectura, y el diseño y desarrollo de una app web instalable con datos cifrados.',
    },
  },
  {
    id: 'copa-live',
    client: 'TikTok LIVE · Copa LIVE',
    via: { en: 'Partner agency · Freelance', es: 'Agencia aliada · Freelance' },
    summary: {
      en: 'Guest access system for TikTok LIVE’s invite-only creator event: personal codes by email and check-in at the door.',
      es: 'Sistema de acceso para el evento exclusivo de creadores de TikTok LIVE: códigos personales por correo y registro en la entrada.',
    },
    role: { en: 'Solution design & development', es: 'Diseño de la solución y desarrollo' },
    year: '2025',
    stack: 'Web app · Unique access codes · Email · AI-assisted development',
    img: '/work/copa-live.webp',
    alt: {
      en: 'The Copa LIVE 2025 invitation in three languages side by side: pink background, Copa LIVE logo and the figures 160 creators, 17 regions, 5 challenges, 1 winner.',
      es: 'La invitación de Copa LIVE 2025 en tres idiomas lado a lado: fondo rosa, logo de Copa LIVE y las cifras 160 creadores, 17 regiones, 5 retos, 1 ganador.',
    },
    challenge: {
      en: 'Copa LIVE was an invite-only party for creators from across the Americas. The agency needed a reliable way to make sure only invited guests got in, without slowing down the line at the door.',
      es: 'Copa LIVE fue una fiesta solo con invitación para creadores de todo el continente. La agencia necesitaba una forma confiable de asegurar que solo entraran los invitados, sin hacer lenta la fila en la puerta.',
    },
    did: {
      en: 'I designed the logic and built the system end to end: each guest received a personal code by email; at the door, staff entered the code and the screen showed the guest’s details and social handle so they could verify the person against their TikTok profile before letting them in.',
      es: 'Diseñé la lógica y desarrollé el sistema completo: cada invitado recibía un código personal por correo; en la entrada, el staff capturaba el código y la pantalla mostraba los datos del invitado y su usuario para comprobar, con su perfil de TikTok, que era la persona correcta antes de dejarlo pasar.',
    },
  },
  {
    id: 'palacio',
    client: 'El Palacio de Hierro Polanco',
    via: { en: 'Partner agency · Freelance', es: 'Agencia aliada · Freelance' },
    summary: {
      en: 'Access and check-in system for the anniversary celebration of El Palacio de Hierro Polanco, with 1,500 to 2,000 guests.',
      es: 'Sistema de acceso y registro para la celebración de aniversario de El Palacio de Hierro Polanco, con 1,500 a 2,000 invitados.',
    },
    role: { en: 'All web development: access system, email and entry logic', es: 'Todo el desarrollo web: sistema de acceso, correo y lógica de entrada' },
    year: '2025',
    stack: 'Next.js · Supabase · HTML email · Single-use access codes · AI-assisted development',
    img: '/work/palacio.webp',
    alt: {
      en: 'Two screens of the entry system over a black and white photo of El Palacio de Hierro Polanco: the staff sign-in, and a code check showing "Access granted" with the guest’s name, email, time of entry and invitation type (sample data).',
      es: 'Dos pantallas del sistema de entrada sobre una foto en blanco y negro de El Palacio de Hierro Polanco: el acceso del personal y una verificación de código con "Acceso permitido", nombre, correo, hora de entrada y tipo de invitación (datos de ejemplo).',
    },
    challenge: {
      en: 'An event four times bigger than Copa LIVE, with special requirements from several of the people and teams involved, and no room for a bottleneck at the entrance.',
      es: 'Un evento cuatro veces más grande que Copa LIVE, con requerimientos especiales de varias de las personas y equipos involucrados, y sin margen para que se hiciera un cuello de botella en la entrada.',
    },
    did: {
      en: 'I did all the web development: the personal access codes, the email that delivered them to each guest, and the entry logic at the door. Staff sign in, type the guest’s code and instantly see who they are, whether the invitation is single or double, and if the code was already used. Each code works only once, with attempt limits and a strict security policy.',
      es: 'Hice todo el desarrollo web: los códigos de acceso personales, el correo con el que le llegaban a cada invitado y la lógica de entrada. El personal inicia sesión, escribe el código del invitado y ve al instante quién es, si su invitación es sencilla o doble y si el código ya se usó. Cada código sirve una sola vez, con límite de intentos y una política de seguridad estricta.',
    },
  },
  {
    id: 'totalplay',
    client: 'Totalplay',
    summary: {
      en: 'Front-end for the online sales site of one of Mexico’s largest internet and TV providers.',
      es: 'Front-end del sitio de venta en línea de uno de los proveedores de internet y TV más grandes de México.',
    },
    role: { en: 'Front-End Developer', es: 'Desarrollador front-end' },
    year: '2020',
    stack: 'HTML5 · CSS3 · jQuery · Bootstrap',
    img: '/work/totalplay.webp',
    alt: {
      en: 'Three layered screens of the Totalplay website: the home page, the bundles page with Netflix and Amazon Prime packages, and the equipment section.',
      es: 'Tres pantallas del sitio de Totalplay: la portada, la página de paquetes con Netflix y Amazon Prime y la sección de equipos.',
    },
    challenge: {
      en: 'Totalplay wanted a complete renewal of its sales site: a new look, current technology and an experience designed so customers could sign up online from any device.',
      es: 'Totalplay quería renovar por completo su sitio de ventas: imagen nueva, tecnología actual y una experiencia pensada para contratar en línea desde cualquier dispositivo.',
    },
    did: {
      en: 'I built the user interface and moved the site to a responsive system: home page, bundles (Netflix, Amazon Prime, Internet + TV + Phone), seasonal campaigns like Buen Fin, and the equipment section.',
      es: 'Desarrollé la interfaz y migré el sitio a un sistema responsivo: portada, paquetes (Netflix, Amazon Prime, Internet + TV + Telefonía), campañas de temporada como el Buen Fin y la sección de equipos.',
    },
    url: 'https://www.totalplay.com.mx/',
  },
  {
    id: 'nox',
    client: 'Internet NOX',
    via: { en: 'Solucionika', es: 'Solucionika' },
    summary: {
      en: 'Sales site, customer dashboard and call-centre panel for the launch of a plug-and-play internet service.',
      es: 'Sitio de venta, panel de clientes y panel de call center para el lanzamiento de un internet "plug & play".',
    },
    role: { en: 'Front-End Developer & UI Designer', es: 'Desarrollador front-end y diseñador UI' },
    year: '2019–2020',
    stack: 'HTML5 · CSS3 · jQuery · Materialize',
    img: '/work/nox.webp',
    alt: {
      en: 'Two desktop screens showing the Internet NOX website: a colourful home page that reads “Internet plug & play” and the FAQ page.',
      es: 'Dos pantallas con el sitio de Internet NOX: una portada colorida que dice “Internet plug & play” y la página de preguntas frecuentes.',
    },
    challenge: {
      en: 'NOX launched with a simple promise: internet with no appointments, no technicians and no installation. It needed a site that sold it just as easily, on phones and desktops.',
      es: 'NOX salió con una promesa sencilla: internet sin citas, sin técnicos y sin instalación. Necesitaba un sitio que lo vendiera igual de fácil, en celular y en computadora.',
    },
    did: {
      en: 'I designed and built the interfaces for the sales site, the customer dashboard and the call-centre panel, and worked directly with the company’s partners to define the business rules: coverage, sign-up, plans and payments.',
      es: 'Diseñé y desarrollé las interfaces del sitio de venta, del panel de clientes y del panel de call center, y trabajé con los socios de la empresa para definir las reglas de negocio: cobertura, contratación, planes y pagos.',
    },
  },
  {
    id: 'google',
    client: 'Google & Waze',
    via: { en: 'Tanque Group', es: 'Tanque Group' },
    summary: {
      en: 'HTML email invitations for Google and Waze events in Mexico and Colombia.',
      es: 'Invitaciones por correo en HTML para eventos de Google y Waze en México y Colombia.',
    },
    role: { en: 'Email Developer', es: 'Desarrollador de email' },
    year: '2019',
    stack: 'HTML · CSS for email',
    img: '/work/google-waze.webp',
    alt: {
      en: 'Several email invitations floating on a dark background: Google Fintech Summit, a Women Will workshop and a Waze “Move the city with us” invite.',
      es: 'Varias invitaciones por correo sobre fondo oscuro: el Fintech Summit de Google, un taller Women Will y la invitación de Waze “Mueve la ciudad con nosotros”.',
    },
    challenge: {
      en: 'Google needed invitations that looked flawless in every email client (Gmail, Outlook, mobile) and followed its brand to the letter.',
      es: 'Google necesitaba invitaciones que se vieran impecables en cualquier cliente de correo (Gmail, Outlook, celular) y respetaran su marca al pie de la letra.',
    },
    did: {
      en: 'I built the registration and reminder emails for events like Google Mexico’s Fintech Summit, the Women Will workshop at Google Colombia and the Waze Carpool launch (#movethecity).',
      es: 'Desarrollé los correos de registro y recordatorio de eventos como el Fintech Summit de Google México, el taller Women Will en Google Colombia y el lanzamiento de Waze Carpool (#movethecity).',
    },
  },
  {
    id: 'vindow',
    client: 'Vindow',
    via: { en: 'Hotel Connections · Miami', es: 'Hotel Connections · Miami' },
    summary: {
      en: 'A web app that lets airlines book hotel rooms for their crews anywhere in the world.',
      es: 'Aplicación web para que las aerolíneas reserven hotel para sus tripulaciones en cualquier parte del mundo.',
    },
    role: { en: 'UI / UX Designer & Front-End Developer', es: 'Diseñador UI / UX y desarrollador front-end' },
    year: '2016',
    stack: 'HTML5 · CSS3 · jQuery · Razor .NET MVC',
    img: '/work/vindow.webp',
    alt: {
      en: 'The Vindow dashboard: four coloured cards for active, not sent, finalized and inactive requests above a table of hotel requests with deadlines highlighted in red and yellow.',
      es: 'El tablero de Vindow: cuatro tarjetas de color para solicitudes activas, no enviadas, finalizadas e inactivas sobre una tabla con fechas límite marcadas en rojo y amarillo.',
    },
    challenge: {
      en: 'Airlines juggle hundreds of crew hotel requests with deadlines and rates to negotiate. They needed to see at a glance what was active, what was pending and what was about to expire.',
      es: 'Las aerolíneas manejan cientos de solicitudes de hotel para sus tripulaciones, con fechas límite y tarifas por negociar. Necesitaban ver de un vistazo qué está activo, qué falta y qué está por vencer.',
    },
    did: {
      en: 'I owned the experience end to end: art direction, UI, layout, the request dashboard and its animations. For Hotel Connections I also designed the D-Pax web app, its stationery and badges, and redesigned the corporate WordPress site.',
      es: 'Me encargué de la experiencia completa: dirección de arte, interfaz, maquetado, el tablero de solicitudes y sus animaciones. Para Hotel Connections también diseñé la app D-Pax, su papelería y gafetes, y rediseñé su sitio corporativo en WordPress.',
    },
  },
  {
    id: 'bamx',
    client: 'Banco de Alimentos de México',
    via: { en: 'Cómplices', es: 'Cómplices' },
    summary: {
      en: 'Art direction, design and build of the website for Mexico’s food bank network, with online donations.',
      es: 'Dirección de arte, diseño y desarrollo del sitio de la red de bancos de alimentos de México, con donativos en línea.',
    },
    role: { en: 'Art Director, Designer & Developer', es: 'Director de arte, diseñador y desarrollador' },
    year: '2016',
    stack: 'WordPress · jQuery · CSS3',
    img: '/work/bamx.webp',
    alt: {
      en: 'Three pages of the BAMX website on a green background, with illustrated trees, a delivery truck and coloured bands for each section.',
      es: 'Tres páginas del sitio de BAMX sobre fondo verde, con árboles ilustrados, un camión de reparto y franjas de color para cada sección.',
    },
    challenge: {
      en: 'BAMX needed a site that made people want to help: friendly, clear about its impact and easy to donate from.',
      es: 'BAMX necesitaba un sitio que invitara a ayudar: amable, claro sobre su impacto y con una forma fácil de donar.',
    },
    did: {
      en: 'I led art direction, design and development: an illustrated, responsive WordPress site with jQuery animations, impact figures and an online donation flow. Built in 40 days.',
      es: 'Estuve a cargo de la dirección de arte, el diseño y el desarrollo: un sitio en WordPress ilustrado y responsivo, con animaciones en jQuery, cifras de impacto y donativos en línea. Hecho en 40 días.',
    },
    url: 'https://bamx.org.mx/',
  },
  {
    id: 'wendys',
    client: "Wendy's México",
    via: { en: 'Acorde México', es: 'Acorde México' },
    summary: {
      en: 'Animated website with product menus, promotions and a Google Maps store locator.',
      es: 'Sitio animado con menús de productos, promociones y localizador de sucursales en Google Maps.',
    },
    role: { en: 'Web Developer & Animator', es: 'Desarrollador y animador web' },
    year: '2013–2014',
    stack: 'HTML5 · CSS3 · Hype · Google Maps API',
    img: '/work/wendys.webp',
    alt: {
      en: 'Two pages of the Wendy’s Mexico site on a red background: a map of Mexico City with store locations and the promotions page with burgers.',
      es: 'Dos páginas del sitio de Wendy’s México sobre fondo rojo: un mapa de la Ciudad de México con sucursales y la página de promociones con hamburguesas.',
    },
    challenge: {
      en: 'Wendy’s wanted a simple interface with web animation and social media, where everything was one click away.',
      es: 'Wendy’s quería una interfaz sencilla, con animación web y redes sociales, donde todo estuviera a un clic.',
    },
    did: {
      en: 'Together with the brand’s creative team I built a single-view site with HTML5 animation for menus and promo sliders, plus a store locator on Google Maps. Built in 15 days.',
      es: 'Junto con el equipo creativo de la marca construí un sitio de una sola vista con animación HTML5 en menús y promociones, y un localizador de sucursales en Google Maps. Hecho en 15 días.',
    },
  },
  {
    id: 'gov',
    client: 'Intelligence platforms for government',
    via: { en: 'Inteligencia Aplicada', es: 'Inteligencia Aplicada' },
    summary: {
      en: 'Interfaces for news-analysis and public-safety platforms used by the Federal Police and state governments.',
      es: 'Interfaces para plataformas de análisis de noticias y seguridad pública de la Policía Federal y gobiernos estatales.',
    },
    role: { en: 'Creative Consultant & Digital Art Director', es: 'Consultor creativo y director de arte digital' },
    year: '2015–2016',
    stack: 'HTML5 · CSS3 · Bootstrap · AngularJS',
    img: '/work/gov.webp',
    alt: {
      en: 'Two monitors on a desk showing a dark analysis interface: an inbox of news items on the left and an entity classifier on the right.',
      es: 'Dos monitores en un escritorio con una interfaz oscura de análisis: una bandeja de noticias a la izquierda y un clasificador de entidades a la derecha.',
    },
    challenge: {
      en: 'Analysts had to search, classify and relate huge amounts of news, social media and multimedia in real time, under pressure. Every second spent fighting the interface mattered.',
      es: 'Los analistas tenían que buscar, clasificar y relacionar enormes cantidades de noticias, redes sociales y multimedia en tiempo real y bajo presión. Cada segundo peleando con la interfaz contaba.',
    },
    did: {
      en: 'I designed and built the front-end of four apps: the “Sniffer” news analyser, the “Red Pública” entity classifier, the news log and a supervision dashboard with CCTV status, working with the dev team on AngularJS directives and Google Maps.',
      es: 'Diseñé y maqueté el front-end de cuatro aplicaciones: el analizador de noticias “Sniffer”, el clasificador de entidades “Red Pública”, la bitácora informativa y un tablero de supervisión con estado de cámaras CCTV, junto con el equipo de desarrollo en AngularJS y Google Maps.',
    },
  },
]
// The Spanish client name for the government case
export const govClientEs = 'Plataformas de inteligencia para gobierno'

export type More = { name: string; desc: T; year: string; img: string }
export const more: More[] = [
  { name: 'MUTEM · Museo del Tequila y el Mezcal', desc: { en: 'From Flash to a responsive parallax site', es: 'De Flash a un sitio responsivo con parallax' }, year: '2014', img: '/work/mutem.webp' },
  { name: 'CORPOGas', desc: { en: 'Responsive site with a gas-station locator and fuel prices', es: 'Sitio responsivo con localizador de gasolineras y precios' }, year: '2014', img: '/work/corpogas.webp' },
  { name: 'Artifier · Toronto', desc: { en: 'UX/UI and development consulting for an art-events directory', es: 'Consultoría UX/UI y desarrollo para un directorio de eventos de arte' }, year: '2018', img: '/work/artifier.webp' },
  { name: 'Manura · Sensorial Nails', desc: { en: 'Brand launch site with galleries and appointment booking', es: 'Sitio de lanzamiento con galerías y agenda de citas' }, year: '2017', img: '/work/manura.webp' },
  { name: 'Contraste · Real Brand Experience', desc: { en: 'New website for a BTL agency (Renault, BP, Mazda)', es: 'Nuevo sitio para una agencia BTL (Renault, BP, Mazda)' }, year: '2018', img: '/work/contraste.webp' },
  { name: 'barkk.dog', desc: { en: 'Product design for a pet-owner and vet app', es: 'Diseño de producto para una app de mascotas y veterinarios' }, year: '2019', img: '/work/barkk.webp' },
  { name: 'CrewzIt', desc: { en: 'Brand book: logo, type, colour and stationery', es: 'Brandbook: logo, tipografía, color y papelería' }, year: '2018', img: '/work/crewzit.webp' },
  { name: 'Grupo Acorde', desc: { en: 'Mobile app concept with branch geolocation', es: 'Propuesta de app móvil con geolocalización de sucursales' }, year: '2014', img: '/work/acorde.webp' },
]

export type Job = { years: string; company: string; role: T; note?: T }
export const jobs: Job[] = [
  { years: '2022–now', company: 'Thomson Reuters', role: { en: 'Accessibility UX Engineer · Engineering', es: 'Ingeniero de accesibilidad y UX · Ingeniería' } },
  { years: '2026', company: 'Quinie-John', role: { en: 'Own product: brand, business rules and development', es: 'Producto propio: marca, reglas de negocio y desarrollo' } },
  { years: '2025', company: 'Freelance', role: { en: 'Event access systems', es: 'Sistemas de acceso para eventos' }, note: { en: 'TikTok LIVE, El Palacio de Hierro', es: 'TikTok LIVE, El Palacio de Hierro' } },
  { years: '2020', company: 'Totalplay', role: { en: 'Front-End Developer', es: 'Desarrollador front-end' } },
  { years: '2019–2020', company: 'Solucionika · Internet NOX', role: { en: 'Front-End Developer & UI Designer', es: 'Desarrollador front-end y diseñador UI' } },
  { years: '2019', company: 'Tanque Group', role: { en: 'Freelance Email Developer', es: 'Desarrollador de email freelance' }, note: { en: 'Google, Waze', es: 'Google, Waze' } },
  { years: '2018', company: 'Artifier', role: { en: 'UX/UI & Development Consultant', es: 'Consultor de desarrollo y UX/UI' } },
  { years: '2016', company: 'Hotel Connections', role: { en: 'Web Designer', es: 'Diseñador web' }, note: { en: 'Vindow, D-Pax', es: 'Vindow, D-Pax' } },
  { years: '2015–2016', company: 'Inteligencia Aplicada', role: { en: 'Creative Consultant & Digital Art Director', es: 'Consultor creativo y director de arte digital' } },
  { years: '2015', company: 'PagaTodo Holdings', role: { en: 'Senior Web Designer', es: 'Diseñador web senior' } },
  { years: '2014', company: 'Konzept 2.0', role: { en: 'IT Executive', es: 'Ejecutivo de TI' }, note: { en: 'Silk, Lucha Libre AAA', es: 'Silk, Lucha Libre AAA' } },
  { years: '2013–2014', company: 'Acorde México', role: { en: 'Senior Web Designer', es: 'Diseñador web senior' }, note: { en: "Wendy's, CORPOGas, MUTEM", es: "Wendy's, CORPOGas, MUTEM" } },
  { years: '2010–2011', company: 'Inter-Active México', role: { en: '3D Designer', es: 'Diseñador 3D' }, note: { en: 'AR for Colgate and AMD', es: 'Realidad aumentada para Colgate y AMD' } },
  { years: '2008–2013', company: 'Cayab Diseño', role: { en: 'Designer, 3D & Video', es: 'Diseñador, 3D y video' } },
]
