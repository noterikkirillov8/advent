// Адвент-календарь UnifyHub для HR-команд (/advent).
// Все настройки и все двенадцать окошек лежат в этом файле. Чтобы поменять текст, ссылку,
// статус или данные встречи, правьте только его: верстка подхватит изменения сама.
// Весь видимый текст на английском (решение Ксении, 15 ноября 2026). Русская версия лежит в ../backups/advent-ru-2026-11-15/.

/* ───────── Настройки страницы ───────── */

export const ADVENT_CONFIG = {
  /** Название календаря: одно слово в первом экране (решение Ксении, 17 ноября 2026). */
  name: "Closer",
  /** Строка под названием: что это и для кого. */
  tagline: "The end-of-year advent calendar for teams",
  /** Подпись сезона на почтовом штемпеле в первом экране. */
  season: "14–25 December 2026",

  /** Страница UnifyHub в LinkedIn. С 9 декабря 2026 календарь идет от имени компании, а не Ксении (ее решение). Адрес с unifyhub.eu. */
  linkedinFollowUrl: "https://www.linkedin.com/company/unifyhub",
  /** Канал UnifyHub в Telegram, адрес с unifyhub.eu. */
  telegramUrl: "https://t.me/unifyhub",
  /** Сайт UnifyHub. */
  unifyhubUrl: "https://unifyhub.eu",
  /** Прямая ссылка на мини-приложение Telegram из BotFather, например "https://t.me/<bot>/ice". Пока пусто: тогда в «Send to myself» уходит адрес страницы /advent/ice. */
  telegramAppUrl: "",
  /** Страница подкаста HR Unwritten на сайте UnifyHub (так она стоит в постах и приглашениях гостям). */
  podcastUrl: "https://unifyhub.eu/podcast",
  /** Адрес для связи в подвале. Пока пусто. */
  // Адрес из плейбука English for HR; Ксения подтвердила его 9 декабря 2026.
  contactEmail: "office@unifyhub.ee",

  organizer: {
    name: "Ksenia Izotova",
    role: "Founder of UnifyHub, host of the HR Unwritten podcast",
    /** Путь к согласованной фотографии, например "/advent/ksenia.jpg" (файл кладем в app/public/advent/). */
    photo: "",
    initials: "KI",
  },
} as const;

/* ───────── Типы ───────── */

/** Формат для фильтров над сеткой. */
export type AdventFormat = "game" | "episode" | "material" | "gift" | "event" | "tbd";
/** ready: материал открывается. soon: внутри описание и отметка «Soon». */
export type AdventStatus = "ready" | "soon";
/** Оформление окошка: цвет «бумаги». */
export type AdventPaper = "milk" | "wine" | "kraft" | "moss" | "stripe";

export type GameOption = {
  /** Ответ участника на английском. */
  reply: string;
  /** Как это звучит: короткая метка оттенка, без оценки человека. */
  tone: string;
  /** Возможная реакция собеседника на английском. */
  reaction: string;
  /** Короткое объяснение на английском: как ответ звучит и почему. */
  note: string;
};

export type GameScene = {
  title: string;
  context: string;
  goal: string;
  /** Имя собеседника. */
  partner: string;
  /** Реплика собеседника. Если ее нет, участник пишет первым. */
  prompt?: string;
  /** Подпись над вариантами ответа. */
  ask: string;
  options: GameOption[];
};

/** Выражение из игры и короткая подсказка на английском, когда его использовать. */
export type Phrase = { en: string; note: string };

/** Карточка во льду: вопрос, комплимент или пожелание. Текст на английском. */
export type IceCard = { kind: "question" | "compliment" | "wish"; text: string };

/**
 * Регион на карте «Interview Map». expects пишет гость (Cool HR), phrases пишет UnifyHub.
 * status "soon": на карте метка «Soon», внутри честная строка, что пункты готовятся.
 */
export type MapRegion = {
  id: string;
  /** Полное название в карточке региона. */
  name: string;
  /** Короткая подпись метки на карте. */
  label: string;
  /** Где поставить метку: долгота и широта. */
  lon: number;
  lat: number;
  status: AdventStatus;
  expects: { title: string; text: string }[];
  phrases: Phrase[];
};

/** Человек из придуманной команды в демо-раунде игры «The Line Missing From My CV». */
export type CvPerson = { id: string; name: string; role: string; city: string };

/**
 * Строка для демо-раунда: чья она (personId) и что команда записывает про этого человека
 * в Team Talent Map. when продолжает фразу «Come to … when», поэтому пишется со строчной и без точки.
 */
export type CvLine = { personId: string; line: string; when: string };

export type AdventContent =
  | { kind: "dialogue-game"; intro: string; scenes: GameScene[]; phrases: Phrase[] }
  | { kind: "roulette"; intro: string; spins: { situation: string; opener: string; followUp: string }[] }
  | { kind: "steps"; intro: string; steps: { title: string; starters: string[]; example: string }[]; sampleTitle: string; sample: string; template: string }
  | { kind: "phrase-cards"; intro: string; tip: string; cards: { situation: string; phrase: string }[] }
  | { kind: "choices"; intro: string; cases: { situation: string; options: { phrase: string; tone: string; note: string }[] }[] }
  /** Мини-игра «Break the Ice»: карточка вмерзла в лед, четыре удара, и она видна. */
  | { kind: "ice-breaker"; intro: string; cards: IceCard[] }
  /** Карта «Interview Map»: регионы, ожидания кандидатов от гостя и фразы от UnifyHub. draft показывается на странице, пока гость не утвердил текст. */
  | { kind: "interview-map"; intro: string; draft?: string; expectsBy: string; phrasesBy: string; regions: MapRegion[] }
  /**
   * Игра «The Line Missing From My CV» (Анастасия Морозова, Cool HR): демо-раунд на придуманной команде,
   * шаги для ведущего, сообщение команде, шаблон карты и фразы. draft показывается, пока гость не утвердил текст.
   */
  | {
      kind: "cv-line";
      quote: string;
      quoteBy: string;
      draft?: string;
      demo: { lead: string; people: CvPerson[]; lines: CvLine[] };
      kitLead: string;
      /** title: шаг словами гостя. points: подсказки ведущему от UnifyHub. */
      steps: { title: string; points: string[] }[];
      /** Заголовки колонок Team Talent Map: кто, строка, с чем к нему идти. */
      mapColumns: [string, string, string];
      inviteLabel: string;
      invite: string;
      after: { title: string; points: string[] }[];
      phrasesBy: string;
      phrases: Phrase[];
    }
  /**
   * Карточки гостя (Ванесса Раат, 25 ноября 2026): колода из пяти карточек. title, why и tryThis дословно из письма гостя,
   * pull — ее же фраза из why, вынесенная крупно. Читатель отмечает, что попробует, и копирует план для команды.
   */
  | { kind: "trait-cards"; cards: { title: string; pull: string; why: string; tryThis: string }[] }
  /**
   * Подборка гостя (Тимур Новопашин, Google Doc от 26 ноября 2026): вступление, рассылки и подкасты, сообщества.
   * Все тексты дословно из документа, ссылки lnkd.in раскрыты до настоящих адресов. Читатель собирает свой список и копирует его.
   */
  | {
      kind: "follow-list";
      /** Абзацы «Why communities and newsletters». lead — жирное начало абзаца, как в документе. */
      why: { lead?: string; text: string }[];
      newsletters: { name: string; url: string; by: string; byUrl: string; why: string }[];
      communities: { name: string; url: string; by?: string; what: string }[];
    }
  /**
   * Набор гостя «как сблизить команду» (Stephanie Davies, 30 ноября 2026): ее короткое видео, почему общий смех сближает,
   * и советы, как сблизить команду (ее правило и упражнения). Что откуда взято, записано у окошка 4.
   * draft показывается на странице, пока гость не утвердил текст.
   */
  | {
      kind: "team-kit";
      draft?: string;
      /** Вступление: первый абзац обычным текстом, остальные крупно. */
      intro: string[];
      /** quote: слова гостя из записи. points и tryThis: наш пересказ. */
      video: { src: string; poster: string; captions: string; length: string; question: string; quote: string; points: string[]; tryThis: string };
      why: { title: string; text: string[]; source: { label: string; url: string }; research: string; studies: { label: string; url: string }[] };
      /**
       * Советы гостя. from: чье это (правило или упражнение гостя, его гайд, видео). quote: дословная цитата с источником.
       * points: пункты без порядка, steps: шаги по порядку. copy: текст, который читатель копирует себе или команде.
       */
      tips: {
        title: string;
        lead: string;
        items: { title: string; from: string; quote?: { text: string; label: string; url: string }; text?: string; points?: string[]; steps?: string[]; note?: string }[];
        copy: string;
      };
      more: { label: string; url: string; note: string }[];
    }
  /** Материал готовится: только описание предложенного формата. */
  /**
   * Выпуск HR Unwritten с гостем: обложка гостя, аудио (пока монтируется, null), темы разговора и идеи гостя.
   * topics: о чем разговор. ideas: идеи гостя из записи, text наш пересказ, quote его слова по расшифровке.
   */
  | {
      kind: "episode";
      draft?: string;
      audio: { src: string; length: string } | null;
      audioNote: string;
      topics: string[];
      ideasTitle?: string;
      ideas?: { title: string; text: string; quote?: string }[];
    }
  /**
   * Радиоспектакль преподавателей по тексту в общественном достоянии.
   * lines: реплики дословно по изданию source. cast.who пусто, пока преподаватель не согласился.
   */
  | {
      kind: "radio-play";
      draft?: string;
      intro: string[];
      pull: { text: string; who: string };
      source: { title: string; author: string; year: string; url: string; label: string };
      cast: { role: string; note: string; who: string }[];
      lines: { who: string; text: string }[];
      words: { word: string; meaning: string }[];
      audio: { src: string; length: string } | null;
      audioNote: string;
      howTo: string[];
      /** Печенья с пожеланиями в последнем окошке: в каждом одно пожелание, все добрые, все про HR и людей. */
      cookies?: { title: string; lead: string; wishes: string[] };
    }
  /**
   * Тест «The Closer Quiz» (по мотивам игры Giftery «Самый умный HR», решение Ксении 7 декабря 2026):
   * вопросы с тремя ответами, итог по числу верных, вызов команде. live: живой финал, его дата и ссылка в event окошка.
   */
  | {
      kind: "quiz";
      draft?: string;
      intro: string;
      questions: QuizQuestion[];
      /** Итог по числу верных ответов: первый, у которого min не больше результата, считая с конца. */
      results: { min: number; title: string; text: string }[];
      live: { title: string; points: string[] };
    }
  /** Окно 9, два подарка рядом (ТЗ команды от 11 декабря 2026, экран 2a). icon: book для плейбука, chat для клуба. */
  | {
      kind: "gift";
      lead: string;
      gifts: { kicker: string; title: string; text: string; cta: string; url: string; icon: "book" | "chat"; download?: boolean }[];
    }
  | { kind: "planned"; points: string[]; note?: string };

/** Вопрос теста: тема, вопрос, ответы, номер верного и короткое объяснение после ответа. */
export type QuizQuestion = { topic: string; question: string; options: string[]; answer: number; note: string };

export type AdventEvent = {
  /** Например "17 December 2026". Пусто, пока дата не согласована. */
  date: string;
  /** Например "18:00". */
  time: string;
  /** Например "CET". */
  timezone: string;
  /** Адрес, если встреча офлайн. */
  place: string;
  /** Ссылка на онлайн-комнату, если встреча онлайн. */
  onlineUrl: string;
  /** Настоящая внешняя ссылка на регистрацию. Пока пусто: на сайте «Registration opens soon». */
  registrationUrl: string;
};

export type AdventWindow = {
  /** Номер окна. С 11 декабря 2026 совпадает с номером на двери и днем по порядку (1–10): так требует ТЗ команды, адрес #window-N = дверь N. */
  number: number;
  /** Строка «что ты получишь» на карточке окна, в карточке «окно дня» и в превью. Тексты из ТЗ команды от 11 декабря 2026. */
  pitch?: string;
  /** Подпись в шапке карточки для окон UnifyHub (у гостей берется имя и компания гостя). */
  host?: { name: string; org: string };
  title: string;
  /** Человек, который готовит окошко, латиницей. null, если автор только бренд. */
  author: string | null;
  brand: string | null;
  /** true для гостей и партнеров, false для окошек UnifyHub. */
  guest: boolean;
  format: AdventFormat;
  /** Подпись формата на карточке. */
  formatLabel: string;
  /** Короткое объяснение пользы на карточке. */
  summary: string;
  /** «What's inside» в открытом окошке. */
  inside: string;
  /** «Who it's for». */
  forWhom: string;
  status: AdventStatus;
  /** Сколько времени занимает. null, пока неизвестно. */
  duration: string | null;
  /** Подпись действия на карточке, когда окошко готово. */
  action: string;
  paper: AdventPaper;
  /** Внешняя ссылка на материал или подарок партнера. Пусто, пока ее нет. */
  link: string;
  /** Данные живой встречи. Только у окошка со встречей. */
  event?: AdventEvent;
  /** Номер на дверце у готового окошка: по порядку открытия, 1, 2, 3… Задается вручную, когда окошко открывается. */
  door?: number;
  content: AdventContent;
};

export const FORMAT_FILTERS: { key: "all" | "ready" | AdventFormat; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ready", label: "Open now" },
  { key: "game", label: "Games" },
  { key: "episode", label: "Conversations" },
  { key: "material", label: "Materials" },
];

/* ───────── Гости ───────── */

/** Гость календаря. Имя, роль и компания взяты из его профиля LinkedIn (17 ноября 2026). */
export type AdventGuest = {
  /** Номер окна гостя (= номер двери). */
  window: number;
  /** Блок гостей (ТЗ команды от 11 декабря 2026): что гость сделал для Closer, одна деталь о нем и подпись главной ссылки. */
  contribution?: string;
  detail?: string;
  cta?: string;
  name: string;
  /** Роль, коротко. */
  role: string;
  company: string;
  /** Одна-две фразы о человеке. Только факты из его профиля, ничего от его имени. */
  about: string;
  /** Фотография из профиля LinkedIn, файл в app/public/advent/guests/. Перед публикацией согласовать с гостем. */
  photo: string;
  linkedin: string;
  /** Другие ссылки, которые гость сам прислал (сайт, рассылка и т. п.). */
  links?: { label: string; url: string }[];
  /** Био, которое гость прислал сам. В открытом окошке показывается вместо about. */
  bio?: string;
  /** Светлая дверца гостя: крупное фото в золотом кольце и табличка компании (логотип, а пока его нет, название текстом). */
  portraitDoor?: boolean;
  /** Логотип компании гостя, файл в app/public/advent/guests/. */
  logo?: string;
  /** Сайт компании гостя: на него ведет название компании в окошке. */
  website?: string;
  /**
   * Логотип компании на светлой дверце рядом с именем гостя, файл в app/public/advent/guests/.
   * Квадратный знак встает значком на угол фото. wide: логотип-надпись, встает на место названия компании.
   */
  companyLogo?: { src: string; wide?: boolean };
};

export const ADVENT_GUESTS: AdventGuest[] = [
  {
    window: 3,
    name: "Neil Mullarkey",
    contribution: "What improv can teach us about listening and making room for quieter voices on a team call.",
    detail: "Founded the Comedy Store Players with Mike Myers.",
    cta: "Listen to Neil's episode",
    // Роль по его биографии из письма 25 ноября 2026; ссылки для слушателей он просил вести на neilmullarkey.com.
    role: "Keynote speaker and C-suite adviser",
    company: "neilmullarkey.com",
    about: "With Mike Myers, he founded the Comedy Store Players. His book In the Moment was shortlisted for Business Book of the Year 2024.",
    // Его биография из письма 25 ноября 2026 (тред «I'm in?»), слово в слово.
    bio: "Neil Mullarkey is a global keynote speaker and C-Suite adviser helping leaders and teams succeed in an unscripted world. He helps people communicate better, collaborate more creatively and adapt to change. He speaks at company conferences, leadership summits and sales kickoffs, as well as facilitating group workshops and coaching senior leaders.\n\nYou may recognise him from his performances in 'Whose Line Is it Anyway' and two 'Austin Powers' movies. With Mike Myers, he founded the Comedy Store Players (and holds a Guinness World Record with them) but retired from the team in January 2026 to focus on his corporate practice, which has taken him to 26 countries over the last quarter of a century, with the likes of Google, Unilever, Vodafone and HSBC. He is a guest lecturer on London Business School’s 'Next Level Leadership' course. His book, 'In the Moment: Build Your Confidence, Communication and Creativity at Work' was shortlisted for Business Book of the Year Award 2024.",
    // Его собственное фото (April 2023Neilret.jpeg из письма 25 ноября), обрезано в квадрат 600 px 3 декабря 2026; LinkedIn-фото в social/advent-invitations/neil-update-2026-12-03/.
    photo: "/advent/guests/neil-mullarkey.jpg",
    linkedin: "https://www.linkedin.com/in/neilmullarkey/",
    website: "https://neilmullarkey.com/",
    portraitDoor: true,
    // Обе ссылки из его подписи и письма 26 ноября.
    links: [
      { label: "Watch Neil's Google Talk", url: "https://www.youtube.com/watch?v=IVd12ATrKB0" },
      { label: "In the Moment", url: "https://www.koganpage.com/general-business-interest/in-the-moment-9781398610767" },
    ],
  },
  {
    window: 4,
    name: "Stephanie Davies",
    contribution: "How to laugh together at the end of the year without leaving anyone out.",
    detail: "Stand-up comedian with a master's in the psychology of humour.",
    cta: "Watch Stephanie's video",
    role: "CEO and Head of Happiness",
    company: "Laughology",
    // Био, фото и ссылки она еще не присылала (30 ноября 2026): факты из ее LinkedIn, фото оттуда же, ссылка на сайт Laughology наша.
    about: "A stand-up comedian with a master's in the psychology of humour and laughter. Founded Laughology in 2006.",
    photo: "/advent/guests/stephanie-davies.jpg",
    linkedin: "https://www.linkedin.com/in/laughology/",
    website: "https://laughology.co.uk/",
    portraitDoor: true,
    links: [{ label: "Laughology", url: "https://laughology.co.uk/" }],
    // Цветной логотип из шапки laughology.co.uk (Clip-path-group1.svg), скачан с согласия Ксении 30 ноября 2026.
    companyLogo: { src: "/advent/guests/laughology-logo.svg", wide: true },
  },
  // Марианна Хаджиандониу в календаре не участвует (Ксения, 7 декабря 2026). Ее карточка и окошко сохранены ниже: MARIANNA_GUEST, MARIANNA_WINDOW.
  {
    // С 18 ноября 2026 вместо Веры Соломатиной (Ксения покажет календарь Вере отдельно). Роль и факты из ее профиля LinkedIn.
    window: 1,
    name: "Vanessa Raath",
    contribution: "Five human traits worth developing in 2027, as cards with one small step each.",
    detail: "Runs AI Fluency Workshops for recruiters, from South Africa.",
    cta: "Open Vanessa's cards",
    // Роль как в подписи ее письма от 25 ноября 2026: «Founder, The Talent Hunter».
    role: "Founder",
    company: "The Talent Hunter",
    about: "Runs AI Fluency Workshops for talent acquisition teams and trains recruiters to use AI with judgement. Global keynote speaker, based in South Africa.",
    // Ее собственное фото «Headshot.jpg» из письма от 26 ноября 2026 («I am sending over a better logo and photo»), поставлено 3 декабря 2026.
    // До этого был кадр с обложки подкаста: /advent/guests/vanessa-raath-podcast.jpg.
    photo: "/advent/guests/vanessa-raath-headshot.jpg",
    linkedin: "https://www.linkedin.com/in/vanessaraath/",
    // Ссылки и био из ее письма Ксении от 25 ноября 2026.
    website: "https://www.vanessaraath.com/",
    // Логотип «High Res Logo.jpeg» из ее письма от 26 ноября 2026, поставлен 3 декабря 2026 (до этого лого с ее сайта, vanessaraath-logo.png).
    portraitDoor: true,
    logo: "/advent/guests/vanessa-raath-logo-hires.jpg",
    links: [
      { label: "AI Fluency Workshops", url: "https://www.vanessaraath.com/" },
      { label: "Recruitment RewAIred on Substack", url: "https://recruitmentrewaired.substack.com/" },
    ],
    bio: "Vanessa Raath is the founder of The Talent Hunter, a trainer and keynote speaker who helps teams become AI fluent without losing the human side of their work. She has trained 8,000+ recruiters in 100+ countries and has spoken on five continents. She started out as a teacher and a scuba diving instructor before moving into recruitment, later heading up talent acquisition, and is now back home on the Garden Route in South Africa. Her belief is simple: AI handles the tasks, humans handle the trust. #upyourhuman(e)",
  },
  {
    window: 5,
    name: "Michelle Hartley",
    contribution: "How to end the year without forced fun, in a 15-minute conversation.",
    detail: "20+ years in HR, from financial services to hospitality.",
    cta: "Listen to Michelle's episode",
    role: "Founder, speaker and coach",
    company: "People Sorted",
    // Био по ее Speaker Profile (прислала 17 ноября 2026), фото Rosie Parsons Photography, ссылки из ее письма.
    about: "20+ years in HR, from financial services to hospitality and even manufacturing. Speaks about her lived experience with burnout and her 'micro' concepts in inclusion and self care.",
    // Два абзаца из раздела About Michelle ее Speaker Profile, слово в слово (цены и телефон из PDF на сайт не идут).
    bio: "Michelle brings with her a 20+ year career in HR spanning a wide range of industries from private medical, financial services, engineering, hospitality and even manufacturing!\n\nMichelle regularly speaks about her lived experience with burnout, mental health, women in the workplace and is a passionate advocate for her 'micro' concepts in both inclusion and self care.",
    photo: "/advent/guests/michelle-hartley.jpg",
    linkedin: "https://www.linkedin.com/in/michellehartleyfinderofawesome/",
    website: "https://peoplesorted.co.uk/",
    portraitDoor: true,
    links: [
      { label: "Glow Up with me", url: "https://mailchi.mp/peoplesorted/glow-me-tf-up" },
      { label: "People Sorted", url: "https://peoplesorted.co.uk/" },
    ],
  },
  {
    window: 6,
    name: "Laura Khalil",
    contribution: "A 20-minute adventure for your last team call, and how to run your own.",
    detail: "Plays Dungeons & Dragons with teams to practise trust and feedback.",
    role: "Facilitator and leadership coach",
    company: "Once Upon a Roll",
    about: "Plays Dungeons & Dragons with teams, so they can practise trust, feedback and tough calls inside a game.",
    photo: "/advent/guests/laura-khalil.jpg",
    linkedin: "https://www.linkedin.com/in/laurakhalil/",
    portraitDoor: true,
  },
  {
    // Вернулась 18 ноября 2026 с идеей Interview Map, 19 ноября предложила игру «The Line Missing From My CV» (ее сообщения Ксении).
    // Роль из профиля LinkedIn. В «about»: стаж из совместного плейбука, о компании ее словами из сообщения 19 ноября
    // («we hire IT & Digital teams for founders going global»).
    window: 7,
    name: "Anastasia Morozova",
    contribution: "A team game about the one line that is missing from your CV.",
    detail: "15+ years in HR, recruits tech and digital teams.",
    cta: "Play Anastasia's game",
    role: "Founder, recruitment partner for tech companies and startups",
    company: "Cool HR",
    about: "15+ years in HR. Cool HR hires IT and digital teams for founders going global.",
    photo: "/advent/guests/anastasia-morozova.jpg",
    linkedin: "https://www.linkedin.com/in/anastasia-morozova-hr/",
    // С 30 ноября 2026 дверца как у остальных гостей (Ксения не узнала окошко среди наших). Логотип со страницы Cool HR в LinkedIn (200x200).
    portraitDoor: true,
    companyLogo: { src: "/advent/guests/cool-hr-logo.jpg" },
  },
  {
    window: 8,
    name: "Timur Novopashin",
    contribution: "HR and talent communities and newsletters worth following in Europe.",
    detail: "Founded a peer community of HR people in 50 countries.",
    cta: "Open Timur's list",
    role: "Founder",
    company: "International HR Club",
    // «curates» вместо прежнего «hosts»: так он сам пишет в подборке от 26 ноября 2026.
    about: "Founded the International HR Club, a peer community of HR and talent people in 50 countries. Curates Inside Talent & Hiring.",
    photo: "/advent/guests/timur-novopashin.jpg",
    linkedin: "https://www.linkedin.com/in/timur-novopashin/",
    // Ссылки и био из его документа «HR & Talent Communities and Newsletters Worth Following in Europe» (26 ноября 2026), раздел «Who put this together», дословно.
    website: "https://www.linkedin.com/company/international-hr-club/",
    portraitDoor: true,
    // Логотип со страницы клуба в LinkedIn (200x200), скачан с согласия Ксении 30 ноября 2026.
    companyLogo: { src: "/advent/guests/international-hr-club-logo.jpg" },
    links: [
      { label: "International HR Club", url: "https://www.linkedin.com/company/international-hr-club/" },
      { label: "Inside Talent & Hiring", url: "https://timurnovopashin.com/inside-talent-and-hiring" },
    ],
    bio: "Timur Novopashin is the founder of the International HR Club, a peer-to-peer community for HR and talent professionals working globally, uniting colleagues across 50 countries.\n\nI also curate Inside Talent & Hiring, a media project for keeping up with what's happening in talent acquisition: hiring, talent processes, HR Tech and labour markets across borders.",
  },
];

/* ───────── The Closer Quiz ───────── */

/**
 * Тест окошка 5. Вопросы предложены и утверждены Ксенией 7 декабря 2026 («Утверждаю»).
 * Вопросы про окошки гостей взяты из их же текстов на этой странице. Номера дверей в тексты не пишем: они могут поменяться.
 */
export const QUIZ_CONTENT: Extract<AdventContent, { kind: "quiz" }> = {
  kind: "quiz",
  intro: "Twelve questions, three answers each. Some are about what English speakers say at work and what they actually mean, some about December in the office, and a few about the other windows of this calendar.",
  questions: [
    {
      topic: "Said vs meant",
      question: "A British colleague says your plan is “quite good”. What do they most likely mean?",
      options: ["It's excellent", "It's fine, but they hoped for more", "They haven't read it yet"],
      answer: 1,
      note: "In British English, “quite” before a word like “good” usually softens it: fine, not great.",
    },
    {
      topic: "Meeting English",
      question: "Someone on a call says “Let's take this offline.” What happens next?",
      options: ["Everyone turns their cameras off", "The topic is discussed later, outside this meeting", "The call ends straight away"],
      answer: 1,
      note: "It means: let's talk about it separately, with only the people who need to be there.",
    },
    {
      topic: "December at work",
      question: "Your team is doing Secret Santa. What do you do?",
      options: ["Buy a present for the whole team", "Secretly give a present to one colleague picked at random", "Dress up as Santa for the party"],
      answer: 1,
      note: "Everyone draws one name, buys that person a small present within an agreed budget and doesn't say who it's from.",
    },
    {
      topic: "Inside this calendar",
      question: "In Anastasia Morozova's team game, everyone writes one line that isn't on…",
      options: ["their to-do list", "their CV or LinkedIn", "the team chat"],
      answer: 1,
      note: "Then the team guesses whose line is whose. You can play a demo round in Anastasia's window.",
    },
    {
      topic: "Said vs meant",
      question: "“With the greatest respect…” usually comes right before…",
      options: ["a compliment", "a disagreement", "a thank-you"],
      answer: 1,
      note: "It's a polite warning that the speaker is about to disagree, sometimes quite strongly.",
    },
    {
      topic: "Meeting English",
      question: "“Can we park this for now?” means…",
      options: ["Let's drop the idea for good", "Let's put it aside and come back to it later", "Let's vote on it now"],
      answer: 1,
      note: "Parking a topic keeps the meeting moving. A good host writes it down and comes back to it.",
    },
    {
      topic: "December at work",
      question: "An email reply says “OOO until 5 January”. What does OOO stand for?",
      options: ["Out of office", "Only one option", "On our own"],
      answer: 0,
      note: "The person is away and will read your email when they're back.",
    },
    {
      topic: "Inside this calendar",
      question: "Vanessa Raath says learning AI is…",
      options: ["a sprint", "an ultramarathon", "a team relay"],
      answer: 1,
      note: "“An ultramarathon, not a sprint”, so switching off for a while is allowed too. Her five cards are in Vanessa's window.",
    },
    {
      topic: "Said vs meant",
      question: "Your manager reads your report and says “Not bad at all!” How did it go?",
      options: ["Not very well", "Well", "They didn't really say"],
      answer: 1,
      note: "Understatement: “not bad at all” is real praise.",
    },
    {
      topic: "Meeting English",
      question: "A colleague asks you to “loop them in”. What should you do?",
      options: ["Keep them informed", "Call them back", "Put them in charge"],
      answer: 0,
      note: "Add them to the emails or the chat, so they know what's going on.",
    },
    {
      topic: "December at work",
      question: "In the UK, 26 December is a public holiday. What is it called?",
      options: ["Boxing Day", "Gift Day", "Second Christmas Day"],
      answer: 0,
      note: "In Germany, Poland and the Netherlands the same day is called Second Christmas Day.",
    },
    {
      topic: "Inside this calendar",
      question: "In A Christmas Carol, what time does old Fezziwig stop work on Christmas Eve?",
      options: ["Five o'clock", "Seven o'clock", "Nine o'clock"],
      answer: 1,
      note: "Then he clears the warehouse and throws a party for everyone. Our teachers read the scene in the last window.",
    },
  ],
  results: [
    { min: 0, title: "Still thawing", text: "Plenty left to discover. The other windows of this calendar are a good place to start." },
    { min: 6, title: "Breaking the ice", text: "You read most of the signals. Send the quiz to your team and compare." },
    { min: 10, title: "Fluent in office", text: "Hardly anything gets past you." },
    { min: 12, title: "The smartest in the room", text: "A perfect score. Come and prove it at the live final." },
  ],
  live: {
    title: "The live final",
    points: [
      "About 45 minutes online, in English.",
      "A few HR people play live, with new questions in the same spirit.",
      "Everyone watching can answer along in the chat.",
    ],
  },
};

/* ───────── Break the Ice ───────── */

/**
 * Содержимое мини-игры «Break the Ice». Сейчас стоит в окошке 9 (content: ICE_BREAKER_CONTENT).
 * Объявлено выше списка окошек, чтобы не использовать константу до ее определения.
 */
export const ICE_BREAKER_CONTENT: Extract<AdventContent, { kind: "ice-breaker" }> = {
  kind: "ice-breaker",
  intro: "Tap the ice until it breaks. Inside is an end-of-year question for your team meeting.",
  cards: [
    // 31 вопрос про итоги года, по одному на каждый день декабря. Список утвержден Ксенией 15 ноября 2026.
    // Порядок нарочно перемешан: соседние вопросы из разных тем (впервые, ощущения, люди, уроки, что дальше).
    { kind: "question", text: "What did you do for the very first time this year?" },
    { kind: "question", text: "What was your favourite taste, smell or view of the year?" },
    { kind: "question", text: "Who would you like to thank this year, and for what?" },
    { kind: "question", text: "What advice would you give yourself a year ago?" },
    { kind: "question", text: "Describe your year in three words: a noun, an adjective and a verb." },
    { kind: "question", text: "What was the best spontaneous thing you did this year?" },
    { kind: "question", text: "Which song will always remind you of this year?" },
    { kind: "question", text: "What did you change your mind about this year?" },
    { kind: "question", text: "What was your best day at work this year?" },
    { kind: "question", text: "What helps you feel the magic of winter?" },
    { kind: "question", text: "What was your most valuable mistake this year?" },
    { kind: "question", text: "Who surprised you this year, and how?" },
    { kind: "question", text: "If your year were a book, what would this chapter be called?" },
    { kind: "question", text: "What made you laugh the hardest this year?" },
    { kind: "question", text: "What did you learn from someone on this team this year?" },
    { kind: "question", text: "What did you finally stop doing this year?" },
    { kind: "question", text: "Which place did you discover this year?" },
    { kind: "question", text: "Which photo on your phone best sums up your year?" },
    { kind: "question", text: "What small thing made a big difference to your year?" },
    { kind: "question", text: "What was the best gift you gave or received this year?" },
    { kind: "question", text: "What turned out to be easier than you expected?" },
    { kind: "question", text: "What did you learn about people, happiness or time this year?" },
    { kind: "question", text: "What does your perfect winter evening look like?" },
    { kind: "question", text: "What will you take into the new year, and what will you leave behind?" },
    { kind: "question", text: "What was the bravest thing you did this year?" },
    { kind: "question", text: "What was the best thing you read, watched or listened to this year?" },
    { kind: "question", text: "Which moment of this year would you happily live again?" },
    { kind: "question", text: "What are you quietly proud of this year?" },
    { kind: "question", text: "What question did you ask yourself most often this year?" },
    { kind: "question", text: "What are you looking forward to most in January?" },
    { kind: "question", text: "What one word do you want next year to be about?" },
  ],
};

/* ───────── Small Talk Roulette ───────── */

/**
 * Рулетка «Small Talk Roulette», раньше стояла в окошке 9. Сейчас ни к одному окошку не привязана.
 * Компонент Roulette в WindowContent.tsx остался: чтобы вернуть игру, поставьте content: SMALL_TALK_ROULETTE_CONTENT
 * нужному окошку и напишите для него тексты карточки (title "Small Talk Roulette", format "game", action "Play").
 */
export const SMALL_TALK_ROULETTE_CONTENT: Extract<AdventContent, { kind: "roulette" }> = {
  kind: "roulette",
  intro: "Press the button to get a situation. Say the first line out loud, then keep the conversation going with the question. It's more fun with a colleague.",
  spins: [
    { situation: "Someone you don't know is standing next to you at the drinks table.", opener: "Hi, I don't think we've met. I'm Anna, I work in the People team.", followUp: "What brings you here tonight?" },
    { situation: "You've joined an online meeting before everyone else. There's one other person in the room.", opener: "Looks like we're the early ones! Where are you joining from?", followUp: "What's December like there?" },
    { situation: "You want to join a group that's already talking.", opener: "Hi! Mind if I join you?", followUp: "It sounded interesting. What were you talking about?" },
    { situation: "You recognise someone whose talk you heard this year.", opener: "I really enjoyed your talk on onboarding. One idea stayed with me.", followUp: "What are you working on at the moment?" },
    { situation: "The conversation has gone quiet, and everyone is looking into their glasses.", opener: "So, any plans for the holidays?", followUp: "Are you travelling or staying at home?" },
    { situation: "You've forgotten the name of someone you've already met.", opener: "I'm so sorry, could you remind me of your name?", followUp: "Of course! We met at the autumn meetup, didn't we?" },
    { situation: "In front of you is a colleague from another office. Until now, you've only messaged each other.", opener: "It's great to finally put a face to the name!", followUp: "How's the end of the year going for your team?" },
    { situation: "It's been a nice chat, but it's time for you to move on.", opener: "It was really nice talking to you. I'm going to say hello to a few more people.", followUp: "Shall we connect on LinkedIn?" },
  ],
};

/* ───────── My year in English ───────── */

/**
 * «My year in English», раньше стояло в окошке 10 (до 18 ноября 2026, потом там Interview Map с Анастасией).
 * Сейчас ни к одному окошку не привязано. Чтобы вернуть, поставьте content: MY_YEAR_CONTENT
 * и тексты карточки: title "My year in English", formatLabel "Sentence starters", action "Open".
 */
export const MY_YEAR_CONTENT: Extract<AdventContent, { kind: "steps" }> = {
  kind: "steps",
  intro: "A story about your year rests on four steps. Take one phrase from each, and your minute is ready.",
  steps: [
    { title: "What you worked on", starters: ["This year I mainly worked on …", "My main focus this year was …"], example: "This year I mainly worked on our new onboarding programme." },
    { title: "What went well", starters: ["The biggest result was …", "We managed to …"], example: "We managed to shorten onboarding from six weeks to four." },
    { title: "What was hard, and what it taught you", starters: ["The hardest part was …", "What I learned is …"], example: "The hardest part was getting managers involved early. What I learned is to ask them before we design anything." },
    { title: "What comes next", starters: ["Next year I'd like to …", "The next step is …"], example: "Next year I'd like to do the same for people who change roles inside the company." },
  ],
  sampleTitle: "The whole example",
  sample:
    "This year I mainly worked on our new onboarding programme. We managed to shorten onboarding from six weeks to four. The hardest part was getting managers involved early. What I learned is to ask them before we design anything. Next year I'd like to do the same for people who change roles inside the company.",
  template: "This year I mainly worked on …\nThe biggest result was …\nThe hardest part was …\nWhat I learned is …\nNext year I'd like to …",
};

/* ───────── The Line Missing From My CV (окошко 10) ───────── */

/**
 * Игра Анастасии Морозовой (Cool HR), ее сообщение Ксении от 19 ноября 2026. Сейчас стоит в окошке 10.
 * Ее словами: название, quote, заголовки трех шагов (steps[].title), название «Team Talent Map»
 * и два примера строк («I once ran a sailing school», «I fix any printer»; в демо они записаны «как в резюме»).
 * От UnifyHub, пока не утверждено Анастасией: придуманная команда и строки демо-раунда, подсказки ведущему
 * под каждым шагом (факт вместо прилагательного, глагол и цифра, один вопрос, «прочитать как рекрутер»,
 * общая «строка резюме» в конце), сообщение команде, версия для чата и фразы.
 * Имена в демо не повторяют имена из игры в окошке 8.
 */
export const CV_LINE_CONTENT: Extract<AdventContent, { kind: "cv-line" }> = {
  kind: "cv-line",
  quote: "We read thousands of CVs. The best part is never on them.",
  quoteBy: "Anastasia Morozova, Cool HR",
  draft: "Draft. The game and its three steps are Anastasia's. The demo team, the notes for the host and the phrases are from UnifyHub. Anastasia hasn't approved this version yet.",
  demo: {
    lead: "An invented team of four. You know their job titles. Whose CV is this line missing from?",
    people: [
      { id: "mila", name: "Mila", role: "Product designer", city: "Belgrade" },
      { id: "tigran", name: "Tigran", role: "Backend engineer", city: "Yerevan" },
      { id: "eleni", name: "Eleni", role: "Finance manager", city: "Limassol" },
      { id: "omar", name: "Omar", role: "Sales lead", city: "Dubai" },
    ],
    lines: [
      { personId: "eleni", line: "Ran a sailing school for two summers.", when: "the plan changes an hour before the deadline" },
      { personId: "tigran", line: "Hosted 14 weddings, microphone in hand.", when: "a call goes silent and someone has to start" },
      { personId: "mila", line: "Fixed every printer in three offices. Never opened a manual.", when: "a tool breaks ten minutes before a demo" },
      { personId: "omar", line: "Proofread a friend's 400-page novel. Found 212 typos.", when: "an email to a client has to be perfect" },
    ],
  },
  kitLead: "15–20 minutes on a video call, up to eight people. Anastasia's three steps, with notes for the host.",
  steps: [
    {
      title: "Everyone writes one line that isn't on their CV or LinkedIn.",
      points: [
        "Two days before the call, send the message below. Collect the lines in private and add your own.",
        "A fact, not an adjective: “Taught my grandmother to use Zoom”, not “I'm patient”.",
        "Written the way a CV would say it: verb first, a number inside.",
      ],
    },
    {
      title: "The team guesses who's who.",
      points: [
        "Read one line out loud. No names.",
        "On three, everyone types their guess in the chat.",
        "The author owns up. The team gets one question, so choose it well.",
      ],
    },
    {
      title: "Together you fill in a one-page Team Talent Map: who can help with what.",
      points: [
        "Read each line like a recruiter: what does it say about this person as a colleague?",
        "One teammate finishes the sentence “Come to Mila when…”. That goes on the map.",
        "Close by reading all the lines in a row, as one CV of the whole team.",
      ],
    },
  ],
  mapColumns: ["Who", "The missing line", "Come to them when…"],
  inviteLabel: "Message to send your team",
  invite:
    "Hi team! On our last call of the year we're playing a 20-minute game: The Line Missing From My CV.\n\n" +
    "By [day], send me one line about yourself that isn't on your CV or LinkedIn. Something you did, written the way a CV would say it: verb first, a number inside. For example: “Ran a sailing school for two summers.”\n\n" +
    "Stuck? Try one of these:\n" +
    "• a job you had before you were 20\n" +
    "• something you taught yourself this year\n" +
    "• what friends call you about\n" +
    "• the strangest thing you were ever responsible for\n" +
    "• something you were paid for once, and never again\n\n" +
    "Send it to me in a private message and keep it secret. On the call we'll guess whose line is whose.",
  after: [
    {
      title: "After the call",
      points: ["Pin the map in the team chat.", "In January, everyone books 15 minutes with one person from it."],
    },
    {
      title: "No time for a call, or a big team?",
      points: [
        "Play it in the team chat as your own advent calendar: one line each morning, guesses in the thread, the author's name at 5 pm.",
        "Fill in the map on the last day.",
      ],
    },
  ],
  phrasesBy: "Say it in English · UnifyHub",
  phrases: [
    { en: "My guess is Mila. Final answer.", note: "a guess in the chat" },
    { en: "Guilty. That one's mine.", note: "to own up to your line" },
    { en: "No way! How did that happen?", note: "the team's one question, if nothing better comes to mind" },
    { en: "Come to Omar when an email has to be perfect.", note: "a line for the map" },
    { en: "Could I borrow you for 15 minutes in January? I'd love to see how you do it.", note: "to book time with someone from the map" },
  ],
};

/* ───────── The Interview Map (отложено) ───────── */

/**
 * Карта «The Interview Map» стояла в окошке 10 с 18 по 19 ноября 2026. Сейчас ни к одному окошку не привязана:
 * она для тех, кто нанимает, а календарь про то, как сблизить команду. Ксения думает о ней и о плейбуке
 * как об отдельной совместной истории с Cool HR после праздников.
 * Чтобы вернуть: content: INTERVIEW_MAP_CONTENT и тексты карточки: title "The Interview Map", format "material",
 * formatLabel "Map", duration "5 minutes", action "Open the map",
 * summary "What candidates in the US, Latin America and the UAE expect from an interview, and what to say to them.",
 * inside "A map of three regions. For each: three things candidates expect, from Anastasia's recruiting practice, and phrases for the interviewer from UnifyHub.",
 * forWhom "Founders, hiring managers and HR people who interview candidates from other countries.".
 * Пункты «expects» пересказаны из беседы Ксении и Анастасии 24 сентября 2026 (расшифровка в
 * Codex/2026-10-08/interview-playbook-anastasia/outputs/), Анастасия их не утверждала. По ОАЭ пунктов нет (status "soon").
 * Фразы «Say it like this» пишет UnifyHub; они для того, кто проводит интервью.
 */
export const INTERVIEW_MAP_CONTENT: Extract<AdventContent, { kind: "interview-map" }> = {
  kind: "interview-map",
  intro: "Hiring in another region? Pick a place on the map. Anastasia Morozova of Cool HR shares what candidates there expect from an interview, and UnifyHub adds what you can say to them.",
  draft: "Draft from Ksenia's conversation with Anastasia on 24 September 2026. Anastasia is still reviewing it.",
  expectsBy: "What candidates expect · Cool HR",
  phrasesBy: "Say it like this · UnifyHub",
  regions: [
    {
      id: "us",
      label: "USA",
      name: "United States",
      lon: -98,
      lat: 39,
      status: "ready",
      expects: [
        { title: "Room to talk about “I”", text: "Candidates tell their results as their own story: the situation, the task, what they did and the number. In the US that's the norm, not showing off." },
        { title: "A follow-up after the call", text: "A thank-you note with extra thoughts, a link or a few slides a couple of days later is seen as a good sign." },
        { title: "An offer they can discuss", text: "An offer is the start of a conversation. Even when the salary is fixed, other terms often aren't." },
      ],
      phrases: [
        { en: "Walk me through what you did yourself, step by step.", note: "Invites the clear personal story they've prepared." },
        { en: "What was the result in numbers?", note: "Asks for the outcome without sounding like a test." },
        { en: "Thanks for your follow-up. Your idea about [topic] was really useful.", note: "A short reply shows the note was read." },
        { en: "The base salary is fixed, but we're happy to talk about the start date and benefits.", note: "Leaves room for the conversation they expect." },
      ],
    },
    {
      id: "latam",
      label: "Latin America",
      name: "Latin America",
      lon: -62,
      lat: -10,
      status: "ready",
      expects: [
        { title: "A warm start", text: "Candidates are warm and gentle. A few minutes of small talk helps both sides relax before the questions." },
        { title: "Room to be modest", text: "Praising yourself isn't usual here. A strong candidate may undersell, so your questions need to do some of the work." },
        { title: "“We” as a sign of respect", text: "Results often come as “we”, and the manager gets a respectful mention. It's culture, not hiding. Ask gently what their own part was." },
      ],
      phrases: [
        { en: "Before we start, how's your day going over there?", note: "Opens the call warmly, before any questions." },
        { en: "Take your time, there's no rush.", note: "Takes the pressure off after a hard question." },
        { en: "That sounds like a real team effort. What was your part in it?", note: "Respects the “we” and still gets to their role." },
        { en: "You're being modest. What are you most proud of in that project?", note: "Gives them permission to talk about their own success." },
      ],
    },
    {
      id: "uae",
      label: "UAE",
      name: "United Arab Emirates",
      lon: 54,
      lat: 24,
      status: "soon",
      expects: [],
      phrases: [],
    },
  ],
};

/* ───────── Двенадцать окошек ───────── */

export const ADVENT_WINDOWS: AdventWindow[] = [
  {
    // Тема от Ксении 18 ноября 2026. Формат и пункты ниже предварительные, с Ванессой еще не согласованы.
    number: 1,
    title: "5 Human Traits Worth Developing in 2027",
    pitch: "Five traits for next year, each with one small step to try over the break.",
    author: "Vanessa Raath",
    brand: "The Talent Hunter",
    guest: true,
    format: "material",
    formatLabel: "Cards",
    summary: "Five traits worth developing in 2027, from someone who teaches recruiters to use AI: why each one matters next year and one small thing to try over the break.",
    inside: "Five cards from Vanessa. Each one has a trait, why it matters in 2027 and one small thing to try over the break.",
    forWhom: "HR and L&D teams who'd like to end the year with a few small, human habits.",
    // Открыто 25 ноября 2026 по команде Ксении; Ванессе обещали прислать страницу на проверку, дату окошка еще не назначили.
    status: "ready",
    // 10 декабря 2026: Ванесса открывает календарь 14 декабря (решение Ксении), Break the Ice идет вторым.
    door: 1,
    duration: null,
    action: "Open the cards",
    paper: "milk",
    link: "",
    content: {
      kind: "trait-cards",
      cards: [
        {
          title: "Show Up As Yourself",
          pull: "the message knows me about as well as a bar of soap does",
          why: "I am often headhunted by what I'm fairly sure is a bot, with no trace of an actual person anywhere online (not a photo, not a post, no presence on any social platform, nothing), and the message knows me about as well as a bar of soap does. I would so much rather have had a phone call from a human! AI can now write the message, the profile and even the voice, which is exactly why real photos, in-person events and proper conversations are making such a comeback, because people are tired of AI slop and can spot it a mile off.",
          tryThis: "Pick one person you would normally message over the break and pick up the phone instead (or go and see them in person if you're in the same town), then notice how different the conversation feels.",
        },
        {
          title: "Judgement",
          pull: "AI amplifies our habits, the good ones and the bad ones",
          why: "AI amplifies our habits, the good ones and the bad ones, and it takes away the 'no time' excuse, which puts a very bright spotlight on weak habits. The question for next year is what you hand to AI and what you keep for yourself. In around nine out of ten of the pre-training questionnaires I send out, people tell me they paste three to five CVs and a job description into free ChatGPT and ask which candidate is best, and for crying in a bucket, that is handing over the very thing you were hired to do, with data that isn't even yours!",
          tryThis: "Write down everything you do in a normal week, circle three tasks to hand to AI and three to keep for yourself, then ask honestly whether the balance feels right. Be prudent with what you paste in, and check which version of the tool you're using before you start.",
        },
        {
          title: "Passionate Curiosity",
          pull: "learning AI is an ultramarathon, not a sprint",
          why: "I'm not a tech person and I'm not an expert (a 'subject matter enthusiast' is as far as I'll go), because what an expert knew this morning can change before lunch. I once found out the night before a 5am training for Australia that ChatGPT had changed how skills are built, so I told the group exactly that and we learned it live together. Curiosity is what keeps me going, and I reckon learning AI is an ultramarathon, not a sprint, so switching off for a while is allowed too (I came back from three weeks of digital detoxing in Namibia in September with my interest properly renewed!).",
          tryThis: "Pick one repeatable task you are sick of doing and build a skill around it in the AI tool you already use (pick your weapon, ChatGPT or Claude, and pay for it). Build for a problem you actually have, not an idea.",
        },
        {
          title: "Storytelling",
          pull: "it can't tell the story only you lived",
          why: "AI can write a polished summary of almost anything, but it can't tell the story only you lived. I logged into a client meeting in Australia once and found five note takers and only two humans, and I still tell that story because it says more about this moment than any statistic I could throw at you. Only you have lived your experiences, using them as your point of reference as you journey through life, so take those moments and turn them into stories to share with others. Storytelling leads to infinite authenticity, which is going to be key in 2027.",
          tryThis: "At your last team meeting of the year, ask everyone to share one real story from their year, with no slides and no AI, and see who surprises you.",
        },
        {
          title: "Courageous Conversations",
          pull: "nobody is actually talking to anybody",
          why: "Candidates' bots apply, recruiters' bots screen, and then the bots interview each other, so nobody is actually talking to anybody (I call it the doom loop). The way out is to decide where a human goes back in. AI has also taken away the 'no time' excuse, which makes the conversation you've been avoiding a lot harder to hide from. With AI doing more of our manual, repetitive tasks in recruitment, I hope we are better positioned to spend more time having conversations with other humans, courageous or not, and that is better for humanity.",
          tryThis: "Have the one conversation you have been putting off, in person or on camera, and open with a question instead of a verdict.",
        },
      ],
    },
  },
  {
    number: 2,
    title: "Break the Ice",
    pitch: "31 end-of-year questions, each frozen in a block of ice. Break one to open your next team meeting.",
    host: { name: "UnifyHub", org: "Our team" },
    author: null,
    brand: "UnifyHub",
    guest: false,
    format: "game",
    formatLabel: "Game",
    summary: "Crack the ice and find an end-of-year question for your team meeting.",
    inside: "31 questions about the year that is ending, each frozen in a block of ice. Break one, or send the whole list to yourself.",
    forWhom: "Teams who want a warm start to their last meetings of the year.",
    status: "ready",
    // С 10 декабря 2026 второй день, 15 декабря: первый день отдан Ванессе.
    door: 2,
    duration: "1 min per question",
    action: "Play a question",
    paper: "moss",
    link: "",
    content: ICE_BREAKER_CONTENT,
  },
  {
    number: 3,
    // Название пока наше: расшифровки записи 26 ноября у нас нет. Сменить после монтажа, если выпуск о другом.
    title: "What improv can teach a team",
    pitch: "Listening, making room for quieter voices, and the year's final ten minutes on a team call.",
    author: "Neil Mullarkey",
    brand: null,
    guest: true,
    format: "episode",
    formatLabel: "Podcast episode",
    summary: "Neil Mullarkey, who founded the Comedy Store Players with Mike Myers, on listening, the quiet person on the call and the last ten minutes of the year.",
    inside: "A conversation on HR Unwritten about listening, the LASER model and bringing in the quiet person.",
    forWhom: "Anyone who runs team meetings and wants people to build on each other's ideas.",
    status: "ready",
    door: 3,
    duration: null,
    action: "Listen to the episode",
    paper: "wine",
    link: "",
    content: {
      kind: "episode",
      // 3 декабря 2026: убрано «Neil hasn't seen this page yet», потому что скриншоты окошка уходят Нилу.
      draft: "Draft. For now the topics are the host's questions; we'll check them against the edited episode.",
      audio: null,
      audioNote: "The episode is being edited. It will be here when the window opens.",
      // Вопросы из social/advent-invitations/neil-mullarkey-script.md (версия 26 ноября).
      topics: [
        "When Neil saw that what works on stage also works in business.",
        "The best end-of-year moment he has seen in a team.",
        "How to get people to really listen to each other in a round of highlights.",
        "LASER, his model for listening and building on ideas, and which letter to take into the new year.",
        "The difference between winging it and improv.",
        "Bringing in the quiet person at a remote party without putting them in the spotlight.",
        "How improv helps when you work in your second language.",
        "What to do with the last ten minutes of the last call of the year.",
      ],
    },
  },
  {
    number: 4,
    title: "Laughing together, without leaving anyone out",
    pitch: "A one-minute video on congratulating a colleague, plus five tips for end-of-year bonding.",
    author: "Stephanie Davies",
    brand: "Laughology",
    guest: true,
    // Собрано 30 ноября 2026 по команде Ксении. Выпуска подкаста не будет, в окошке короткое видео Стефани.
    // Откуда что. Видео и video.quote: запись в Teams от 23 ноября 2026 (ее слова). Правило и упражнения «The fifth photo» и «In and Out»:
    // конспект Ксении после того же созвона (пересказ, не цитаты). why и совет про смех раз в неделю: гайд Laughology «20 Years. 20 Lessons.» (ноябрь 2026).
    // Цитата в первом совете: ее блог от 16 декабря 2022. Заметки про второй язык и абзац про исследования написаны нами.
    // 30 ноября 2026 Ксения попросила вместо сценария созвона дать просто советы, как сблизить команду: отметок времени и плана больше нет.
    // Стефани страницу не видела: на ней стоит пометка Draft. Подробности в social/advent-invitations/stephanie-davies-window-4.md.
    format: "material",
    formatLabel: "Video and tips",
    summary: "A one-minute video on how to congratulate a colleague, plus five tips for bringing your team together at the end of the year.",
    inside: "Stephanie on camera and five tips for bringing a team together, with two short exercises you can try on a call.",
    forWhom: "Anyone planning a year-end call or party for a team spread across countries and languages.",
    status: "ready",
    door: 4,
    duration: null,
    action: "Watch and read",
    paper: "moss",
    link: "",
    content: {
      kind: "team-kit",
      draft: "Draft. Stephanie hasn't approved this page yet. The two exercises are written up from our notes of a call with her.",
      intro: [
        "Stephanie Davies's school report said that joking and clowning around was not a career option. She became a stand-up comedian anyway, took a master's in the psychology of humour and laughter, and in 2006 founded Laughology. Twenty years on, her team works with companies such as HSBC, Allwyn and Starbucks.",
        "We asked Stephanie what a team can do in December to feel closer, especially when people join from different countries. She gave us one rule, two exercises and a minute on camera.",
      ],
      video: {
        src: "/advent/video/stephanie-davies-congratulating.mp4",
        poster: "/advent/video/stephanie-davies-congratulating.jpg",
        captions: "/advent/video/stephanie-davies-congratulating.vtt",
        length: "56 seconds",
        question: "What's the best way to congratulate a colleague?",
        quote: "We often praise on the outcome.",
        points: [
          "“You hit all your KPIs” praises the result and tells a person nothing about the effort behind it.",
          "Say what you noticed as well: the extra hours, the people they brought in.",
          "Then they know which part of what they did was brilliant, and they are more likely to do it again. Stephanie puts it down to dopamine: being recognised is a small reward for the brain.",
        ],
        tryThis: "Before the holidays, congratulate one colleague this way: name the result, then say what you saw them do to get there.",
      },
      why: {
        title: "Why laughing together matters",
        text: [
          "A team doesn't need the same sense of humour. Stephanie once wondered whether her work would travel across countries and cultures. It does, she says, and the reason isn't that everyone finds the same jokes funny. People laughing at the same moment is enough.",
          "In Laughology's guide to its first twenty years she explains why. Relationships grow through things people go through together, and sitting near each other is not enough. Psychologists call this shared reality. The moments don't have to be big or planned: noticing the same absurd thing counts, and so does laughing together when a plan goes wrong.",
        ],
        source: { label: "20 Years. 20 Lessons., Laughology", url: "https://laughology.co.uk/20-years-20-lessons/" },
        research: "Research points the same way, with one caution. In a lab study, people who shared a laugh with a stranger on a video call saw that person as more like themselves, and liked them more. A newer study found that laughter mostly shows a closeness that is already there.",
        studies: [
          { label: "Kurtz and Algoe, 2017", url: "https://link.springer.com/article/10.1007/s10919-016-0245-9" },
          { label: "Wood and colleagues, 2026", url: "https://par.nsf.gov/biblio/10677230-laughter-indicates-perceived-similarity-among-friends-strangers" },
        ],
      },
      tips: {
        title: "Tips for bringing your team together",
        lead: "Five things to try before the year ends, on a call or in the office.",
        items: [
          {
            title: "Never force it",
            from: "Stephanie's rule",
            quote: { text: "Enforced fun is no fun at all.", label: "Stephanie's blog, December 2022", url: "https://laughology.co.uk/an-office-christmas-party-survival-kit-for-introverts/" },
            points: [
              "Ask people “What's your thing?”, or find out quietly what each of them enjoys.",
              "Let everyone join at their own level. Invite everyone, including people on leave, and expect attendance from no one. Christmas jumpers, Secret Santa and drinking games do not suit everybody.",
              "Listen more to the people who hold back.",
            ],
          },
          {
            title: "Open a call with the fifth photo",
            from: "Stephanie's exercise",
            steps: [
              "Everyone opens the photos on their phone and finds the fifth one.",
              "One by one, people show it or describe it, and say what they felt at that moment.",
            ],
            note: "A photo gives people something concrete to talk about, which helps when English is a second language. Anyone can pick a different photo.",
          },
          {
            title: "Keep an In and Out page while you listen",
            from: "Stephanie's exercise",
            steps: [
              "Keep a notepad next to you and mark two places on the page: In and Out.",
              "In: write down what the other person is telling you. You hear it, say it to yourself and put it on paper, so it stays with you.",
              "Out: when you think of something to say, write it down and go back to listening. You no longer have to hold the sentence in your head and wait for a gap.",
            ],
            note: "Stephanie's reason: the mind wanders all the time, and writing keeps you with the person who is speaking. If you work in a second language, the Out side helps twice: you stop building a sentence in your head while someone is still talking, and your point is ready when your turn comes.",
          },
          {
            title: "Make room for one laugh a week",
            from: "From Stephanie's guide",
            text: "Once a week, ask people to share a funny mistake, a small win or something at work that made them laugh. Keep it short and optional.",
            note: "It shows the week a team really had, beyond what the project tracker recorded. In December the same round can cover the whole year.",
          },
          {
            title: "Praise the effort, not only the result",
            from: "From the video",
            text: "When you congratulate a colleague, name the result, then say what you saw them do to get there.",
          },
        ],
        copy: [
          "Five tips for bringing a team together, from Stephanie Davies of Laughology",
          "",
          "1. Never force it. Ask people what their thing is, let everyone join at their own level, and listen more to those who hold back.",
          "2. The fifth photo. Everyone finds the fifth photo on their phone, shows or describes it, and says what they felt at that moment.",
          "3. In and Out. Keep a notepad while you listen. In: what you hear. Out: what you want to say.",
          "4. One laugh a week. Ask for a funny mistake, a small win or something that made people laugh. Short and optional.",
          "5. Praise the effort, not only the result. Name the result, then say what you saw the person do to get there.",
          "",
          "From Stephanie Davies's window in Closer, the end-of-year advent calendar by UnifyHub.",
        ].join("\n"),
      },
      more: [
        { label: "20 Years. 20 Lessons.", url: "https://laughology.co.uk/20-years-20-lessons/", note: "Laughology's free guide to what twenty years have taught them about people at work." },
        { label: "Virtually Happy?", url: "https://laughology.co.uk/webinars/virtually-happy/", note: "A free Laughology webinar on feeling connected in remote and hybrid teams, 5 February 2027." },
        { label: "It's Only Banter", url: "https://laughology.co.uk/keynotes/its-only-banter/", note: "Laughology's keynote on where a joke brings people together and where it shuts someone out." },
      ],
    },
  },
  {
    number: 5,
    // Название сменили 2 декабря 2026: карточек Cards Against HR в записи нет. Тема из ее слов про forced fun (04:54 по расшифровке).
    title: "Ending the year without forced fun",
    pitch: "Better ideas than the bland party buffet, room for quiet people, and honest check-ins.",
    author: "Michelle Hartley",
    brand: "People Sorted",
    guest: true,
    format: "episode",
    formatLabel: "Podcast",
    summary: "Michelle Hartley on the beige end-of-year buffet, quiet people at the party and a check-in that gets honest answers.",
    inside: "A conversation on HR Unwritten and three ideas from Michelle to try with your team.",
    forWhom: "HR teams planning the last call or the party of the year.",
    status: "ready",
    door: 5,
    // Выпуск монтируется на 14–16 минут (решение Ксении 30 ноября); точную длину поставить после монтажа.
    duration: "about 15 min",
    action: "Listen to the episode",
    paper: "milk",
    link: "",
    content: {
      kind: "episode",
      draft: "Draft. Michelle hasn't seen this page yet. Her words are from the recording transcript and still need checking against the audio.",
      audio: null,
      audioNote: "The episode is being edited. It will be here when the window opens.",
      // Темы по порядку сборки выпуска (michelle-hartley-montage-tz.md).
      topics: [
        "What taking HR from beige to brilliant looks like in practice.",
        "The beige end-of-year buffet, and why an earlier finish might make people happier.",
        "Why a check-in with squirrel pictures gets more honest answers than “How are you?”",
        "HR Geek Squad, the community Michelle started when she missed having a team.",
        "Quiet people at the party, and what an empty battery has to do with it.",
        "Small things that bring energy back after burnout.",
        "Showing your personality when you work in a second language.",
      ],
      ideasTitle: "Three things to try from Michelle",
      // Пересказ ее ответов (05:57, 11:37, 18:16 по расшифровке); quote дословно из расшифровки, сверить на слух.
      ideas: [
        {
          title: "Swap “How are you?” for a picture scale",
          text: "Every Friday Michelle posts nine pictures of random things, squirrels one week and gothic animals the next, and people say which one they are today. Saying you're the tired squirrel is easier than saying you're tired.",
          quote: "I'm the squirrel up there who just looks really tired.",
        },
        {
          title: "Let the quiet ones recharge",
          text: "Introverts spend their energy with people instead of getting it from them. If someone sits and watches at the party, their battery may simply be low. Plan more than one kind of activity, so there's a table for a quiet chat as well as the karaoke.",
          quote: "It doesn't mean that they're having a bad time.",
        },
        {
          title: "Ten things in ten minutes",
          text: "On the last call, ask everyone to write down ten random things: a pillow, a fork, a cup, milk, a shoe. Only then say the rule. The winner is whoever brings all ten to the camera and sits back down within ten minutes.",
          quote: "It was the funniest game I think I've ever played.",
        },
      ],
    },
  },
  {
    number: 6,
    title: "A 20-minute adventure for your last team call",
    pitch: "A short Dungeons & Dragons-style game, and a version you can run with your own team.",
    author: "Laura Khalil",
    brand: "Once Upon a Roll",
    guest: true,
    format: "episode",
    formatLabel: "Podcast episode",
    summary: "A short Dungeons & Dragons game that Laura runs on air, and the same game for your own team.",
    inside: "A played episode of HR Unwritten and the adventure on one page.",
    forWhom: "Teams who meet online and have never played anything together.",
    status: "soon",
    door: 6,
    duration: null,
    action: "Listen to the episode",
    paper: "kraft",
    link: "",
    content: {
      kind: "planned",
      points: [
        "An episode where Laura is the game master and we play a short adventure on air.",
        "The same adventure on one page, so you can run it on your last team call of the year. No experience needed.",
      ],
    },
  },
  {
    // Гость с 18 ноября 2026. Сначала в окошке стояла карта «The Interview Map» (теперь INTERVIEW_MAP_CONTENT, не привязана).
    // 19 ноября 2026 Анастасия предложила игру для команды, и Ксения решила: у окошка одна аудитория и одна идея, игра.
    // Что здесь чье, записано у CV_LINE_CONTENT. Анастасия текст еще не утвердила, поэтому на странице строка draft.
    number: 7,
    title: "The Line Missing From My CV",
    pitch: "Everyone shares one thing that isn't on their CV. Works on any team call.",
    author: "Anastasia Morozova",
    brand: "Cool HR",
    guest: true,
    format: "game",
    formatLabel: "Team game",
    summary: "Everyone brings one line that isn't on their CV. Twenty minutes later the team knows who to ask for what.",
    inside: "A demo round to play right now, the steps for the host, a message to send your team and English phrases for the game.",
    forWhom: "Team leads and HR people who run the last team call of the year.",
    status: "ready",
    door: 7,
    duration: "15–20 min",
    action: "Play with your team",
    paper: "stripe",
    link: "",
    content: CV_LINE_CONTENT,
  },
  {
    // Подарок Тимура (его сообщение Ксении в Telegram 24 ноября 2026: «подборку подкастов и newsletter для HR, за кем следить»),
    // черновик прислан Google Doc 26 ноября, 27 ноября он ответил «Супер, договор». Название и все тексты списка его, дословно.
    // summary, inside и forWhom написаны нами: показать Тимуру. Дату окошка еще не назначили.
    number: 8,
    title: "HR & Talent Communities and Newsletters Worth Following in Europe",
    pitch: "A hand-picked list of HR communities and newsletters to bring into 2027.",
    author: "Timur Novopashin",
    brand: "International HR Club",
    guest: true,
    format: "material",
    formatLabel: "Hand-picked list",
    summary: "A hand-picked list of the HR and talent communities and newsletters Timur follows and recommends, mostly in Europe.",
    inside: "Six newsletters and podcasts and fourteen communities, each with a line from Timur on why it's worth your time.",
    forWhom: "HR and talent people who'd like peers to think out loud with.",
    status: "ready",
    door: 8,
    duration: null,
    action: "Open the list",
    paper: "wine",
    link: "",
    content: {
      kind: "follow-list",
      why: [
        { text: "Most of what we learn in HR and talent doesn't come from a course. It comes from practice and from sharing knowledge with peers: a colleague who solved the same problem a month earlier, or an expert who follows the market closely for a living." },
        { lead: "Talent communities", text: "are where you find those colleagues. They're a place to build connections across companies and countries, compare notes on real cases, extend your expertise and learn something new. Many of them also run offline events, so the network doesn't stay on a screen." },
        { lead: "Newsletters and podcasts", text: "do the other half of the job. They help you keep up with what's happening in hiring, labour markets, HR Tech, AI and people analytics, filtered by practitioners and experts, so you don't have to scroll your feed all day to stay current." },
      ],
      newsletters: [
        { name: "Talent Spotlight", url: "https://www.linkedin.com/newsletters/talent-spotlight-6882292101623668736/", by: "Jan Tegze", byUrl: "https://www.linkedin.com/in/jantegze/", why: "Labour market insights, hiring, job search and practical LinkedIn tips." },
        { name: "HR Leaders Podcast", url: "https://www.linkedin.com/newsletters/hr-leaders-podcast-6874375003840765952/", by: "Christopher Rainey", byUrl: "https://www.linkedin.com/in/chrisraineyhr/", why: "Conversations with senior HR and talent leaders about what's happening inside organisations." },
        { name: "Recruitment RewAIred with Van", url: "https://www.linkedin.com/newsletters/recruitment-rewaired-with-van-7320415984970833920/", by: "Vanessa Raath", byUrl: "https://www.linkedin.com/in/vanessaraath/", why: "AI in recruitment, hiring trends and Vanessa's personal take on where the industry is heading." },
        { name: "Inside Talent & Hiring", url: "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7475525050188783616", by: "Timur Novopashin", byUrl: "https://www.linkedin.com/in/timur-novopashin/", why: "Hiring, talent processes, HR Tech and labour markets across borders." },
        { name: "humans in the loop", url: "https://www.linkedin.com/newsletters/humans-in-the-loop-7317482388903665668/", by: "Jessie Schofer", byUrl: "https://www.linkedin.com/in/jessieschofer/", why: "HR Tech, AI and a personal perspective, with enough humour to keep it very readable." },
        { name: "Data Driven HR Monthly", url: "https://www.linkedin.com/newsletters/data-driven-hr-monthly-6793421002836590592/", by: "David Green", byUrl: "https://www.linkedin.com/in/davidrgreen/", why: "People analytics, data-driven HR trends and how they affect hiring and employment." },
      ],
      communities: [
        { name: "Talent Crunch Berlin", url: "https://www.linkedin.com/company/talent-crunch-berlin/", what: "A Berlin-born talent community growing across DACH and beyond. A strong mix of offline formats, from larger talent events to senior and executive experiences for People Leaders." },
        { name: "People Over Perks", by: "Leapsome", url: "https://www.linkedin.com/company/leapsome/", what: "10,000+ HR and People professionals, with a thoughtful approach to community engagement." },
        { name: "HRFull", url: "https://www.linkedin.com/company/hrfull/", what: "A Berlin-based HR community, also bringing its events to other German cities such as Hamburg." },
        { name: "International HR Club", url: "https://www.linkedin.com/company/international-hr-club/", what: "A peer-to-peer community for HR and talent professionals working globally: 2,000+ members across 50 countries. Knowledge-sharing sessions, networking between members, and help for HR leaders discovering and navigating HR Tech." },
        { name: "HR Collective", url: "https://www.linkedin.com/company/human-relations-collective/", what: "A DACH community. Fair warning: once you join, you're a \"Flamingo\" for life." },
        { name: "HIGHER Community", url: "https://www.linkedin.com/company/higher-hq/", what: "A global community built specifically for talent acquisition professionals, with 13,000+ members." },
        { name: "TruthWorks", url: "https://www.linkedin.com/company/thetruthworks/", what: "A community of verified fractional HR, People and Talent experts." },
        { name: "PromptMates", url: "https://www.linkedin.com/company/promptmates/", what: "Helps HR and People leaders use AI in their day-to-day work, through practical learning, knowledge sharing and real use cases." },
        { name: "Practi", url: "https://www.linkedin.com/company/practi-community/", what: "Focused on practical AI use and learning from real cases. Worth a look if you're exploring AI in your work." },
        { name: "L&D SHAKERS", url: "https://www.linkedin.com/company/l-d-shakers/", what: "The place to go for L&D professionals." },
        { name: "Helsinki HR Community", url: "https://www.linkedin.com/company/helsinki-hr-community/", what: "Brings HR and talent professionals together in Finland." },
        { name: "TA Café Helsinki", url: "https://www.linkedin.com/company/ta-cafe-helsinki/", what: "A talent acquisition community in Finland." },
        { name: "Recruitment Thursday", url: "https://www.linkedin.com/company/recruitment-thursday/", what: "A recruitment community in Estonia." },
        { name: "Belgrade HR Meetings", url: "https://www.linkedin.com/company/belgrade-hr-meetings/", what: "Brings the HR community together in Serbia." },
      ],
    },
  },
  {
    // Окошко-подарок на 24 декабря 2026 (решение Ксении 9 декабря: вместо квиза, в сочельник всем не до него).
    // Срок подарка (январь и февраль 2027) и адрес office@ Ксения подтвердила 9 декабря; расписание групп в окошко не пишем, все детали в чате.
    number: 9,
    title: "Two gifts for your January",
    pitch: "A free English for HR playbook (PDF) and two free months of our speaking club for new members.",
    host: { name: "UnifyHub", org: "A gift from us" },
    author: null,
    brand: "UnifyHub",
    guest: false,
    format: "gift",
    formatLabel: "Gift",
    summary: "January and February in our speaking club for HR people, free for new members, and the English for HR Playbook to keep.",
    inside: "An invitation to the English for HR speaking club, free in January and February for new members, and the playbook with ready language for hard conversations.",
    forWhom: "HR people who work in English and would like to practise with peers from other countries.",
    status: "ready",
    door: 9,
    duration: null,
    action: "See both gifts",
    paper: "wine",
    link: "",
    content: {
      kind: "gift",
      lead: "For HR people who work in English. Take one, or both.",
      gifts: [
        {
          kicker: "Gift 1 · PDF",
          title: "English for HR playbook",
          text: "A free playbook to keep, for the HR conversations you have in English.",
          cta: "Download the playbook",
          // Осеннее издание, 69 страниц, лежит на этом же сайте (app/public/advent/).
          url: "/advent/english-for-hr-playbook.pdf",
          icon: "book",
          download: true,
        },
        {
          kicker: "Gift 2 · January and February free",
          title: "English for HR speaking club",
          text: "Small groups, a new HR topic every week, native-speaker hosts. Two free months for new members.",
          cta: "Join the club",
          url: "https://t.me/Unifyhub_English_for_HR",
          icon: "chat",
        },
      ],
    },
  },
  {
    // Номер 12 и дверца 5 освободились после окошка «How to say no politely» (убрано 2 декабря 2026, копия в backups).
    number: 10,
    // Окошко преподавателей UnifyHub, придумано 2 декабря 2026. Запись еще не сделана, состав не набран.
    // С 9 декабря 2026 это последнее окошко, 25 декабря: поздравление команды по ролям и печенья с пожеланиями.
    title: "A Christmas tale and a fortune cookie",
    pitch: "Dickens's party scene read aloud with a fiddle, then a fortune cookie with an HR wish.",
    host: { name: "UnifyHub teachers", org: "Our team" },
    author: null,
    brand: "UnifyHub",
    guest: false,
    format: "episode",
    formatLabel: "Radio play and game",
    summary: "Our teachers read the Christmas party from Dickens's A Christmas Carol, and there's a fortune cookie with a wish for your year in HR.",
    inside: "A short radio play from the UnifyHub team, the old words explained, and twelve fortune cookies with wishes for people who work with people.",
    forWhom: "Everyone who opened a window this December, and their teams.",
    status: "ready",
    door: 10,
    // Сцена около 1200 слов: при 150 словах в минуту и музыке около 8 минут. Уточнить после записи.
    duration: "about 8 min",
    action: "Listen",
    paper: "kraft",
    link: "",
    content: {
      kind: "radio-play",
      draft: "Draft. The recording isn't made yet, the readers' names go here once they've agreed, and the wishes in the cookies are still to be approved.",
      // Пожелания написаны 9 декабря 2026, Ксения их еще не утвердила («пожелания списком согласуй со мной»).
      cookies: {
        title: "Take a fortune cookie",
        lead: "Twelve cookies, one wish in each. Every one of them is a good one, and every one is about working with people.",
        // Версия 2 от 9 декабря 2026: Ксения попросила убрать повтор «May» в начале каждой строки. Ждет ее утверждения.
        wishes: [
          "Every “quick question” in 2027 turns out to be quick.",
          "Your best candidate says yes on the first call.",
          "One meeting in your calendar becomes an email.",
          "Someone thanks you for a thing you thought nobody noticed.",
          "Managers start asking for your advice before the problem, not after it.",
          "Good news is hiding in your next engagement survey.",
          "Out of office will finally mean out of office.",
          "That budget request gets approved without a second deck.",
          "Laughter finds your team at least once a week.",
          "The people you hired this year are about to make you proud.",
          "Take the holiday you keep approving for everyone else.",
          "A hard conversation ends with “thank you for telling me”.",
        ],
      },
      intro: [
        "A Christmas Carol came out in December 1843, and people have been reading it aloud at Christmas ever since. We picked one scene from it.",
        "Long before he became a miser, young Ebenezer Scrooge was an apprentice to old Mr Fezziwig. On Christmas Eve, Fezziwig stops work at seven, clears the warehouse and throws a party for everyone in the business, from the clerks to the cook and the milkman. Years later, the Ghost of Christmas Past takes Scrooge back to watch it.",
        "Our teachers read it as a radio play: five voices, a fiddle and a fire. Play it at the end of your last call of the year, or listen on your own with the words below.",
      ],
      pull: { text: "The happiness he gives is quite as great as if it cost a fortune.", who: "Scrooge, about old Fezziwig" },
      source: {
        title: "A Christmas Carol",
        author: "Charles Dickens",
        year: "1843",
        url: "https://standardebooks.org/ebooks/charles-dickens/a-christmas-carol",
        label: "Read the whole book free at Standard Ebooks",
      },
      cast: [
        { role: "Narrator", note: "Carries the story from seven o'clock to the first dance.", who: "" },
        { role: "Second narrator", note: "Takes over for the supper, Sir Roger de Coverley and the goodbyes at the door.", who: "" },
        { role: "Old Fezziwig", note: "Scrooge's first master. Loud, kind and very fond of dancing.", who: "" },
        { role: "Scrooge", note: "Watches his younger self and forgets to be grumpy.", who: "" },
        { role: "The Ghost of Christmas Past", note: "Asks why such a small party matters so much.", who: "" },
      ],
      // Дословно по изданию Standard Ebooks (CC0), Stave Two. У Диккенса в оригинале «to-night», в этом издании «tonight».
      lines: [
        { who: "Old Fezziwig", text: "Yo ho, my boys! No more work tonight. Christmas Eve, Dick. Christmas, Ebenezer!" },
        { who: "Old Fezziwig", text: "Clear away, my lads, and let's have lots of room here!" },
        { who: "The Ghost", text: "A small matter, to make these silly folks so full of gratitude." },
        { who: "Scrooge", text: "He has the power to render us happy or unhappy; to make our service light or burdensome; a pleasure or a toil." },
      ],
      words: [
        { word: "'prentice", meaning: "An apprentice: a young person learning a trade from a master." },
        { word: "shutters", meaning: "Wooden panels put over the shop windows at closing time." },
        { word: "before a man can say Jack Robinson", meaning: "Very quickly." },
        { word: "forfeits", meaning: "A party game: you give up a small thing and do something silly to get it back." },
        { word: "negus", meaning: "A hot drink of port or sherry with water, sugar and spices." },
        { word: "cold roast, cold boiled", meaning: "Big pieces of roast and boiled meat, served cold for everyone to share." },
        { word: "porter", meaning: "A dark beer." },
        { word: "Sir Roger de Coverley", meaning: "An English country dance, often the last one of the evening." },
      ],
      audio: null,
      audioNote: "We record in December. The radio play will be here when the window opens.",
      howTo: [
        "If English is a second language for your team, send round the old words before you listen.",
        "Play it in the last ten minutes of your final call of the year.",
        "Afterwards, ask one question: who was the Fezziwig of your year? Someone who made work lighter with something small.",
      ],
    },
  },
];

/**
 * Окошки, снятые с календаря 9 декабря 2026, когда Ксения оставила десять окошек с 14 по 25 декабря:
 * квиз (в сочельник всем не до него), «What did you actually say?» и «Thanking a colleague». Вернуть: перенести в ADVENT_WINDOWS и задать door.
 */
export const SHELVED_WINDOWS: AdventWindow[] = [
  {
    // С 7 декабря 2026 вместо окошка Марианны (она не участвует): тест по мотивам «Самый умный HR» от Giftery и живой финал.
    // Финал Ксения ставит на предпоследний день календаря, поэтому дверца 11. Дату, время и ссылку вписать в event, когда будут.
    number: 5,
    title: "The Closer Quiz",
    author: null,
    brand: "UnifyHub",
    guest: false,
    format: "game",
    formatLabel: "Quiz and live final",
    summary: "Twelve questions on office English, December at work and this calendar. Then a live final online.",
    inside: "A 12-question quiz you can take now, a message to challenge your team and the details of the live final.",
    forWhom: "Anyone who wants to test their office English, and teams who like a bit of friendly competition.",
    status: "ready",
    duration: "5 minutes",
    action: "Take the quiz",
    paper: "wine",
    link: "",
    event: { date: "", time: "", timezone: "", place: "", onlineUrl: "", registrationUrl: "" },
    content: QUIZ_CONTENT,
  },
  {
    number: 8,
    title: "What did you actually say?",
    author: null,
    brand: "UnifyHub",
    guest: false,
    format: "game",
    formatLabel: "Game",
    summary: "Five conversations at work. Pick a reply and see how the other person hears it.",
    inside: "Five short situations in English, three possible replies in each, and a note on every reply.",
    forWhom: "Anyone who writes and talks to colleagues in English and wants a better ear for tone.",
    status: "ready",
    duration: "5–7 minutes",
    action: "Play",
    paper: "kraft",
    link: "",
    content: {
      kind: "dialogue-game",
      intro: "The situations are made up, at B1–B2 level. Nobody scores points here and nobody is wrong: every phrase simply has its own tone. You can try all three replies.",
      scenes: [
        {
          title: "The deadline",
          context: "Maya from another team asks you to send her the onboarding report by Friday. You can only have it ready by Monday.",
          goal: "Give the new date in a way that shows she can count on you.",
          partner: "Maya",
          prompt: "Hi! Could you send me the onboarding report by Friday?",
          ask: "How do you reply?",
          options: [
            {
              reply: "I'll try my best.",
              tone: "Sounds like a yes",
              reaction: "Great, so I'll have it on Friday. Thanks!",
              note: "Maya hears “I'll try my best” as agreement, so she'll expect the report on Friday. Nothing in the phrase tells her the deadline is in doubt.",
            },
            {
              reply: "Friday is impossible.",
              tone: "Sounds blunt",
              reaction: "Oh. OK… so when can I get it?",
              note: "The fact is clear, but there's no new date, so Maya has to ask for one herself. “Impossible” also sounds much harder than “Friday won't work for me”.",
            },
            {
              reply: "Friday is tight for me. I can send it on Monday morning. Would that work?",
              tone: "Clear and calm",
              reaction: "Monday morning works. Thanks for letting me know.",
              note: "“Tight” is a gentle way to say the deadline is a problem. A concrete offer and a question follow, so Maya can plan straight away.",
            },
          ],
        },
        {
          title: "Lost the thread",
          context: "On a call, Daniel went quickly through the new leave policy. At one point you lost the thread.",
          goal: "Ask him to explain it again without making the meeting longer.",
          partner: "Daniel",
          prompt: "…so that's the new leave policy. Any questions?",
          ask: "What do you say?",
          options: [
            {
              reply: "I don't understand.",
              tone: "Sounds vague",
              reaction: "Hmm. Which part exactly?",
              note: "It's honest, but it doesn't tell Daniel what to explain. With nothing to soften it, it can sound like a complaint about how he explained it.",
            },
            {
              reply: "Sorry, could you go over the carry-over rule again? I want to make sure I've got it right.",
              tone: "Specific and polite",
              reaction: "Sure. You can carry over up to five days…",
              note: "You named the part you need to hear again and said why. “I want to make sure I've got it right” shows you're interested in the topic.",
            },
            {
              reply: "What?",
              tone: "Sounds abrupt",
              reaction: "Sorry?",
              note: "On its own, “What?” can come across as rude, a bit like “Huh?”. Neutral options are “Sorry?” or “Could you say that again?”.",
            },
          ],
        },
        {
          title: "Disagreeing",
          context: "Priya suggests moving all team meetings to Monday morning. Some colleagues live in other time zones, and that time doesn't suit them.",
          goal: "Disagree and keep the conversation constructive.",
          partner: "Priya",
          prompt: "I think we should move all team meetings to Monday morning.",
          ask: "How do you reply?",
          options: [
            {
              reply: "That's a bad idea.",
              tone: "Sounds like a verdict",
              reaction: "Well, I did spend some time thinking about it…",
              note: "It judges the whole idea at once, so Priya starts defending it. You haven't given a reason yet, so there's nothing to discuss.",
            },
            {
              reply: "Maybe. We'll see.",
              tone: "Sounds like agreement",
              reaction: "OK, I'll send out the new invites then.",
              note: "Priya doesn't find out that you have an objection, so she moves on. People often hear “We'll see” as “I don't mind”.",
            },
            {
              reply: "I see why that would help. My concern is the time difference: Monday morning here is Sunday night for some of the team. Could we look at other options?",
              tone: "To the point",
              reaction: "Good point, I hadn't thought about that. What would you suggest?",
              note: "First you showed you'd heard the idea. Then you named one specific problem and offered to look for a solution together. “My concern is…” moves the talk away from the person and onto the task.",
            },
          ],
        },
        {
          title: "The reminder",
          context: "A week ago you asked Tom to approve a job description. He hasn't replied, and the job ad is due to go live on Thursday.",
          goal: "Remind him and get an answer in time.",
          partner: "Tom",
          ask: "What do you write to Tom?",
          options: [
            {
              reply: "You still haven't answered my email.",
              tone: "Sounds like blame",
              reaction: "Sorry, it's been a crazy week.",
              note: "“Still haven't” sounds like you're blaming him. Tom apologises, but his reply still says nothing about the approval or the deadline.",
            },
            {
              reply: "Just following up on the job description. We'd like to publish it on Thursday. Could you take a look by Wednesday?",
              tone: "Neutral and clear",
              reaction: "Thanks for the reminder. I'll get back to you by tomorrow.",
              note: "“Just following up” is the usual neutral way to start a reminder. Then come the reason and the deadline, so Tom knows what to do and by when.",
            },
            {
              reply: "Sorry to bother you again. I know you're very busy, it's not urgent.",
              tone: "Too soft",
              reaction: "No worries! I'll look at it when I have a moment.",
              note: "The apology and “not urgent” tell Tom there's no hurry. But the real deadline is Thursday.",
            },
          ],
        },
        {
          title: "Feedback",
          context: "Elena has sent you her draft welcome email for new joiners and wants your opinion. The email is good, but long.",
          goal: "Give her feedback she can work with.",
          partner: "Elena",
          prompt: "Here's my draft of the welcome email. What do you think?",
          ask: "How do you reply?",
          options: [
            {
              reply: "It's fine.",
              tone: "Sounds lukewarm",
              reaction: "OK… so should I send it as it is?",
              note: "“Fine” often means “it'll do”. Elena can't tell whether you like the email or whether she should change anything.",
            },
            {
              reply: "It's too long. Nobody will read it.",
              tone: "Sounds harsh",
              reaction: "Oh. Right. I'll cut it, then.",
              note: "The point is fair, but “nobody will read it” wipes out all her work. And it's still not clear what she should cut.",
            },
            {
              reply: "I like the friendly tone. It might be easier to read if it were shorter. Maybe move the IT setup steps to a separate link?",
              tone: "Specific and kind",
              reaction: "That makes sense. I'll move them and send you the new version.",
              note: "You said what works and suggested one concrete change. “It might be…” and “Maybe…” leave the decision with Elena.",
            },
          ],
        },
      ],
      phrases: [
        { en: "Friday is tight for me. I can send it on Monday morning.", note: "when a deadline is in doubt" },
        { en: "Would that work?", note: "to offer an option and let the other person decide" },
        { en: "Could you go over … again?", note: "to ask someone to explain something again" },
        { en: "My concern is …", note: "to disagree and stay on the task" },
        { en: "Just following up on …", note: "to remind someone without sounding like blame" },
        { en: "It might be easier to read if …", note: "to suggest a change gently" },
      ],
    },
  },
  {
    number: 11,
    title: "Thanking a colleague",
    author: null,
    brand: "UnifyHub",
    guest: false,
    format: "material",
    formatLabel: "Cards",
    summary: "Natural English phrases for thanking someone for something specific.",
    inside: "Six cards, each with a situation and a phrase you can copy into an email or chat.",
    forWhom: "Anyone who wants to thank colleagues at the end of the year and say more than “Thanks a lot”.",
    status: "ready",
    duration: "3 minutes",
    action: "Open",
    paper: "milk",
    link: "",
    content: {
      kind: "phrase-cards",
      intro: "A thank-you stays with people when it has two things in it: what exactly you're thanking them for, and what difference it made.",
      tip: "Swap our details for your own: the day, the task, the name.",
      cards: [
        { situation: "For help with an urgent task", phrase: "Thank you for jumping in on Friday. We wouldn't have met the deadline without you." },
        { situation: "For honest feedback", phrase: "Thanks for your honest feedback on the draft. It made the final version much clearer." },
        { situation: "For explaining something", phrase: "Thanks for walking me through the new process. It saved me a lot of time." },
        { situation: "For their patience", phrase: "Thank you for your patience while we sorted this out." },
        { situation: "For work nobody sees", phrase: "I know a lot of this work happens behind the scenes. I really appreciate how carefully you handled it." },
        { situation: "To the whole team at the end of the year", phrase: "Thank you all for a great year. I've learned a lot from working with you." },
      ],
    },
  },
];

/* ───────── Отложено: Вера Соломатина ───────── */

/**
 * Окошко 6 с Верой Соломатиной (inDrive) убрано со страницы 18 ноября 2026: на ее место встала Ванесса Раат,
 * а Вере Ксения покажет календарь отдельно. Чтобы вернуть Веру, поставьте VERA_GUEST в ADVENT_GUESTS
 * и VERA_WINDOW в ADVENT_WINDOWS (и поменяйте номер окошка, если шестое занято).
 */
export const VERA_GUEST: AdventGuest = {
    // Не приглашена на 17 ноября 2026, см. комментарий у окошка 6.
    window: 6,
    name: "Vera Solomatina",
    role: "SVP of People and Culture",
    company: "inDrive",
    about: "Leads People and Culture for more than 3,000 employees in 48 countries.",
    photo: "/advent/guests/vera-solomatina.jpg",
    linkedin: "https://www.linkedin.com/in/solomatina-vera/",
  };

export const VERA_WINDOW: AdventWindow = {
    // Вера еще не приглашена (17 ноября 2026): окошко стоит как предложение Ксении. Перед публикацией нужно ее согласие.
    number: 6,
    title: "One company in 48 countries",
    author: "Vera Solomatina",
    brand: "inDrive",
    guest: true,
    format: "episode",
    formatLabel: "Conversation",
    summary: "What helps people feel part of the same team when they work in different countries and languages.",
    inside: "A conversation with a People leader. We'll agree the format with our guest.",
    forWhom: "HR in companies with teams spread across several countries.",
    status: "soon",
    duration: null,
    action: "Open",
    paper: "milk",
    link: "",
    content: {
      kind: "planned",
      points: [
        "A conversation with Vera about keeping one culture across many countries.",
        "A few questions an HR team can ask itself at the end of the year.",
      ],
    },
  };

/* ───────── Отложено: Марианна Хаджиандониу ───────── */

/** Окошко 5 Марианны убрано 7 декабря 2026 (она не участвует), на его месте тест. Чтобы вернуть, поставьте обе константы обратно. */
export const MARIANNA_GUEST: AdventGuest = {
  window: 5,
  name: "Marianna Hadjiandoniou",
  role: "Founder and Director",
  company: "PERHA Group",
  about: "More than 25 years in HR across tech, iGaming, fintech and banking. General Secretary of the Cyprus National Paralympic Committee.",
  photo: "/advent/guests/marianna-hadjiandoniou.jpg",
  linkedin: "https://www.linkedin.com/in/bizandlove/",
};

export const MARIANNA_WINDOW: AdventWindow = {
  number: 5,
  title: "Doing something good together",
  author: "Marianna Hadjiandoniou",
  brand: "PERHA Group",
  guest: true,
  format: "episode",
  formatLabel: "Podcast episode",
  summary: "How a team can end the year by giving, and what it does for the people who take part.",
  inside: "A conversation on HR Unwritten and a simple plan for a team.",
  forWhom: "HR people looking for a year-end tradition that includes everyone.",
  status: "soon",
  duration: null,
  action: "Open",
  paper: "stripe",
  link: "",
  content: {
    kind: "planned",
    points: [
      "A conversation with Marianna about bringing people together around a good cause, in a company and beyond it.",
      "A simple plan for one thing your team can do together before the holidays.",
    ],
  },
};

/* ───────── Вспомогательное ───────── */

/** Настоящая внешняя ссылка? Пустые и неполные значения считаем отсутствующей ссылкой. */
export function isLink(url: string | null | undefined): url is string {
  return typeof url === "string" && /^https:\/\/\S+$/.test(url);
}

/** Имя для подписи на карточке: человек, а если его нет, бренд. */
export function windowBy(w: AdventWindow): string {
  return w.author ?? w.brand ?? "";
}

/** Инициалы для блока вместо фотографии. */
export function initials(w: AdventWindow): string {
  const source = w.author ?? w.brand ?? "";
  const words = source.split(/\s+/).filter(Boolean);
  return words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : source.slice(0, 1).toUpperCase();
}

/** Гость, который готовит это окошко. У окошек UnifyHub гостя нет. */
export function guestOf(w: AdventWindow): AdventGuest | undefined {
  return w.guest ? ADVENT_GUESTS.find((g) => g.window === w.number) : undefined;
}

/** Якорь окошка на странице календаря: открывает его без перезагрузки. */
export function windowHash(n: number): string {
  return `#window-${n}`;
}

/**
 * Отдельный адрес окошка, им делятся в постах и чатах: у него свои заголовок, описание и картинка для превью
 * в LinkedIn, Slack, Teams и Telegram. Человек, который по нему пришел, попадает в календарь с открытым окошком.
 */
export function windowPath(n: number): string {
  return `/window/${n}/`;
}

/** Адрес сайта для ссылок в превью (og:image и т. п.). Задается переменной SITE_URL, иначе адрес на Replit. */
export const SITE_URL = (process.env.SITE_URL || "https://closer-advent.replit.app").replace(/\/$/, "");

/** Сообщение для команды: что это, сколько займет и ссылка. Вставляется в Slack, Teams или Telegram. */
export function teamMessage(w: AdventWindow, url: string): string {
  const by = windowBy(w);
  const time = w.duration ? ` Takes ${w.duration.charAt(0).toLowerCase()}${w.duration.slice(1)}.` : "";
  return `Found this for our last calls of the year.\n\n${w.title}${by ? ` (${by})` : ""}\n${w.summary}${time}\n\n${url}`;
}

/* ───────── Расписание и номера на дверцах ─────────
   Десять окошек, по одному в рабочий день с 14 по 25 декабря 2026 (решение Ксении 9 декабря). Поле door: день по порядку, 1–10.
   Адрес окошка (#window-N) остается по его number, чтобы старые ссылки работали. Окошко без door в календаре не показано. */
export const ADVENT_DATES = ["14 December", "15 December", "16 December", "17 December", "18 December", "21 December", "22 December", "23 December", "24 December", "25 December"] as const;

/** Все окошки календаря по порядку дней, включая те, что еще готовятся. */
export const SCHEDULED_WINDOWS = ADVENT_WINDOWS.filter((w) => w.door !== undefined).sort((a, b) => (a.door ?? 99) - (b.door ?? 99));

/** Окошки, которые уже можно открыть. */
export const READY_WINDOWS = SCHEDULED_WINDOWS.filter((w) => w.status === "ready");

export function doorNumber(w: AdventWindow): number | null {
  return w.door ?? null;
}

/** День окошка, например "14 December". null, если окошка нет в расписании. */
export function windowDate(w: AdventWindow): string | null {
  return w.door ? ADVENT_DATES[w.door - 1] ?? null : null;
}

/* ───────── Карточка окна и «окно дня» (ТЗ команды от 11 декабря 2026) ───────── */

/** Кто стоит в шапке карточки окна: гость (имя, компания, фото) или UnifyHub (подпись из host, вместо фото круг «UH»). */
export function windowByline(w: AdventWindow): { name: string; org: string; photo?: string } {
  const g = guestOf(w);
  if (g) return { name: g.name, org: g.company, photo: g.photo };
  return { name: w.host?.name ?? w.brand ?? "UnifyHub", org: w.host?.org ?? "Our team" };
}

/** Подпись под заголовком окна для карточки дня: «Vanessa Raath, The Talent Hunter · Cards». */
export function windowCredit(w: AdventWindow): string {
  const g = guestOf(w);
  const by = g ? `${g.name}, ${g.company}` : (w.host?.name ?? "UnifyHub");
  return `${by} · ${w.formatLabel}`;
}

/** Окно с этим номером, если оно уже готово. */
function readyByNumber(n: number): AdventWindow | undefined {
  return ADVENT_WINDOWS.find((w) => w.number === n && w.status === "ready");
}

/** Ближайшее готовое окно с номером не больше n (если окно n еще готовится, берем предыдущее). */
function readyAtOrBefore(n: number): AdventWindow {
  for (let k = n; k >= 1; k -= 1) {
    const w = readyByNumber(k);
    if (w) return w;
  }
  return READY_WINDOWS[0];
}

/**
 * Карточка «окно дня» на первом экране, по локальной дате посетителя (ТЗ, раздел 2.3).
 * До 14 декабря START HERE и окно 1; в рабочие дни 14–25 декабря TODAY'S PICK и окно этого дня;
 * 19–20 декабря последнее вышедшее окно (5) с его датой; после 25 декабря ALL OPEN и окно 10.
 */
export function todaysPick(now: Date): { label: string; date: string; window: AdventWindow } {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const short = (n: number) => `${ADVENT_DATES[n - 1].split(" ")[0]} DEC`;
  if (y < 2026 || (y === 2026 && (m < 12 || d < 14))) return { label: "START HERE", date: short(1), window: readyAtOrBefore(1) };
  if (y > 2026 || d > 25) return { label: "ALL OPEN", date: short(10), window: readyAtOrBefore(10) };
  const day = ADVENT_DATES.findIndex((x) => x === `${d} December`) + 1;
  // Выходные 19–20 декабря: последнее вышедшее окно, это окно 5 (18 декабря).
  const n = day > 0 ? day : 5;
  const w = readyAtOrBefore(n);
  return { label: "TODAY'S PICK", date: short(w.number), window: w };
}
