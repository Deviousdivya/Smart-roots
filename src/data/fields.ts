export const FIELD_IDS = ["tech", "eng", "sci", "health", "biz", "creative", "edu", "law", "trades", "agri"] as const;
export type FieldId = (typeof FIELD_IDS)[number];
export type Tone = "sky" | "mint" | "lilac" | "sun" | "clay" | "pink";

export interface FieldInfo {
  id: FieldId;
  name: string;
  tagline: string;
  tone: Tone;
  about: string;
  /** Streams that lead here most directly, with a note about other routes. */
  streams: string;
  subjects: string[];
  startNow: string[];
  afterSchool: string[];
  exams: string[];
  examples: string[];
  adjacent: FieldId[];
}

/**
 * Pathway notes for Indian students. Courses and entrance exams change, so the app always tells students to confirm on the
 * official website before they decide. Everything here is general guidance, not a promise of admission or a job.
 */
export const FIELDS: Record<FieldId, FieldInfo> = {
  tech: {
    id: "tech",
    name: "Technology & Data",
    tagline: "Build software, work with data and shape how technology is used.",
    tone: "sky",
    about:
      "People in this field design software and apps, make sense of data, build AI systems, keep systems secure and create digital products. It rewards logical thinking, patience with problems and a habit of learning new tools.",
    streams: "Science with Maths (PCM) is the most direct route. Commerce and Humanities students can still get in through BCA, B.Sc Computer Science or data courses, and by learning to code on their own.",
    subjects: ["Maths", "Computer Science or Informatics Practices", "Physics"],
    startNow: [
      "Learn Python or JavaScript with a free course and build one small project a month.",
      "Practise logic puzzles and coding problems for 20 minutes a few times a week.",
      "Try a beginner data project: pick a topic you like and chart some real numbers.",
    ],
    afterSchool: ["B.Tech or B.E. in Computer Science, IT, AI or Data Science", "BCA, then MCA", "B.Sc in Computer Science, Data Science or Statistics"],
    exams: ["JEE Main (NITs, IIITs and many colleges)", "State engineering entrance tests", "BITSAT, VITEEE and other private-university exams", "CUET-UG for central universities"],
    examples: ["Software developer", "Data scientist or analyst", "AI / machine-learning engineer", "Cybersecurity analyst", "Cloud engineer", "Game developer"],
    adjacent: ["eng", "sci"],
  },
  eng: {
    id: "eng",
    name: "Engineering & Architecture",
    tagline: "Design and build the machines, structures and systems the world runs on.",
    tone: "clay",
    about:
      "Engineers and architects turn science and maths into bridges, buildings, vehicles, power systems and devices. It rewards curiosity about how things work, drawing and design thinking, and persistence in solving practical problems.",
    streams: "Science with Maths (PCM). For architecture, Maths and drawing skill matter most.",
    subjects: ["Maths", "Physics", "Chemistry", "Engineering Graphics if offered"],
    startNow: [
      "Take things apart (safely), or build with an Arduino or a robotics kit.",
      "Practise sketching objects in 3D, and try a free CAD tool.",
      "Work on Physics numericals until the ideas feel natural, not memorised.",
    ],
    afterSchool: ["B.Tech or B.E. in Mechanical, Civil, Electrical, Electronics, Chemical or Aerospace", "B.Arch for architecture", "Integrated and dual-degree programmes"],
    exams: ["JEE Main and JEE Advanced (NITs, IITs)", "State engineering entrance tests", "NATA or JEE Main Paper 2 for architecture", "BITSAT and other private-university exams"],
    examples: ["Mechanical engineer", "Civil engineer", "Electrical or electronics engineer", "Aerospace engineer", "Architect", "Robotics engineer"],
    adjacent: ["tech", "trades"],
  },
  sci: {
    id: "sci",
    name: "Science & Research",
    tagline: "Ask big questions about nature and matter, then find the answers.",
    tone: "lilac",
    about:
      "Researchers study physics, chemistry, biology, mathematics and the environment to discover how the world works. It rewards deep curiosity, careful experiments and comfort with long projects where answers take time.",
    streams: "Science with Maths (PCM) or Biology (PCB), depending on the branch you love.",
    subjects: ["Physics", "Chemistry", "Biology or Maths", "English for reading and writing papers"],
    startNow: [
      "Join a science or maths olympiad, or a school science club.",
      "Read popular-science books and follow one open question in a field you love.",
      "Design a small experiment at home and write down what you find.",
    ],
    afterSchool: ["B.Sc or B.S. in Physics, Chemistry, Biology, Maths or Environmental Science", "Integrated M.Sc and BS-MS programmes", "Then M.Sc and a PhD for a research career"],
    exams: ["IISER Aptitude Test (IAT)", "NEST for NISER and CEBS", "CUET-UG for central universities", "JEE for some physical-science programmes"],
    examples: ["Research scientist", "Physicist or chemist", "Biologist", "Statistician", "Environmental scientist", "Lecturer or professor"],
    adjacent: ["health", "tech", "agri"],
  },
  health: {
    id: "health",
    name: "Healthcare & Medicine",
    tagline: "Heal, care for and protect people's health.",
    tone: "mint",
    about:
      "Doctors, nurses, therapists and pharmacists keep people well. It rewards care for others, steadiness under pressure, strong Biology and a willingness to study for a long time.",
    streams: "Science with Biology (PCB). Several health careers beyond medicine also welcome PCM students with Biology.",
    subjects: ["Biology", "Chemistry", "Physics"],
    startNow: [
      "Learn first aid and volunteer at a health camp or with a community health group.",
      "Build deep Biology understanding, including NCERT diagrams and processes.",
      "Practise staying calm and kind in stressful situations: debate, sport and helping at home all count.",
    ],
    afterSchool: ["MBBS, BDS, BAMS, BHMS, BUMS and other medical degrees", "B.Sc Nursing", "B.Pharm and Pharm.D", "BPT (physiotherapy) and allied health sciences"],
    exams: ["NEET-UG for MBBS, BDS and most AYUSH courses", "State and university exams for nursing, pharmacy and allied health"],
    examples: ["Doctor", "Dentist", "Nurse", "Pharmacist", "Physiotherapist", "Medical lab technologist"],
    adjacent: ["sci", "edu", "agri"],
  },
  biz: {
    id: "biz",
    name: "Business, Finance & Management",
    tagline: "Run organisations, manage money and turn ideas into ventures.",
    tone: "sun",
    about:
      "People here manage companies, money, marketing and people, or start ventures of their own. It rewards communication, numbers sense, leadership and a feel for what customers want.",
    streams: "Commerce is the direct route, but any stream can lead here, including Science students who later study management.",
    subjects: ["Accountancy", "Business Studies", "Economics", "Maths if you can"],
    startNow: [
      "Run a tiny real project: a small sale, a school event budget or a class fund.",
      "Learn spreadsheets and read one beginner book on personal finance.",
      "Practise speaking in front of a group, in debates, MUN or presentations.",
    ],
    afterSchool: ["B.Com, BBA or BMS", "B.A. or B.Sc in Economics", "CA, CMA or CS professional courses", "Integrated management programmes"],
    exams: ["CA Foundation (ICAI)", "CUET-UG for central universities", "IPMAT for integrated management programmes at some IIMs", "University and private-college entrance tests"],
    examples: ["Chartered accountant", "Financial analyst", "Marketing manager", "Entrepreneur", "HR manager", "Operations or product manager"],
    adjacent: ["tech", "law", "edu"],
  },
  creative: {
    id: "creative",
    name: "Creative, Media & Design",
    tagline: "Make things people see, hear, read and feel.",
    tone: "pink",
    about:
      "Designers, writers, filmmakers, animators, journalists and performers shape how stories and products look and feel. It rewards imagination, taste, practice and the courage to share unfinished work.",
    streams: "Any stream works. A portfolio matters more than marks for many creative courses.",
    subjects: ["English", "Art or Design where offered", "Computer Applications"],
    startNow: [
      "Start a portfolio: keep every drawing, design, video, poem or photo you are proud of.",
      "Learn one tool well, such as Figma, Canva, a video editor or a drawing app.",
      "Show your work to people and ask what they feel; then make the next one better.",
    ],
    afterSchool: ["B.Des or B.F.A.", "Fashion, product, animation or communication design", "Mass communication, journalism and film programmes", "B.A. in English or Media Studies"],
    exams: ["UCEED (IIT design programmes)", "NID DAT and NIFT entrance exams", "Film and media institute entrance tests", "CUET-UG for central universities"],
    examples: ["UX / UI designer", "Graphic designer", "Animator or game artist", "Filmmaker or editor", "Journalist or writer", "Fashion or product designer"],
    adjacent: ["tech", "edu", "biz"],
  },
  edu: {
    id: "edu",
    name: "Education, Psychology & Social Impact",
    tagline: "Help people learn, grow and live better lives.",
    tone: "mint",
    about:
      "Teachers, counsellors, psychologists and social workers change lives one person or community at a time. It rewards patience, listening, empathy and the ability to explain ideas clearly.",
    streams: "Any stream. Humanities is common, and many roles also welcome Science and Commerce graduates.",
    subjects: ["Psychology or Sociology if offered", "English", "A subject you love to teach"],
    startNow: [
      "Tutor a younger student or run a small study group.",
      "Volunteer with an NGO or a community project near you.",
      "Practise really listening: ask a friend how they are, and remember the answer.",
    ],
    afterSchool: ["B.A. in Psychology, Sociology or Education", "B.Ed after a degree, or an integrated teacher-education programme", "BSW then MSW for social work", "M.A. in Psychology for counselling"],
    exams: ["CUET-UG for central universities", "CTET and state TET for school teaching", "University entrance tests for social work and psychology"],
    examples: ["Teacher or professor", "Counsellor or psychologist", "Social worker", "NGO programme manager", "School administrator", "Education researcher"],
    adjacent: ["health", "law", "creative"],
  },
  law: {
    id: "law",
    name: "Law, Policy & Public Service",
    tagline: "Protect rights, shape policy and serve the country.",
    tone: "lilac",
    about:
      "Lawyers, civil servants, police and defence officers uphold rules, shape policy and keep communities safe. It rewards clear thinking, strong reading and speaking, fairness and a sense of duty.",
    streams: "Any stream. Humanities students often find the reading load familiar.",
    subjects: ["English", "Political Science or History if offered", "Economics"],
    startNow: [
      "Read a newspaper daily and form your own view on one issue each week.",
      "Take part in debate, Model UN or moot-court style activities.",
      "Practise writing clear, short arguments with evidence.",
    ],
    afterSchool: ["Integrated B.A. LL.B. or B.B.A. LL.B.", "Any degree, then UPSC civil services", "NDA after Class 12 for the armed forces", "Police and state public-service exams after graduation"],
    exams: ["CLAT and AILET for law schools", "UPSC Civil Services (after graduation)", "NDA / CDS for defence", "State public-service commission exams"],
    examples: ["Lawyer or judge", "IAS / IPS / IFS officer", "Police officer", "Defence officer", "Policy analyst", "Diplomat"],
    adjacent: ["biz", "edu"],
  },
  trades: {
    id: "trades",
    name: "Skilled Trades & Applied Technology",
    tagline: "Install, repair and operate the equipment that keeps the world moving.",
    tone: "sun",
    about:
      "Technicians, electricians, mechanics, machinists and operators keep power, vehicles, factories and networks working. It rewards practical skill, careful work and a love of getting your hands on real equipment. Skilled trades are well-paid, in demand and a proud career.",
    streams: "Any stream works, or you can start right after Class 10 with an ITI or polytechnic diploma.",
    subjects: ["Maths", "Physics", "Technical or vocational subjects where offered"],
    startNow: [
      "Learn basic electrical, electronics or mechanical repair at home, with a trusted adult.",
      "Look at local ITI and polytechnic options and visit one workshop.",
      "Build something that actually works: a circuit, a model, a repair.",
    ],
    afterSchool: ["ITI trades after Class 10 or 12", "Polytechnic diploma, with a route into B.Tech through lateral entry", "Apprenticeships and skill-development programmes", "Commercial pilot training (needs Physics and Maths in Class 12)"],
    exams: ["ITI and polytechnic admission tests (state-wise)", "Apprenticeship and skill-programme selection", "DGCA requirements for pilot training"],
    examples: ["Electrician or electronics technician", "Automobile or aircraft maintenance technician", "CNC / machine operator", "Solar or renewable-energy technician", "Drone operator", "Pilot"],
    adjacent: ["eng", "tech"],
  },
  agri: {
    id: "agri",
    name: "Agriculture & Environment",
    tagline: "Feed people, protect nature and make farming smarter.",
    tone: "mint",
    about:
      "Agricultural scientists, foresters, environmental experts and farm entrepreneurs grow food sustainably and protect the planet. It rewards love of nature, practical science and care for the long term.",
    streams: "Science (PCB or PCM), and Agriculture where offered.",
    subjects: ["Biology", "Chemistry", "Geography", "Maths"],
    startNow: [
      "Grow something: a balcony garden, a compost bin or a school plot.",
      "Learn how local farms and water sources work, and talk to a farmer.",
      "Track a local environment question with real observations: air, water, plants or birds.",
    ],
    afterSchool: ["B.Sc in Agriculture, Horticulture, Forestry, Food Technology or Environmental Science", "Dairy, fisheries and veterinary science programmes", "Agri-business and rural-management courses"],
    exams: ["National and state entrance exams for agricultural universities, including the ICAR route (check the current process)", "CUET-UG for central universities", "NEET-UG for veterinary programmes"],
    examples: ["Agronomist or soil scientist", "Food technologist", "Forest or wildlife officer", "Environmental scientist", "Veterinarian", "Agri-entrepreneur"],
    adjacent: ["sci", "health", "biz"],
  },
};

export const fieldName = (id: string): string => FIELDS[id as FieldId]?.name ?? id;

/** Plain-language level of education for an O*NET "job zone" (1 to 5). */
export const JOB_ZONE_LEVEL: Record<number, string> = {
  3: "Vocational training or a diploma",
  4: "A bachelor's degree",
  5: "A master's degree or higher",
};
