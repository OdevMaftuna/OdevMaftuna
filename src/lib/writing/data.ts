/**
 * SEFR WRITING — Letter & Email (Pre-Intermediate).
 * Manba: "SEFR Writing — Letter & Email Guide" va "SEFR Writing 36 Cue Cards" (Maftuna Ismoilova).
 * 12 ta xat turi × 3 ta cue card = 36 ta topshiriq. Informal va Thank-you xatlari bu to'plamga kirmaydi.
 * Har bir cue card id'si: `${type}-${n}` (masalan "complaint-2") — writing_attempts.card_id.
 */

export type Tone = "formal" | "semi" | "informal";

export type CueCard = { n: 1 | 2 | 3; task: string; points: [string, string, string]; /** Shu cue card uchun namuna javob (100–150 so'z). */ sample?: string };

/** "Amalda sinang" savoli (MlQuiz bilan bir xil shakl). */
export type LetterQuestion = { type: "choice"; tag: string; q: string; options: string[]; answer: number; explain: string };

export type WritingType = {
  id: string;
  no: number;
  title: string;
  /** Asosiy maqsad (o'zbekcha). */
  purpose: string;
  /** Qachon yoziladi? */
  when: string;
  icon: string;
  color: string;
  tone: Tone;
  structure: { label: string; hint: string }[];
  phrases: { group: string; list: string[] }[];
  /** Mavzuga oid foydali so'zlar va collocation'lar. */
  vocab: { en: string; uz: string }[];
  /** Amalda sinash uchun savollar. */
  practice: LetterQuestion[];
  sample: { question: string; answer: string };
  cards: [CueCard, CueCard, CueCard];
};

export const TONE_LABEL: Record<Tone, string> = { formal: "Formal", semi: "Semi-formal", informal: "Do‘stona" };

/** Majburiy hajm: 100–150 so'z (kam yoki ko'p bo'lsa AI tekshiruviga yuborilmaydi). */
export const WORDS = { min: 100, ideal: 125, max: 150 };

/** Qo'llanma matni: materiallar/preint/writing-letters-guide.json (namunalar 100–150 so'z). */
export const WRITING_TYPES: WritingType[] = [
  {
    "id": "formal",
    "no": 2,
    "title": "Formal letter / email",
    "purpose": "Rasmiy murojaat",
    "when": "Tashkilot, kompaniya, direktor, manager, maktab, universitet yoki boshqa rasmiy tashkilotga yozilganda.",
    "icon": "🏛",
    "color": "#5ab0ff",
    "tone": "formal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Sir or Madam, (ism noma’lum) / Dear Mr Karimov, (ism ma’lum)"
      },
      {
        "label": "Introduction · 20–25 so‘z",
        "hint": "Kim ekaningiz + nega yozyapsiz: I am writing to enquire about…"
      },
      {
        "label": "Main body · 50–70 so‘z",
        "hint": "Har bir bullet point uchun alohida xatboshi; tafsilot va sabab bering."
      },
      {
        "label": "Request · 15–20 so‘z",
        "hint": "Aniq iltimos: I would be grateful if you could…"
      },
      {
        "label": "Closing",
        "hint": "I look forward to hearing from you. + Yours faithfully / Yours sincerely, + to‘liq ism"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I am writing to enquire about…",
          "I am writing with regard to…",
          "As a resident of this area, I…",
          "I recently came across your advertisement for…"
        ]
      },
      {
        "group": "Savol / iltimos",
        "list": [
          "I would be grateful if you could…",
          "I would appreciate it if you could let me know…",
          "I would also like to know whether…",
          "Could you possibly send me further details about…?"
        ]
      },
      {
        "group": "Bog‘lovchilar",
        "list": [
          "In addition,",
          "Furthermore,",
          "Apart from this,",
          "For this reason,"
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "Thank you in advance for your help.",
          "I look forward to hearing from you.",
          "Yours faithfully, (Dear Sir or Madam)",
          "Yours sincerely, (Dear Mr Karimov)"
        ]
      }
    ],
    "vocab": [
      {
        "en": "to enquire about",
        "uz": "…haqida so‘rash (rasmiy)"
      },
      {
        "en": "further details",
        "uz": "qo‘shimcha ma’lumot"
      },
      {
        "en": "the course fee",
        "uz": "kurs to‘lovi"
      },
      {
        "en": "duration",
        "uz": "davomiylik"
      },
      {
        "en": "class size",
        "uz": "guruh hajmi"
      },
      {
        "en": "to be available",
        "uz": "mavjud / bo‘sh bo‘lmoq"
      },
      {
        "en": "to register for",
        "uz": "…ga ro‘yxatdan o‘tmoq"
      },
      {
        "en": "at your earliest convenience",
        "uz": "imkon qadar tezroq"
      }
    ],
    "sample": {
      "question": "You want to join an English course at a language centre. Write a formal email asking for information.",
      "answer": "Dear Sir or Madam,\n\nI am writing to enquire about the evening English courses advertised on your website. I am a second-year university student, and I would like to improve my English before applying for a master’s programme abroad.\n\nFirst of all, I would be grateful if you could tell me when the next intermediate course starts and how long it lasts. As I attend lectures until 4 p.m., I would also like to know whether classes are available after 5 p.m.\n\nIn addition, could you please let me know the total course fee and whether it includes textbooks? Finally, I would appreciate some information about class sizes, as I learn best in small groups.\n\nThank you in advance for your help. I look forward to hearing from you.\n\nYours faithfully,\nMalika Rahimova"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Greeting",
        "q": "Qabul qiluvchining ismi noma’lum. Xat qanday boshlanadi?",
        "options": [
          "Hi there,",
          "Dear Sir or Madam,",
          "Dear friend,"
        ],
        "answer": 1,
        "explain": "Ism noma’lum bo‘lsa — Dear Sir or Madam, va oxiri Yours faithfully."
      },
      {
        "type": "choice",
        "tag": "Sign-off",
        "q": "“Dear Mr Karimov,” bilan boshlangan xat qanday tugaydi?",
        "options": [
          "Yours faithfully,",
          "Yours sincerely,",
          "Love,"
        ],
        "answer": 1,
        "explain": "Ism ma’lum bo‘lsa — Yours sincerely."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "I am writing to ___ about the evening courses.",
        "options": [
          "ask you",
          "enquire",
          "know"
        ],
        "answer": 1,
        "explain": "enquire about — rasmiy “ma’lumot so‘rash”."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Qaysi gap rasmiy xatga mos?",
        "options": [
          "Tell me the price, please!",
          "How much is it?",
          "I would be grateful if you could tell me the price."
        ],
        "answer": 2,
        "explain": "Rasmiy iltimos: I would be grateful if you could…"
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I would also like to know ___ classes are available after 5 p.m.",
        "options": [
          "that",
          "whether",
          "are"
        ],
        "answer": 1,
        "explain": "Bilvosita savol: know whether + darak tartibi (classes are)."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I look forward to ___ from you.",
        "options": [
          "hear",
          "hearing",
          "be heard"
        ],
        "answer": 1,
        "explain": "look forward to + -ing."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Rasmiy xatda qaysi biri ishlatilmaydi?",
        "options": [
          "I am writing to…",
          "Thanks a lot!",
          "In addition,"
        ],
        "answer": 1,
        "explain": "Thanks a lot!, qisqartmalar va undov belgisi — norasmiy."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Could you send me further ___ about the course?",
        "options": [
          "informations",
          "details",
          "advices"
        ],
        "answer": 1,
        "explain": "further details — qo‘shimcha ma’lumot. information sanalmaydi (informations ✗)."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You want to join an English course at a language centre. Write a formal email asking for information.",
        "points": [
          "Introduce yourself and explain why you are writing.",
          "Ask about the course schedule and duration.",
          "Ask about the price and class size."
        ]
      },
      {
        "n": 2,
        "task": "You recently bought a product online, but some important information was missing. Write a formal email to the company.",
        "points": [
          "Explain what you bought and when you bought it.",
          "Explain what information is missing.",
          "Ask the company to provide the information."
        ]
      },
      {
        "n": 3,
        "task": "You want to use a sports centre in your area. Write a formal email to the manager.",
        "points": [
          "Explain why you are interested in the centre.",
          "Ask about membership fees and opening hours.",
          "Ask what facilities are available."
        ]
      }
    ]
  },
  {
    "id": "semi-formal",
    "no": 3,
    "title": "Semi-formal letter / email",
    "purpose": "Tanish, lekin rasmiy munosabatdagi odamga yozish",
    "when": "Tanish, lekin juda yaqin bo‘lmagan odamga: teacher, neighbour, colleague, course teacher, landlord va h.k.",
    "icon": "🤝",
    "color": "#3ddc97",
    "tone": "semi",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Mr Brown, / Dear Mrs Saidova,"
      },
      {
        "label": "Opening · 10–15 so‘z",
        "hint": "I hope you are well. + xat sababi"
      },
      {
        "label": "Body · 60–80 so‘z",
        "hint": "Vaziyat, sabab va taklif — har biri alohida xatboshida."
      },
      {
        "label": "Polite request · 15–20 so‘z",
        "hint": "Would it be possible to…? / I was wondering if…"
      },
      {
        "label": "Closing",
        "hint": "Thank you for your understanding. + Kind regards / Best regards, + ism"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I hope you are well.",
          "I hope you had a good weekend.",
          "I am writing to let you know that…",
          "I am writing about…",
          "Thank you so much for…"
        ]
      },
      {
        "group": "Vaziyatni tushuntirish",
        "list": [
          "Unfortunately, …",
          "I am afraid that…",
          "As you know, …",
          "I have just found out that…",
          "This means that…"
        ]
      },
      {
        "group": "Muloyim iltimos / savol",
        "list": [
          "I was wondering if you could…",
          "Would it be possible to…?",
          "Could you let me know…?",
          "I would also like to know whether…",
          "Would you mind if I…?"
        ]
      },
      {
        "group": "Taklif / yechim",
        "list": [
          "Would … suit you instead?",
          "Alternatively, I could…",
          "I would be happy to…",
          "If it helps, I could…"
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "Thank you for your understanding.",
          "I really appreciate your help.",
          "Please let me know what you think.",
          "I am looking forward to…",
          "Kind regards, / Best wishes,"
        ]
      }
    ],
    "vocab": [
      {
        "en": "to reschedule",
        "uz": "boshqa vaqtga ko‘chirmoq"
      },
      {
        "en": "an appointment",
        "uz": "belgilangan uchrashuv"
      },
      {
        "en": "to clash with",
        "uz": "vaqti to‘qnash kelmoq"
      },
      {
        "en": "convenient",
        "uz": "qulay"
      },
      {
        "en": "a timetable",
        "uz": "dars jadvali"
      },
      {
        "en": "to attend",
        "uz": "qatnashmoq"
      },
      {
        "en": "in advance",
        "uz": "oldindan"
      },
      {
        "en": "a slot",
        "uz": "bo‘sh vaqt oralig‘i"
      },
      {
        "en": "to fall behind",
        "uz": "ortda qolmoq"
      },
      {
        "en": "to catch up on",
        "uz": "o‘tkazib yuborganni to‘ldirmoq"
      },
      {
        "en": "short notice",
        "uz": "oxirgi daqiqada xabar"
      },
      {
        "en": "neighbourhood",
        "uz": "mahalla"
      }
    ],
    "sample": {
      "question": "You need to change an appointment with your teacher. Write a semi-formal email.",
      "answer": "Dear Mrs Saidova,\n\nI hope you are well. I am writing about our meeting on Thursday at 3 p.m. to discuss my research project.\n\nUnfortunately, I have just found out that my driving test has been moved to Thursday afternoon, so I will not be able to attend. I am really sorry for the short notice, as I know how busy your schedule is.\n\nI was wondering if we could meet on Friday morning instead. I am free from 9 a.m. until midday, but I am happy to come at any other time that is more convenient for you. I will bring the first draft of my project, so we can go through it together.\n\nThank you for your understanding.\n\nKind regards,\nBekzod Tursunov"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Register",
        "q": "Semi-formal xatning eng yaxshi boshlanishi:",
        "options": [
          "Hey Mr Brown!",
          "Dear Mr Brown, I hope you are well.",
          "To whom it may concern,"
        ],
        "answer": 1,
        "explain": "Tanish, lekin hurmatli odam: Dear + familiya, I hope you are well."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Muloyim iltimos: “___ if we could meet on Friday.”",
        "options": [
          "I want",
          "I was wondering",
          "You must check"
        ],
        "answer": 1,
        "explain": "I was wondering if… — eng muloyim iltimos shakli."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Uchrashuvni boshqa vaqtga ko‘chirish:",
        "options": [
          "to reschedule",
          "to cancel forever",
          "to remind"
        ],
        "answer": 0,
        "explain": "reschedule — boshqa vaqtga ko‘chirmoq."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "Would it be possible ___ the meeting to Friday?",
        "options": [
          "move",
          "to move",
          "moving"
        ],
        "answer": 1,
        "explain": "Would it be possible + to + fe’l."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "My new class ___ with your lesson on Tuesdays.",
        "options": [
          "clashes",
          "crashes",
          "matches"
        ],
        "answer": 0,
        "explain": "clash with — vaqti to‘qnash kelmoq."
      },
      {
        "type": "choice",
        "tag": "Sign-off",
        "q": "Semi-formal xat oxiri:",
        "options": [
          "Yours faithfully,",
          "Kind regards,",
          "Lots of love,"
        ],
        "answer": 1,
        "explain": "Semi-formal — Kind regards / Best regards."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Qisqa muddatda xabar berganingiz uchun uzr:",
        "options": [
          "Sorry for the short notice.",
          "Sorry for the short news.",
          "Sorry for the small message."
        ],
        "answer": 0,
        "explain": "short notice — kech (qisqa muddatda) ogohlantirish."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I am happy to come at any time that is more ___ for you.",
        "options": [
          "convenience",
          "convenient",
          "conveniently"
        ],
        "answer": 1,
        "explain": "be + sifat: more convenient."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "If I miss these lessons, I will ___ behind.",
        "options": [
          "fall",
          "drop",
          "stay"
        ],
        "answer": 0,
        "explain": "fall behind — ortda qolmoq."
      },
      {
        "type": "choice",
        "tag": "Linking",
        "q": "“I could join the Thursday group. ___, I could attend online.”",
        "options": [
          "Alternatively",
          "Therefore",
          "Because"
        ],
        "answer": 0,
        "explain": "Alternatively — boshqa variant sifatida."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You need to change an appointment with your teacher. Write a semi-formal email.",
        "points": [
          "Explain why you cannot attend the original appointment.",
          "Suggest another day or time.",
          "Ask if the new time is convenient."
        ],
        "sample": "Dear Mrs Saidova,\n\nI hope you are well. I am writing about our meeting on Thursday at 3 p.m. to discuss my research project.\n\nUnfortunately, I have just found out that my driving test has been moved to Thursday afternoon, so I will not be able to attend. I am really sorry for the short notice, as I know how busy your schedule is.\n\nI was wondering if we could meet on Friday morning instead. I am free from 9 a.m. until midday, but I am happy to come at any other time that is more convenient for you. I will bring the first draft of my project, so we can go through it together.\n\nThank you for your understanding.\n\nKind regards,\nBekzod Tursunov"
      },
      {
        "n": 2,
        "task": "Your neighbour has invited you to a small community event, but you need more information. Write a semi-formal email.",
        "points": [
          "Thank them for the invitation.",
          "Ask when and where the event will take place.",
          "Ask if you need to bring anything."
        ],
        "sample": "Dear Mrs Rahimova,\n\nThank you so much for inviting me to the neighbourhood spring festival. It was very kind of you to think of me, and I would love to come.\n\nHowever, I was wondering if you could give me a few more details. Could you let me know exactly when the event starts and where it will take place? I remember you mentioned the park, but I am not sure whether it is the one next to the school or the bigger one by the river.\n\nI would also like to know whether I should bring anything. I would be happy to make some homemade samsa or help with setting up the tables, if that would be useful.\n\nThank you again for the invitation. I am really looking forward to meeting more of our neighbours.\n\nBest wishes,\nDilnoza"
      },
      {
        "n": 3,
        "task": "You are taking a course with a teacher you know. Write a semi-formal email about a problem with the timetable.",
        "points": [
          "Explain the timetable problem.",
          "Explain how it affects you.",
          "Suggest a possible solution."
        ],
        "sample": "Dear Mr Davronov,\n\nI hope you are well. I am writing about a problem with the new timetable for our IELTS course.\n\nAs you know, our Wednesday lesson has been moved from 6 p.m. to 4 p.m. Unfortunately, this clashes with my university lectures, which finish at 5 p.m. on Wednesdays, so I will miss one lesson every week. I am worried that I will fall behind, especially with the writing practice we do on those days.\n\nI was wondering if it would be possible for me to join the Thursday evening group instead. Alternatively, I could attend the Wednesday lesson online and catch up on the tasks at home.\n\nThank you for your understanding. Please let me know which option would work best for you.\n\nKind regards,\nAziz Rahmonov"
      }
    ]
  },
  {
    "id": "application",
    "no": 4,
    "title": "Application letter",
    "purpose": "Ish, kurs, dastur yoki imkoniyatga ariza",
    "when": "Ish, kurs, scholarship, programme, volunteer position yoki internship uchun ariza yozilganda.",
    "icon": "📝",
    "color": "#F5C76A",
    "tone": "formal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Sir or Madam, / Dear Ms Aliyeva,"
      },
      {
        "label": "Purpose · 20–25 so‘z",
        "hint": "Qaysi lavozim/kursga va qayerda ko‘rganingiz: I am writing to apply for…"
      },
      {
        "label": "Qualifications · 40–50 so‘z",
        "hint": "Ta’lim, tajriba, natijalar — aniq raqam va misol bilan."
      },
      {
        "label": "Suitability · 30–40 so‘z",
        "hint": "Nega aynan siz mos: shaxsiy fazilatlar + nima bera olasiz."
      },
      {
        "label": "Closing · 15–20 so‘z",
        "hint": "Intervyuga tayyorligingiz + I look forward to hearing from you."
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I am writing to apply for the position of… advertised on…",
          "I would like to be considered for…",
          "I was delighted to see your advertisement for…"
        ]
      },
      {
        "group": "Tajriba",
        "list": [
          "I have a degree in…",
          "I have two years of experience in…",
          "I am currently working as…",
          "During this time, I have developed…"
        ]
      },
      {
        "group": "Mos ekaningiz",
        "list": [
          "I believe I would be a suitable candidate because…",
          "I am confident that I could make a valuable contribution to…",
          "I work well both independently and as part of a team."
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "I would welcome the opportunity to discuss my application in an interview.",
          "Please find my CV attached.",
          "I look forward to hearing from you."
        ]
      }
    ],
    "vocab": [
      {
        "en": "a suitable candidate",
        "uz": "mos nomzod"
      },
      {
        "en": "relevant experience",
        "uz": "tegishli tajriba"
      },
      {
        "en": "a degree in",
        "uz": "…bo‘yicha diplom"
      },
      {
        "en": "to be fluent in",
        "uz": "…ni ravon bilmoq"
      },
      {
        "en": "communication skills",
        "uz": "muloqot ko‘nikmalari"
      },
      {
        "en": "to meet the requirements",
        "uz": "talablarga javob bermoq"
      },
      {
        "en": "enthusiastic about",
        "uz": "…ga ishtiyoqli"
      },
      {
        "en": "a reference",
        "uz": "tavsiyanoma"
      }
    ],
    "sample": {
      "question": "You have seen an advertisement for an English teacher position. Write an application letter.",
      "answer": "Dear Sir or Madam,\n\nI am writing to apply for the position of English teacher advertised on your website last week.\n\nI have a degree in English Philology from Urgench State University, and I have been teaching English to teenagers for the past three years. During this time, I have prepared more than forty students for the CEFR exam, and most of them achieved a B2 level. I also have experience of running speaking clubs and creating my own online materials.\n\nI believe I would be a suitable candidate because I am organised, patient and genuinely enthusiastic about teaching. I am confident that I could make a valuable contribution to your team.\n\nI would welcome the opportunity to discuss my application in an interview. Please find my CV attached.\n\nYours faithfully,\nMaftuna Ismoilova"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Ariza xatining birinchi gapi:",
        "options": [
          "I want this job very much.",
          "I am writing to apply for the position of…",
          "Hello! I am a teacher."
        ],
        "answer": 1,
        "explain": "Application — I am writing to apply for…"
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I ___ English for the past three years.",
        "options": [
          "teach",
          "have been teaching",
          "am teaching"
        ],
        "answer": 1,
        "explain": "for the past three years — present perfect continuous: have been teaching."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "I believe I would be a ___ candidate for this position.",
        "options": [
          "suitable",
          "comfortable",
          "useful"
        ],
        "answer": 0,
        "explain": "a suitable candidate — mos nomzod."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I have a degree ___ English Philology.",
        "options": [
          "of",
          "in",
          "on"
        ],
        "answer": 1,
        "explain": "a degree in + fan."
      },
      {
        "type": "choice",
        "tag": "Upgrade",
        "q": "Kuchliroq variant:",
        "options": [
          "I am good at teaching.",
          "I am genuinely enthusiastic about teaching.",
          "I like teaching very much."
        ],
        "answer": 1,
        "explain": "genuinely enthusiastic about — B2 darajali, aniq ibora."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Xat oxirida:",
        "options": [
          "Call me!",
          "I would welcome the opportunity to discuss my application in an interview.",
          "Give me the job, please."
        ],
        "answer": 1,
        "explain": "Rasmiy va ishonchli yakun."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "My students ___ a B2 level in the exam.",
        "options": [
          "achieved",
          "won",
          "got up"
        ],
        "answer": 0,
        "explain": "achieve a level — darajaga erishmoq."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Qaysi biri ariza xatida noo‘rin?",
        "options": [
          "Please find my CV attached.",
          "I’m super cool and smart!",
          "I work well as part of a team."
        ],
        "answer": 1,
        "explain": "Undov va so‘zlashuv uslubi rasmiy arizada ishlatilmaydi."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You have seen an advertisement for an English teacher position. Write an application letter.",
        "points": [
          "Introduce the position you are applying for.",
          "Describe your education and experience.",
          "Explain why you are suitable for the job."
        ]
      },
      {
        "n": 2,
        "task": "You want to apply for a summer English course. Write an application email.",
        "points": [
          "Explain why you want to join the course.",
          "Describe your English-learning experience.",
          "Explain what you hope to achieve."
        ]
      },
      {
        "n": 3,
        "task": "You are applying for a volunteer programme at a local organisation. Write an application email.",
        "points": [
          "Say why you want to volunteer.",
          "Describe two useful skills you have.",
          "Explain how you can help the organisation."
        ]
      }
    ]
  },
  {
    "id": "request",
    "no": 5,
    "title": "Request letter / email",
    "purpose": "Biror narsa so‘rash",
    "when": "Biror odamdan yordam, ma’lumot, hujjat, permission, xizmat yoki boshqa narsani so‘raganda.",
    "icon": "🙏",
    "color": "#7DF0FF",
    "tone": "formal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Sir or Madam, / Dear Mr Yusupov,"
      },
      {
        "label": "Reason · 20–25 so‘z",
        "hint": "Kim ekaningiz + nima so‘ramoqchisiz: I am writing to request…"
      },
      {
        "label": "Details · 40–60 so‘z",
        "hint": "Aniq nima kerak, nima uchun kerak, qachongacha kerak."
      },
      {
        "label": "Practical points · 20–25 so‘z",
        "hint": "Qachon/qanday olasiz yoki qaytarasiz."
      },
      {
        "label": "Polite closing",
        "hint": "I would be very grateful for your help. + Yours sincerely / faithfully"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I am writing to request…",
          "I am writing to ask whether it would be possible to…",
          "I would like to ask for your help with…"
        ]
      },
      {
        "group": "Iltimos",
        "list": [
          "I would be grateful if you could…",
          "Would it be possible for me to…?",
          "I would really appreciate it if…"
        ]
      },
      {
        "group": "Sabab",
        "list": [
          "I need it in order to…",
          "The reason for this request is that…",
          "It is required for…"
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "Please let me know when it would be convenient to…",
          "Thank you very much for considering my request.",
          "I would be very grateful for your help."
        ]
      }
    ],
    "vocab": [
      {
        "en": "a certificate",
        "uz": "ma’lumotnoma / sertifikat"
      },
      {
        "en": "a deadline",
        "uz": "oxirgi muddat"
      },
      {
        "en": "to submit",
        "uz": "topshirmoq"
      },
      {
        "en": "to collect",
        "uz": "olib ketmoq"
      },
      {
        "en": "to return",
        "uz": "qaytarmoq"
      },
      {
        "en": "in good condition",
        "uz": "yaxshi holatda"
      },
      {
        "en": "to sponsor",
        "uz": "homiylik qilmoq"
      },
      {
        "en": "urgent",
        "uz": "shoshilinch"
      }
    ],
    "sample": {
      "question": "You need a document from your university. Write a request email.",
      "answer": "Dear Sir or Madam,\n\nI am writing to request an official certificate confirming that I am a full-time student at your university. My name is Sardor Yusupov, and I am a second-year student in the Faculty of Economics.\n\nI need this document in order to apply for a student visa, as I have been accepted onto a summer exchange programme in Germany. The embassy requires the certificate in English, and the deadline for submitting my application is 15 May.\n\nI would be grateful if you could let me know how long it usually takes to prepare the certificate. I would also like to know whether I can collect it in person or receive it by email.\n\nThank you very much for considering my request.\n\nYours faithfully,\nSardor Yusupov"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Request xatining boshlanishi:",
        "options": [
          "I am writing to request…",
          "I am writing to complain about…",
          "I am writing to apply for…"
        ],
        "answer": 0,
        "explain": "Request — I am writing to request…"
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I need this document in order ___ for a visa.",
        "options": [
          "to apply",
          "applying",
          "for apply"
        ],
        "answer": 0,
        "explain": "in order to + fe’l (maqsad)."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "Would it be possible for me ___ the book until Monday?",
        "options": [
          "borrow",
          "to borrow",
          "borrowing"
        ],
        "answer": 1,
        "explain": "possible for me + to + fe’l."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "I promise to return the camera in good ___.",
        "options": [
          "condition",
          "position",
          "situation"
        ],
        "answer": 0,
        "explain": "in good condition — yaxshi holatda."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "The ___ for submitting the application is 15 May.",
        "options": [
          "deadline",
          "dateline",
          "headline"
        ],
        "answer": 0,
        "explain": "deadline — oxirgi muddat."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Eng muloyim iltimos:",
        "options": [
          "Send it now.",
          "I would be grateful if you could send it.",
          "You have to send it."
        ],
        "answer": 1,
        "explain": "I would be grateful if you could… — rasmiy va muloyim."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I would like to know whether I ___ it by email.",
        "options": [
          "can receive",
          "can I receive",
          "receive can"
        ],
        "answer": 0,
        "explain": "Bilvosita savolda darak tartibi: I can receive."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Xat oxiri:",
        "options": [
          "Thank you very much for considering my request.",
          "Bye!",
          "Answer quickly."
        ],
        "answer": 0,
        "explain": "Rasmiy minnatdorchilik bilan yakunlash."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You need a document from your university. Write a request email.",
        "points": [
          "Explain which document you need.",
          "Explain why you need it.",
          "Ask when and how you can receive it."
        ]
      },
      {
        "n": 2,
        "task": "You are organising a school event and need help from a local company. Write a request email.",
        "points": [
          "Explain what event you are organising.",
          "Ask for a specific kind of help.",
          "Explain why their help would be useful."
        ]
      },
      {
        "n": 3,
        "task": "You want to borrow something from a course teacher for a project. Write a request email.",
        "points": [
          "Explain what you are working on.",
          "Say what you would like to borrow.",
          "Ask when you can collect and return it."
        ]
      }
    ]
  },
  {
    "id": "complaint",
    "no": 6,
    "title": "Complaint letter / email",
    "purpose": "Shikoyat qilish",
    "when": "Yomon xizmat, mahsulot muammosi, kechikish, noto‘g‘ri xizmat, shovqin, mehmonxona muammosi va h.k. haqida shikoyat qilganda.",
    "icon": "😤",
    "color": "#ff6a8a",
    "tone": "formal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Sir or Madam, / Dear Manager,"
      },
      {
        "label": "Introduction · 20–25 so‘z",
        "hint": "Nima, qachon, qayerda: I am writing to complain about…"
      },
      {
        "label": "Problems · 50–60 so‘z",
        "hint": "2 ta muammo — har biri dalil va ta’siri bilan."
      },
      {
        "label": "Expected action · 20–30 so‘z",
        "hint": "Aniq yechim: refund, replacement, discount, apology."
      },
      {
        "label": "Closing",
        "hint": "I look forward to your prompt reply. + Yours faithfully"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I am writing to complain about…",
          "I am writing to express my dissatisfaction with…",
          "I was extremely disappointed with…"
        ]
      },
      {
        "group": "Muammo",
        "list": [
          "To begin with, …",
          "What is more, …",
          "To make matters worse, …",
          "This caused me a great deal of inconvenience."
        ]
      },
      {
        "group": "Talab",
        "list": [
          "I would therefore like to request a full refund.",
          "I expect a replacement to be sent as soon as possible.",
          "I believe I am entitled to…"
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "I look forward to your prompt reply.",
          "I hope this matter will be resolved quickly.",
          "Yours faithfully,"
        ]
      }
    ],
    "vocab": [
      {
        "en": "a full refund",
        "uz": "pulni to‘liq qaytarish"
      },
      {
        "en": "a replacement",
        "uz": "almashtirib berish"
      },
      {
        "en": "faulty / damaged",
        "uz": "nosoz / shikastlangan"
      },
      {
        "en": "dissatisfied with",
        "uz": "…dan norozi"
      },
      {
        "en": "unacceptable",
        "uz": "qabul qilib bo‘lmaydigan"
      },
      {
        "en": "to be entitled to",
        "uz": "…ga haqli bo‘lmoq"
      },
      {
        "en": "compensation",
        "uz": "kompensatsiya"
      },
      {
        "en": "to resolve a problem",
        "uz": "muammoni hal qilmoq"
      }
    ],
    "sample": {
      "question": "You stayed at a hotel and were unhappy with the service. Write a complaint email.",
      "answer": "Dear Sir or Madam,\n\nI am writing to complain about my recent stay at your hotel from 10 to 13 June. Unfortunately, the service I received was far below the standard advertised on your website.\n\nTo begin with, the air conditioning in my room did not work, even though I reported the problem to reception twice. As a result, I hardly slept during the three nights. To make matters worse, breakfast was served thirty minutes late every morning, so I was late for two important business meetings.\n\nI find this situation completely unacceptable for a four-star hotel. I would therefore like to request a partial refund for my stay, or at least a significant discount on my next booking.\n\nI look forward to your prompt reply.\n\nYours faithfully,\nAziz Karimov"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Shikoyat xatining boshlanishi:",
        "options": [
          "I am writing to complain about…",
          "I am writing to thank you for…",
          "I hope you are well!"
        ],
        "answer": 0,
        "explain": "Complaint — I am writing to complain about…"
      },
      {
        "type": "choice",
        "tag": "Linking",
        "q": "Ikkinchi, yanada yomon muammoni qo‘shish:",
        "options": [
          "To make matters worse,",
          "In conclusion,",
          "For example,"
        ],
        "answer": 0,
        "explain": "To make matters worse — vaziyat yanada yomonlashganini bildiradi."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Pulni to‘liq qaytarishni so‘rash:",
        "options": [
          "a full refund",
          "a full return",
          "a full repay"
        ],
        "answer": 0,
        "explain": "a full refund — to‘liq pul qaytarish."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "The air conditioning did not work, even though I ___ it twice.",
        "options": [
          "report",
          "had reported",
          "have reported"
        ],
        "answer": 1,
        "explain": "O‘tmishdagi harakatdan oldin bo‘lgan harakat — past perfect: had reported."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Eng to‘g‘ri rasmiy shikoyat:",
        "options": [
          "Your hotel is terrible!!!",
          "I find this situation completely unacceptable.",
          "I hate your hotel."
        ],
        "answer": 1,
        "explain": "Rasmiy, lekin qat’iy: completely unacceptable."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I am writing to express my dissatisfaction ___ the service.",
        "options": [
          "about with",
          "with",
          "for"
        ],
        "answer": 1,
        "explain": "dissatisfaction with — …dan noroziligim."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "The phone arrived ___ — the screen was broken.",
        "options": [
          "damaged",
          "damaging",
          "damage"
        ],
        "answer": 0,
        "explain": "arrived damaged — shikastlangan holda keldi."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Javobni tez kutayotganingizni bildirish:",
        "options": [
          "I look forward to your prompt reply.",
          "Answer me now.",
          "Write back soon, mate!"
        ],
        "answer": 0,
        "explain": "prompt reply — tezkor javob (rasmiy)."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You stayed at a hotel and were unhappy with the service. Write a complaint email.",
        "points": [
          "Describe two problems you experienced.",
          "Explain how the problems affected your stay.",
          "Say what solution you expect."
        ]
      },
      {
        "n": 2,
        "task": "You ordered a product online, but it arrived damaged. Write a complaint email.",
        "points": [
          "Give details about the order.",
          "Describe the problem with the product.",
          "Request a replacement or another solution."
        ]
      },
      {
        "n": 3,
        "task": "You joined a course but were unhappy with the organisation. Write a complaint email.",
        "points": [
          "Explain what went wrong.",
          "Give specific examples.",
          "Suggest what the centre should do."
        ]
      }
    ]
  },
  {
    "id": "invitation",
    "no": 7,
    "title": "Invitation letter / email",
    "purpose": "Taklif qilish",
    "when": "Birthday, wedding, party, meeting, event yoki celebrationga taklif qilganda.",
    "icon": "🎉",
    "color": "#ffb347",
    "tone": "informal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Hi Aziza, / Dear Aziza,"
      },
      {
        "label": "Invitation · 15–20 so‘z",
        "hint": "Nima munosabat bilan va kimni taklif qilyapsiz."
      },
      {
        "label": "Details · 40–50 so‘z",
        "hint": "Sana, vaqt, joy + nima qilinadi."
      },
      {
        "label": "Extra info · 25–35 so‘z",
        "hint": "Nima olib kelish, transport, dress code, nega qiziq bo‘ladi."
      },
      {
        "label": "Confirmation",
        "hint": "Let me know if you can make it! + Best wishes, + ism"
      }
    ],
    "phrases": [
      {
        "group": "Taklif",
        "list": [
          "I’m having a party to celebrate…, and I’d love you to come!",
          "Would you like to join us for…?",
          "I was wondering if you’d like to come to…"
        ]
      },
      {
        "group": "Tafsilot",
        "list": [
          "It’s on Saturday 12 May at 6 p.m.",
          "We’re meeting at… — it’s just round the corner from…",
          "There’ll be live music and lots of food."
        ]
      },
      {
        "group": "Qo‘shimcha",
        "list": [
          "Feel free to bring a friend.",
          "You don’t need to bring anything — just yourself!",
          "Don’t forget to…"
        ]
      },
      {
        "group": "Tasdiqlash",
        "list": [
          "Can you let me know by Thursday if you can make it?",
          "I really hope you can come!",
          "See you there!"
        ]
      }
    ],
    "vocab": [
      {
        "en": "to celebrate",
        "uz": "nishonlamoq"
      },
      {
        "en": "to make it",
        "uz": "kela olmoq (ulgurmoq)"
      },
      {
        "en": "to RSVP / to confirm",
        "uz": "tasdiqlamoq"
      },
      {
        "en": "a get-together",
        "uz": "kichik yig‘in"
      },
      {
        "en": "a venue",
        "uz": "o‘tkaziladigan joy"
      },
      {
        "en": "live music",
        "uz": "jonli musiqa"
      },
      {
        "en": "to dress up",
        "uz": "chiroyli kiyinmoq"
      },
      {
        "en": "to look forward to",
        "uz": "intiq kutmoq"
      }
    ],
    "sample": {
      "question": "Invite a friend to your birthday party.",
      "answer": "Hi Aziza,\n\nGuess what? I’m turning twenty next Saturday, and I’m having a small party to celebrate. I’d love you to come!\n\nIt’s on Saturday 12 May at 6 p.m. at the Riverside Café, which is just round the corner from our old school. I’ve booked the terrace, so we’ll have a great view of the river. There’ll be live music, lots of delicious food and, of course, a huge chocolate cake.\n\nYou don’t need to bring anything — just yourself! However, feel free to bring your sister if she’s free, as I know she loves music as much as we do.\n\nCan you let me know by Thursday if you can make it? I really hope you can come!\n\nBest wishes,\nKamola"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Do‘stni taklif qilish:",
        "options": [
          "I’d love you to come!",
          "You must come.",
          "Your attendance is required."
        ],
        "answer": 0,
        "explain": "I’d love you to come! — iliq, norasmiy taklif."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Can you let me know if you can ___ it?",
        "options": [
          "make",
          "do",
          "take"
        ],
        "answer": 0,
        "explain": "make it — kela olmoq/ulgurmoq."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "It’s ___ Saturday 12 May ___ 6 p.m.",
        "options": [
          "on … at",
          "in … on",
          "at … in"
        ],
        "answer": 0,
        "explain": "on + kun/sana, at + soat."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "There ___ live music and lots of food.",
        "options": [
          "will be",
          "will have",
          "is having"
        ],
        "answer": 0,
        "explain": "There will be — bo‘ladi (kelasi zamon)."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Do‘stga xatning eng yaxshi yakuni:",
        "options": [
          "Yours faithfully,",
          "Best wishes,",
          "Respectfully yours,"
        ],
        "answer": 1,
        "explain": "Norasmiy: Best wishes / See you soon / Love."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Hech narsa olib kelish shart emas:",
        "options": [
          "You don’t need to bring anything.",
          "You don’t must bring anything.",
          "You needn’t to bring anything."
        ],
        "answer": 0,
        "explain": "don’t need to + fe’l."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Bayram o‘tkaziladigan joy:",
        "options": [
          "a venue",
          "a vacancy",
          "a view"
        ],
        "answer": 0,
        "explain": "venue — tadbir o‘tadigan joy."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I’m ___ a party next Saturday.",
        "options": [
          "have",
          "having",
          "had"
        ],
        "answer": 1,
        "explain": "Rejalashtirilgan kelajak — present continuous: I’m having."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "Invite a friend to your birthday party.",
        "points": [
          "Give the date, time and place.",
          "Describe what you are planning to do.",
          "Ask your friend to confirm attendance."
        ]
      },
      {
        "n": 2,
        "task": "Invite a classmate to a study group before an important exam.",
        "points": [
          "Explain why you are organising the study group.",
          "Give the meeting time and place.",
          "Tell them what they should bring or prepare."
        ]
      },
      {
        "n": 3,
        "task": "Invite a friend to a local cultural event.",
        "points": [
          "Introduce the event.",
          "Give the date, time and location.",
          "Explain why you think your friend would enjoy it."
        ]
      }
    ]
  },
  {
    "id": "apology",
    "no": 8,
    "title": "Apology letter / email",
    "purpose": "Uzr so‘rash",
    "when": "Kech qolish, uchrashuvga bormaslik, xato qilish, biror narsani buzish yoki va’dani bajarmaslik kabi holatlarda.",
    "icon": "🙇",
    "color": "#b388ff",
    "tone": "semi",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Mr Brown, / Hi Dilnoza,"
      },
      {
        "label": "Apology · 15–20 so‘z",
        "hint": "Darhol uzr so‘rang: I am writing to apologise for…"
      },
      {
        "label": "Explanation · 40–50 so‘z",
        "hint": "Nima bo‘ldi va nega — bahona emas, rost sabab."
      },
      {
        "label": "Solution · 25–35 so‘z",
        "hint": "Vaziyatni qanday tuzatasiz: yangi vaqt, yordam, almashtirish."
      },
      {
        "label": "Promise + closing",
        "hint": "It won’t happen again. + Kind regards / Best wishes,"
      }
    ],
    "phrases": [
      {
        "group": "Uzr",
        "list": [
          "I am writing to apologise for…",
          "I am really sorry that I…",
          "Please accept my sincere apologies for…"
        ]
      },
      {
        "group": "Tushuntirish",
        "list": [
          "Unfortunately, …",
          "What happened was that…",
          "I completely forgot that…",
          "It was entirely my fault."
        ]
      },
      {
        "group": "Yechim",
        "list": [
          "To make up for it, I would be happy to…",
          "Would it be possible to…?",
          "I could… instead, if that suits you."
        ]
      },
      {
        "group": "Va’da",
        "list": [
          "I promise it won’t happen again.",
          "I will make sure that…",
          "Thank you for your patience and understanding."
        ]
      }
    ],
    "vocab": [
      {
        "en": "to apologise for",
        "uz": "…uchun uzr so‘ramoq"
      },
      {
        "en": "to let someone down",
        "uz": "kimnidir umidsizlantirmoq"
      },
      {
        "en": "to make up for",
        "uz": "o‘rnini to‘ldirmoq"
      },
      {
        "en": "unexpectedly",
        "uz": "kutilmaganda"
      },
      {
        "en": "an emergency",
        "uz": "favqulodda holat"
      },
      {
        "en": "inconvenience",
        "uz": "noqulaylik"
      },
      {
        "en": "to be held up",
        "uz": "ushlanib qolmoq"
      },
      {
        "en": "sincere",
        "uz": "samimiy"
      }
    ],
    "sample": {
      "question": "You missed an important meeting with your teacher. Write an apology email.",
      "answer": "Dear Mr Brown,\n\nI am writing to apologise for missing our meeting yesterday afternoon. I know you had set aside time to discuss my essay, and I feel terrible that I let you down.\n\nUnfortunately, my younger brother was taken ill at school, and as my parents were both at work, I had to take him to the doctor. Everything happened so quickly that I completely forgot to let you know. I realise that I should have sent you a message.\n\nTo make up for it, I would be happy to meet at any time that suits you this week. I am free every day after 2 p.m.\n\nPlease accept my sincere apologies once again. It will not happen again.\n\nKind regards,\nDilshod Rahimov"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Uzr xatining boshlanishi:",
        "options": [
          "I am writing to apologise for…",
          "I am writing to complain about…",
          "I am writing to invite you…"
        ],
        "answer": 0,
        "explain": "Apology — I am writing to apologise for…"
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I am writing to apologise ___ missing the meeting.",
        "options": [
          "for",
          "about",
          "to"
        ],
        "answer": 0,
        "explain": "apologise for + -ing."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I realise that I ___ sent you a message.",
        "options": [
          "should send",
          "should have sent",
          "must sent"
        ],
        "answer": 1,
        "explain": "O‘tmishdagi afsus: should have + V3."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "To ___ for it, I can help you this weekend.",
        "options": [
          "make up",
          "make out",
          "take up"
        ],
        "answer": 0,
        "explain": "make up for — o‘rnini to‘ldirmoq."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "I feel terrible that I ___ you down.",
        "options": [
          "let",
          "put",
          "made"
        ],
        "answer": 0,
        "explain": "let someone down — umidsizlantirmoq."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Rasmiyroq uzr:",
        "options": [
          "Sorry, my bad!",
          "Please accept my sincere apologies.",
          "Oops, sorry!"
        ],
        "answer": 1,
        "explain": "Please accept my sincere apologies — rasmiy/semi-formal."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I was ___ in traffic for over an hour.",
        "options": [
          "held up",
          "held on",
          "hold up"
        ],
        "answer": 0,
        "explain": "be held up — ushlanib qolmoq (passive)."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Va’da berish:",
        "options": [
          "It will not happen again.",
          "It will happen again.",
          "Maybe next time."
        ],
        "answer": 0,
        "explain": "Uzr xati va’da bilan yakunlanadi."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You missed an important meeting with your teacher. Write an apology email.",
        "points": [
          "Apologise for missing the meeting.",
          "Explain what happened.",
          "Suggest another meeting time."
        ]
      },
      {
        "n": 2,
        "task": "You promised to help a friend with a project but could not do it. Write an apology email.",
        "points": [
          "Apologise for not helping.",
          "Explain the reason.",
          "Offer another way to help."
        ]
      },
      {
        "n": 3,
        "task": "You returned something you borrowed later than you promised. Write an apology email.",
        "points": [
          "Apologise for the delay.",
          "Explain why it happened.",
          "Promise to be more careful in the future."
        ]
      }
    ]
  },
  {
    "id": "advice",
    "no": 10,
    "title": "Advice letter / email",
    "purpose": "Maslahat berish",
    "when": "Kimdir sizga muammosi haqida yozadi va siz unga maslahat berasiz.",
    "icon": "💡",
    "color": "#ffe08a",
    "tone": "informal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Hi Jasur,"
      },
      {
        "label": "React · 15–20 so‘z",
        "hint": "Xatiga munosabat: Thanks for your email. I’m sorry to hear that…"
      },
      {
        "label": "Advice 1–2 · 50–70 so‘z",
        "hint": "Har bir maslahat + sabab/natija (That way, … / This will help you…)."
      },
      {
        "label": "Advice 3 · 15–25 so‘z",
        "hint": "Qo‘shimcha maslahat yoki o‘z tajribangiz."
      },
      {
        "label": "Encouragement",
        "hint": "I’m sure you’ll… Good luck! + Take care,"
      }
    ],
    "phrases": [
      {
        "group": "Munosabat",
        "list": [
          "Thanks for your email — it was great to hear from you.",
          "I’m sorry to hear that you’re having trouble with…",
          "Don’t worry — lots of people feel the same."
        ]
      },
      {
        "group": "Maslahat",
        "list": [
          "If I were you, I’d…",
          "Why don’t you…?",
          "You should definitely…",
          "It might be a good idea to…",
          "Have you thought about…-ing?"
        ]
      },
      {
        "group": "Natija",
        "list": [
          "That way, you’ll…",
          "This will help you to…",
          "It worked really well for me."
        ]
      },
      {
        "group": "Ruhlantirish",
        "list": [
          "I’m sure you’ll be fine.",
          "Keep it up!",
          "Good luck, and let me know how it goes!"
        ]
      }
    ],
    "vocab": [
      {
        "en": "to make progress",
        "uz": "rivojlanmoq"
      },
      {
        "en": "to build confidence",
        "uz": "o‘ziga ishonchni oshirmoq"
      },
      {
        "en": "to set goals",
        "uz": "maqsad qo‘ymoq"
      },
      {
        "en": "to stay motivated",
        "uz": "ruhini tushirmaslik"
      },
      {
        "en": "to practise regularly",
        "uz": "muntazam mashq qilmoq"
      },
      {
        "en": "to pick up words",
        "uz": "so‘zlarni o‘zlashtirib olmoq"
      },
      {
        "en": "a language exchange",
        "uz": "til almashinuvi (suhbat sherigi)"
      },
      {
        "en": "to give it a try",
        "uz": "sinab ko‘rmoq"
      }
    ],
    "sample": {
      "question": "Your friend wants to improve their English but does not know how. Write a reply giving advice.",
      "answer": "Hi Jasur,\n\nThanks for your email — it was great to hear from you! I’m sorry to hear that you’re finding it hard to improve your English, but don’t worry, lots of people feel the same.\n\nIf I were you, I’d start reading short stories or news articles every day. That way, you’ll pick up new words in context, and they’ll be much easier to remember. As for speaking and listening, why don’t you join a language exchange? You could also watch English series with subtitles — it worked really well for me.\n\nMost importantly, try to practise a little every day rather than a lot once a week. Set yourself small goals, and you’ll soon notice real progress.\n\nGood luck, and let me know how it goes!\n\nTake care,\nNodira"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Maslahat berish:",
        "options": [
          "If I were you, I’d…",
          "If I was you, I will…",
          "If I am you, I would…"
        ],
        "answer": 0,
        "explain": "If I were you, I’d… — klassik maslahat iborasi."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "Have you thought about ___ a speaking club?",
        "options": [
          "join",
          "joining",
          "to join"
        ],
        "answer": 1,
        "explain": "about (predlog) + -ing."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "It might be a good idea ___ a study plan.",
        "options": [
          "make",
          "to make",
          "making"
        ],
        "answer": 1,
        "explain": "It might be a good idea + to + fe’l."
      },
      {
        "type": "choice",
        "tag": "Linking",
        "q": "Read every day. ___, you’ll learn words in context.",
        "options": [
          "That way",
          "However",
          "Although"
        ],
        "answer": 0,
        "explain": "That way — shunday qilib (natija)."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Try to practise ___ — a little every day.",
        "options": [
          "regularly",
          "rarely",
          "recently"
        ],
        "answer": 0,
        "explain": "practise regularly — muntazam mashq qilmoq."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "Why don’t you ___ English films with subtitles?",
        "options": [
          "watch",
          "to watch",
          "watching"
        ],
        "answer": 0,
        "explain": "Why don’t you + fe’l (to‘siz)."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Do‘stni ruhlantirish:",
        "options": [
          "I’m sure you’ll be fine.",
          "It is impossible.",
          "You will fail."
        ],
        "answer": 0,
        "explain": "I’m sure you’ll be fine — ruhlantiruvchi yakun."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Maslahat xati qaysi uslubda?",
        "options": [
          "Rasmiy (Yours faithfully)",
          "Norasmiy (Take care)",
          "Akademik"
        ],
        "answer": 1,
        "explain": "Do‘stga maslahat — norasmiy uslub."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "Your friend wants to improve their English but does not know how. Write a reply giving advice.",
        "points": [
          "Give advice about vocabulary and reading.",
          "Give advice about speaking and listening.",
          "Encourage your friend to practise regularly."
        ]
      },
      {
        "n": 2,
        "task": "Your friend is worried about an upcoming English exam. Write a reply giving advice.",
        "points": [
          "Suggest how to organise study time.",
          "Suggest ways to practise weak skills.",
          "Give some advice about staying calm and confident."
        ]
      },
      {
        "n": 3,
        "task": "Your friend has recently moved to a new city and finds it difficult to make friends. Write a reply giving advice.",
        "points": [
          "Suggest places where they can meet people.",
          "Suggest activities they could join.",
          "Give encouraging advice."
        ]
      }
    ]
  },
  {
    "id": "enquiry",
    "no": 11,
    "title": "Enquiry / Inquiry",
    "purpose": "Ma’lumot so‘rash",
    "when": "Asosiy maqsad — information olish: price, date, timetable, accommodation, facilities, requirements, availability, registration va h.k.",
    "icon": "❓",
    "color": "#6ee7f9",
    "tone": "formal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Sir or Madam,"
      },
      {
        "label": "Purpose · 20–25 so‘z",
        "hint": "Qayerda ko‘rdingiz + nima haqida: I am writing to enquire about…"
      },
      {
        "label": "Questions · 60–80 so‘z",
        "hint": "3 ta savol guruhi — har biri alohida xatboshida, sabab bilan."
      },
      {
        "label": "Closing · 10–15 so‘z",
        "hint": "Thank you in advance… I look forward to hearing from you."
      },
      {
        "label": "Sign-off",
        "hint": "Yours faithfully, + to‘liq ism"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I am writing to enquire about…",
          "I saw your advertisement in… and I would like some further information.",
          "I am interested in… and would like to know more about it."
        ]
      },
      {
        "group": "Savollar (bilvosita)",
        "list": [
          "Could you tell me when…?",
          "I would like to know whether…",
          "I was also wondering what… includes.",
          "Is it possible to…?"
        ]
      },
      {
        "group": "Ketma-ketlik",
        "list": [
          "First of all, …",
          "Secondly, …",
          "Finally, …",
          "I would also appreciate information about…"
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "Thank you in advance for your help.",
          "I look forward to hearing from you.",
          "Yours faithfully,"
        ]
      }
    ],
    "vocab": [
      {
        "en": "accommodation",
        "uz": "turar joy"
      },
      {
        "en": "a host family",
        "uz": "mezbon oila"
      },
      {
        "en": "to be included",
        "uz": "narxga kirgan bo‘lmoq"
      },
      {
        "en": "facilities",
        "uz": "sharoitlar / jihozlar"
      },
      {
        "en": "availability",
        "uz": "bo‘sh joy mavjudligi"
      },
      {
        "en": "a deposit",
        "uz": "oldindan to‘lov"
      },
      {
        "en": "to register",
        "uz": "ro‘yxatdan o‘tmoq"
      },
      {
        "en": "the timetable",
        "uz": "jadval"
      }
    ],
    "sample": {
      "question": "You are interested in a summer English course abroad. Write an enquiry email.",
      "answer": "Dear Sir or Madam,\n\nI saw your advertisement for summer English courses in Edinburgh, and I am writing to enquire about the intermediate programme.\n\nFirst of all, could you tell me when the July course starts and how long it lasts? As I am a university student, I can only travel during my summer holidays.\n\nSecondly, I would like to know the total cost of the course and whether accommodation is included. If possible, I would prefer to stay with a host family, as I would like to practise my English outside the classroom too.\n\nFinally, I would appreciate some information about class sizes and the daily timetable.\n\nThank you in advance for your help. I look forward to hearing from you.\n\nYours faithfully,\nShahzoda Ergasheva"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Enquiry xatining boshlanishi:",
        "options": [
          "I am writing to enquire about…",
          "I am writing to apply for…",
          "I am writing to apologise…"
        ],
        "answer": 0,
        "explain": "Enquiry — ma’lumot so‘rash: enquire about."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "Could you tell me when the course ___?",
        "options": [
          "does start",
          "starts",
          "start does"
        ],
        "answer": 1,
        "explain": "Bilvosita savolda darak tartibi: when the course starts."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I would like to know whether accommodation ___.",
        "options": [
          "is included",
          "includes is",
          "is it included"
        ],
        "answer": 0,
        "explain": "whether + darak tartibi, passive: is included."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Turar joy:",
        "options": [
          "accommodation",
          "accommodating",
          "accomodation"
        ],
        "answer": 0,
        "explain": "accommodation — ikki c, ikki m."
      },
      {
        "type": "choice",
        "tag": "Linking",
        "q": "Oxirgi savolni kiritish:",
        "options": [
          "Finally,",
          "In contrast,",
          "As a result,"
        ],
        "answer": 0,
        "explain": "First of all → Secondly → Finally."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "I would prefer to stay with a ___ family.",
        "options": [
          "host",
          "guest",
          "home"
        ],
        "answer": 0,
        "explain": "host family — mezbon oila."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Rasmiy savol:",
        "options": [
          "How much?",
          "I would appreciate some information about the price.",
          "Tell me the price!"
        ],
        "answer": 1,
        "explain": "I would appreciate some information about… — rasmiy."
      },
      {
        "type": "choice",
        "tag": "Difference",
        "q": "Enquiry va Request farqi:",
        "options": [
          "Enquiry — ma’lumot so‘raysiz",
          "Enquiry — shikoyat qilasiz",
          "Enquiry — ishga ariza"
        ],
        "answer": 0,
        "explain": "Enquiry — information; Request — biror narsa qilib berishni so‘rash."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You are interested in a summer English course abroad. Write an enquiry email.",
        "points": [
          "Ask when the course starts and how long it lasts.",
          "Ask about the price and accommodation.",
          "Ask about the class size and timetable."
        ]
      },
      {
        "n": 2,
        "task": "You saw an advertisement for a weekend photography course. Write an enquiry email.",
        "points": [
          "Ask about the course content.",
          "Ask about the price and equipment.",
          "Ask how to register."
        ]
      },
      {
        "n": 3,
        "task": "You want to stay at a hotel during a holiday. Write an enquiry email.",
        "points": [
          "Ask about available rooms and prices.",
          "Ask about hotel facilities.",
          "Ask about transport or location information."
        ]
      }
    ]
  },
  {
    "id": "reply",
    "no": 12,
    "title": "Reply / response letter",
    "purpose": "Kelgan xatga javob berish",
    "when": "Sizga kimdir xat/email yuboradi va siz uning savollariga yoki pointslariga javob berasiz.",
    "icon": "↩️",
    "color": "#3987E5",
    "tone": "informal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Hi Madina,"
      },
      {
        "label": "Thank them · 15–20 so‘z",
        "hint": "Thanks for your email! It was great to hear from you."
      },
      {
        "label": "Answers · 70–90 so‘z",
        "hint": "Uning har bir savoliga alohida xatboshida javob bering."
      },
      {
        "label": "Recommendation · 15–20 so‘z",
        "hint": "Fikringiz / tavsiyangiz + sabab."
      },
      {
        "label": "Closing",
        "hint": "Write back soon! + Best wishes / Take care,"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "Thanks for your email — it was lovely to hear from you!",
          "Sorry it’s taken me so long to reply.",
          "You asked me about…, so let me tell you."
        ]
      },
      {
        "group": "Javob berish",
        "list": [
          "As for…, …",
          "When it comes to…, …",
          "The best thing about it is that…",
          "To be honest, …"
        ]
      },
      {
        "group": "Tavsiya",
        "list": [
          "I’d definitely recommend it because…",
          "If you get the chance, you should…",
          "It’s well worth it."
        ]
      },
      {
        "group": "Tugatish",
        "list": [
          "Hope that answers your questions!",
          "Write back soon and tell me your news.",
          "Take care,"
        ]
      }
    ],
    "vocab": [
      {
        "en": "to be worth it",
        "uz": "arziydi"
      },
      {
        "en": "to recommend",
        "uz": "tavsiya qilmoq"
      },
      {
        "en": "supportive",
        "uz": "qo‘llab-quvvatlovchi"
      },
      {
        "en": "challenging",
        "uz": "qiyin, lekin qiziq"
      },
      {
        "en": "to get on well with",
        "uz": "yaxshi chiqishmoq"
      },
      {
        "en": "intensive",
        "uz": "jadal"
      },
      {
        "en": "a friendly atmosphere",
        "uz": "iliq muhit"
      },
      {
        "en": "to make friends",
        "uz": "do‘st orttirmoq"
      }
    ],
    "sample": {
      "question": "Your friend has asked about your new English course. Reply to the email and give information about the course, teacher and classmates.",
      "answer": "Hi Madina,\n\nThanks for your email — it was lovely to hear from you! You asked me about my new English course, so let me tell you all about it.\n\nThe course is quite intensive: we have three lessons a week, and each one lasts two hours. We focus mainly on speaking and writing, which is exactly what I needed.\n\nAs for the teacher, she’s fantastic. She’s patient and supportive, and she always gives us useful feedback on our essays. My classmates are friendly too, and I get on really well with all of them.\n\nTo be honest, I’d definitely recommend joining. It’s a bit challenging, but my confidence has already improved a lot.\n\nWrite back soon and tell me your news!\n\nTake care,\nZiyoda"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Javob xatining boshlanishi:",
        "options": [
          "Thanks for your email — it was lovely to hear from you!",
          "I am writing to complain…",
          "Dear Sir or Madam,"
        ],
        "answer": 0,
        "explain": "Reply — avval xat uchun rahmat ayting."
      },
      {
        "type": "choice",
        "tag": "Linking",
        "q": "Yangi savolga o‘tish: “___ the teacher, she’s fantastic.”",
        "options": [
          "As for",
          "Although",
          "Because of"
        ],
        "answer": 0,
        "explain": "As for… — …ga kelsak."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "I get ___ well with my classmates.",
        "options": [
          "on",
          "in",
          "up"
        ],
        "answer": 0,
        "explain": "get on well with — yaxshi chiqishmoq."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "My confidence ___ a lot since September.",
        "options": [
          "improved",
          "has improved",
          "is improving"
        ],
        "answer": 1,
        "explain": "since — present perfect: has improved."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Tavsiya:",
        "options": [
          "I’d definitely recommend joining.",
          "I recommend you to joining.",
          "I’d recommend to join."
        ],
        "answer": 0,
        "explain": "recommend + -ing."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "The course is hard but interesting:",
        "options": [
          "challenging",
          "boring",
          "useless"
        ],
        "answer": 0,
        "explain": "challenging — qiyin, lekin qiziqarli."
      },
      {
        "type": "choice",
        "tag": "Register",
        "q": "Reply (do‘stga) qaysi uslubda?",
        "options": [
          "Norasmiy",
          "Rasmiy",
          "Akademik"
        ],
        "answer": 0,
        "explain": "Do‘stga javob — norasmiy; qisqartmalar mumkin."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "Sorry it’s taken me so long ___.",
        "options": [
          "to reply",
          "replying",
          "reply"
        ],
        "answer": 0,
        "explain": "It takes (me) time + to + fe’l."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "Your friend has asked about your new English course. Reply to the email.",
        "points": [
          "Describe the course.",
          "Give information about the teacher and classmates.",
          "Say whether you recommend joining it and why."
        ]
      },
      {
        "n": 2,
        "task": "A friend has asked you about your recent holiday. Write a reply.",
        "points": [
          "Say where you went and who you went with.",
          "Describe two things you did.",
          "Say what you enjoyed most."
        ]
      },
      {
        "n": 3,
        "task": "A classmate has asked for information about a school event. Write a reply.",
        "points": [
          "Give the date and location.",
          "Explain what activities will take place.",
          "Tell them what they need to bring or do."
        ]
      }
    ]
  },
  {
    "id": "arrangement",
    "no": 13,
    "title": "Arrangement letter / email",
    "purpose": "Uchrashuv, tadbir yoki rejani kelishish",
    "when": "Uchrashuv, trip, event, appointment yoki activity uchun vaqt, joy va rejalarni kelishishda.",
    "icon": "📅",
    "color": "#0CA30C",
    "tone": "informal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Hi Akmal, / Dear Mrs Karimova,"
      },
      {
        "label": "Purpose · 15–20 so‘z",
        "hint": "Nimani kelishmoqchisiz: I’m writing to sort out the plans for…"
      },
      {
        "label": "Time & place · 40–50 so‘z",
        "hint": "Kun, vaqt, joy + nega aynan shu variant qulay."
      },
      {
        "label": "Details · 30–40 so‘z",
        "hint": "Nima qilasiz, nima olib kelasiz, transport."
      },
      {
        "label": "Confirmation",
        "hint": "Does that work for you? Let me know by… + Speak soon,"
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I’m writing to sort out the details for…",
          "I thought it would be a good idea to plan…"
        ]
      },
      {
        "group": "Vaqt / joy taklifi",
        "list": [
          "How about meeting on… at…?",
          "Would Saturday morning suit you?",
          "Shall we meet at…? It’s easy to get to.",
          "If that doesn’t work for you, we could…"
        ]
      },
      {
        "group": "Tafsilot",
        "list": [
          "I’ll bring…, and you could bring…",
          "We could take the bus / share a taxi.",
          "That way, we’ll have enough time to…"
        ]
      },
      {
        "group": "Tasdiqlash",
        "list": [
          "Does that work for you?",
          "Let me know if that suits you.",
          "Could you confirm by Friday?",
          "Speak soon,"
        ]
      }
    ],
    "vocab": [
      {
        "en": "to arrange / to sort out",
        "uz": "kelishmoq / hal qilmoq"
      },
      {
        "en": "to suit",
        "uz": "to‘g‘ri kelmoq"
      },
      {
        "en": "to confirm",
        "uz": "tasdiqlamoq"
      },
      {
        "en": "to book in advance",
        "uz": "oldindan bron qilmoq"
      },
      {
        "en": "to split the cost",
        "uz": "xarajatni bo‘lishmoq"
      },
      {
        "en": "a meeting point",
        "uz": "uchrashuv joyi"
      },
      {
        "en": "to revise for",
        "uz": "…ga takrorlamoq (imtihonga)"
      },
      {
        "en": "flexible",
        "uz": "moslashuvchan"
      }
    ],
    "sample": {
      "question": "You and your friend are planning a study session. Write an email to arrange the meeting.",
      "answer": "Hi Akmal,\n\nI’m writing to sort out the details for our study session before the history exam next Monday.\n\nHow about meeting on Saturday at 10 a.m.? I’ve got football practice in the afternoon, so the morning would suit me best. We could study at the city library — it’s quiet, and it’s easy to get to by bus from your house. If that doesn’t work for you, we could meet at my place instead.\n\nI think we should focus on the two chapters we both find difficult. I’ll bring my notes and some practice questions, and you could bring the timeline you made in class. That way, we’ll be able to test each other properly.\n\nDoes that work for you? Let me know by Thursday.\n\nSpeak soon,\nBobur"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Vaqt taklif qilish:",
        "options": [
          "How about meeting on Saturday?",
          "How about to meet on Saturday?",
          "How about we meeting on Saturday?"
        ],
        "answer": 0,
        "explain": "How about + -ing."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Would Saturday morning ___ you?",
        "options": [
          "suit",
          "fit for",
          "match to"
        ],
        "answer": 0,
        "explain": "suit someone — kimgadir to‘g‘ri kelmoq."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Muqobil taklif:",
        "options": [
          "If that doesn’t work for you, we could…",
          "If that don’t work, we will…",
          "If not work, we could…"
        ],
        "answer": 0,
        "explain": "If that doesn’t work for you, we could… — muqobil variant."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I’ll bring my notes, and you ___ bring the timeline.",
        "options": [
          "could",
          "can to",
          "should to"
        ],
        "answer": 0,
        "explain": "could + fe’l — muloyim taklif."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "Let’s ___ the cost of the taxi.",
        "options": [
          "split",
          "cut",
          "break"
        ],
        "answer": 0,
        "explain": "split the cost — xarajatni bo‘lishmoq."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Tasdiqlashni so‘rash:",
        "options": [
          "Does that work for you?",
          "Is that working you?",
          "Do you work that?"
        ],
        "answer": 0,
        "explain": "Does that work for you? — senga to‘g‘ri keladimi?"
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "We should book the tickets ___ advance.",
        "options": [
          "in",
          "on",
          "at"
        ],
        "answer": 0,
        "explain": "in advance — oldindan."
      },
      {
        "type": "choice",
        "tag": "Linking",
        "q": "“I’ll bring the questions. ___, we’ll be able to test each other.”",
        "options": [
          "That way",
          "However",
          "Although"
        ],
        "answer": 0,
        "explain": "That way — natija/maqsad."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You and your friend are planning a study session. Write an email to arrange it.",
        "points": [
          "Suggest a day and time.",
          "Suggest a place.",
          "Explain what you will study together."
        ]
      },
      {
        "n": 2,
        "task": "You are organising a small group trip. Write an email to a friend to arrange the plans.",
        "points": [
          "Suggest the date and destination.",
          "Discuss transport.",
          "Ask your friend to confirm the plan."
        ]
      },
      {
        "n": 3,
        "task": "You need to arrange a meeting with a course teacher. Write an email.",
        "points": [
          "Suggest two possible times.",
          "Suggest where you can meet.",
          "Ask the teacher to confirm a convenient time."
        ]
      }
    ]
  },
  {
    "id": "feedback",
    "no": 14,
    "title": "Feedback letter / email",
    "purpose": "Xizmat, kurs yoki tadbir haqida fikr bildirish",
    "when": "Kurs, xizmat, event, hotel, restaurant, training yoki activity haqida fikr-mulohaza bildirganda. Feedback faqat shikoyat emas: yaxshi va yomon tomonlar hamda takliflar beriladi.",
    "icon": "⭐",
    "color": "#e0457b",
    "tone": "formal",
    "structure": [
      {
        "label": "Greeting",
        "hint": "Dear Sir or Madam, / Dear Course Coordinator,"
      },
      {
        "label": "Purpose · 15–20 so‘z",
        "hint": "Nima haqida fikr bildiryapsiz: I am writing to give you some feedback on…"
      },
      {
        "label": "Positive points · 35–45 so‘z",
        "hint": "2 ta yaxshi tomon — aniq misol bilan."
      },
      {
        "label": "Area for improvement · 25–35 so‘z",
        "hint": "1 ta kamchilik — muloyim, dalil bilan."
      },
      {
        "label": "Suggestion + closing · 20–30 so‘z",
        "hint": "Amaliy taklif + I hope you find my feedback useful."
      }
    ],
    "phrases": [
      {
        "group": "Boshlash",
        "list": [
          "I am writing to give you some feedback on…",
          "I recently attended… and would like to share my impressions."
        ]
      },
      {
        "group": "Ijobiy",
        "list": [
          "I was particularly impressed by…",
          "What I enjoyed most was…",
          "I found… extremely useful.",
          "… was well organised."
        ]
      },
      {
        "group": "Kamchilik (muloyim)",
        "list": [
          "However, there is one area that could be improved.",
          "The only drawback was that…",
          "It was a pity that…"
        ]
      },
      {
        "group": "Taklif / yakun",
        "list": [
          "It might be worth…-ing",
          "I would suggest…-ing",
          "I hope you find my feedback useful.",
          "Overall, I would highly recommend…"
        ]
      }
    ],
    "vocab": [
      {
        "en": "well organised",
        "uz": "yaxshi tashkil etilgan"
      },
      {
        "en": "informative",
        "uz": "foydali ma’lumotli"
      },
      {
        "en": "a drawback",
        "uz": "kamchilik"
      },
      {
        "en": "an area for improvement",
        "uz": "yaxshilash kerak bo‘lgan jihat"
      },
      {
        "en": "to exceed expectations",
        "uz": "kutganidan ham yaxshi bo‘lmoq"
      },
      {
        "en": "value for money",
        "uz": "narxiga arziydigan"
      },
      {
        "en": "to highly recommend",
        "uz": "qattiq tavsiya qilmoq"
      },
      {
        "en": "hands-on",
        "uz": "amaliy"
      }
    ],
    "sample": {
      "question": "You recently attended an English course. Write an email giving feedback about it.",
      "answer": "Dear Sir or Madam,\n\nI am writing to give you some feedback on the intensive English course I attended at your centre last month.\n\nOverall, the course exceeded my expectations. I was particularly impressed by the teacher, who explained grammar clearly and always made lessons interactive. I also found the weekly speaking clubs extremely useful, as they helped me become much more confident.\n\nHowever, there is one area that could be improved. The groups were rather large, with almost twenty students, so we did not always have enough time to practise speaking individually.\n\nIt might be worth limiting groups to twelve people or adding short one-to-one sessions. I am sure this would make the course even more effective.\n\nI hope you find my feedback useful.\n\nYours faithfully,\nLaylo Nazarova"
    },
    "practice": [
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Feedback xatining boshlanishi:",
        "options": [
          "I am writing to give you some feedback on…",
          "I am writing to complain about…",
          "Hi guys!"
        ],
        "answer": 0,
        "explain": "Feedback — I am writing to give you some feedback on…"
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Ijobiy fikr:",
        "options": [
          "I was particularly impressed by…",
          "I was impressing by…",
          "I was impressed of…"
        ],
        "answer": 0,
        "explain": "be impressed by — taassurot qoldirmoq."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "The course ___ my expectations — it was even better than I thought.",
        "options": [
          "exceeded",
          "expected",
          "excited"
        ],
        "answer": 0,
        "explain": "exceed expectations — kutganidan yaxshi bo‘lmoq."
      },
      {
        "type": "choice",
        "tag": "Phrase",
        "q": "Kamchilikni muloyim aytish:",
        "options": [
          "However, there is one area that could be improved.",
          "The course was terrible.",
          "Everything was bad."
        ],
        "answer": 0,
        "explain": "Feedback — muloyim va konstruktiv."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "It might be worth ___ groups to twelve people.",
        "options": [
          "limit",
          "limiting",
          "to limit"
        ],
        "answer": 1,
        "explain": "worth + -ing."
      },
      {
        "type": "choice",
        "tag": "Vocabulary",
        "q": "The only ___ was that the groups were too large.",
        "options": [
          "drawback",
          "drawing",
          "backdraw"
        ],
        "answer": 0,
        "explain": "drawback — kamchilik."
      },
      {
        "type": "choice",
        "tag": "Difference",
        "q": "Feedback va Complaint farqi:",
        "options": [
          "Feedback — yaxshi + yomon + taklif",
          "Feedback — faqat shikoyat",
          "Ikkalasi bir xil"
        ],
        "answer": 0,
        "explain": "Complaint — asosan muammo; Feedback — muvozanatli fikr."
      },
      {
        "type": "choice",
        "tag": "Grammar",
        "q": "I would suggest ___ short one-to-one sessions.",
        "options": [
          "add",
          "adding",
          "to add"
        ],
        "answer": 1,
        "explain": "suggest + -ing."
      }
    ],
    "cards": [
      {
        "n": 1,
        "task": "You recently attended an English course. Write an email giving feedback.",
        "points": [
          "Mention two positive aspects.",
          "Explain one thing that could be improved.",
          "Give a practical suggestion."
        ]
      },
      {
        "n": 2,
        "task": "You attended a local event and the organisers asked for feedback. Write an email.",
        "points": [
          "Say what you enjoyed.",
          "Mention one problem or weakness.",
          "Suggest how the event could be improved."
        ]
      },
      {
        "n": 3,
        "task": "You recently used a hotel or restaurant and were asked to give feedback. Write an email.",
        "points": [
          "Describe what you liked.",
          "Describe one area for improvement.",
          "Give a suggestion for future customers or staff."
        ]
      }
    ]
  }
];

/** Eng muhim farqlar (o'xshash turlar). */
export const DIFFERENCES: { a: string; b: string; text: string }[] = [
  { a: "Request", b: "Enquiry", text: "Request — biror narsa qilishni so‘raysiz: “Could you please send me the application form?” Enquiry — ma’lumot so‘raysiz: “Could you please tell me when the course starts?”" },
  { a: "Complaint", b: "Feedback", text: "Complaint — asosiy maqsad muammodan shikoyat qilish. Feedback — umumiy fikr + yaxshi/yomon tomonlar + taklif." },
  { a: "Formal", b: "Semi-formal", text: "Formal: Dear Sir/Madam → I am writing to... → Yours faithfully. Semi-formal: Dear Mr Brown → I hope you are well. → Kind regards." },
  { a: "Application", b: "Request", text: "Application: “I am writing to apply for...” — o‘zingizni nomzod sifatida ko‘rsatasiz. Request: “I am writing to request...” — biror narsa so‘raysiz." },
];

/** Universal xat formulasi. */
export const FORMULA: { label: string; text: string }[] = [
  { label: "Greeting", text: "Dear Sir/Madam / Dear Mr Smith / Dear Ali" },
  { label: "Purpose", text: "I am writing to..." },
  { label: "Details", text: "Firstly,... / In addition,... / Furthermore,..." },
  { label: "Action / Request / Suggestion", text: "I would appreciate it if... / I suggest that... / Could you please...?" },
  { label: "Closing", text: "I look forward to hearing from you. / Kind regards / Yours faithfully / Best wishes" },
];

/** Topshirishdan oldingi tezkor tekshiruv ro'yxati. */
export const CHECKLIST = [
  "Savolning barcha pointslariga javob berdimmi?",
  "Writing turi va tone (formal / semi-formal / informal) to‘g‘rimi?",
  "To‘g‘ri greeting ishlatdimmi?",
  "Introductionda writing purpose aniqmi?",
  "Har bir bullet point uchun yetarli detail berdimmi?",
  "Bog‘lovchi so‘zlardan foydalandimmi? (Firstly, However, In addition...)",
  "Closing writing turiga mosmi?",
  "Grammar, spelling va punctuationni tekshirdimmi?",
  `Word limitga rioya qildimmi? (${WORDS.min}–${WORDS.max} so‘z)`,
];

export const ALL_CARD_IDS = WRITING_TYPES.flatMap((t) => t.cards.map((c) => `${t.id}-${c.n}`));

export function findCard(cardId: string): { type: WritingType; card: CueCard } | null {
  const m = /^(.+)-([123])$/.exec(cardId);
  if (!m) return null;
  const type = WRITING_TYPES.find((t) => t.id === m[1]);
  const card = type?.cards.find((c) => c.n === Number(m[2]));
  return type && card ? { type, card } : null;
}

export const countWords = (text: string) => (text.trim().match(/[A-Za-z0-9'’-]+/g) ?? []).length;

/** Writing bo'limi faqat shu kursda. */
export const WRITING_COURSE = "Pre-Intermediate";
