/**
 * Complete unified Knowledge Base covering every section, timetable, faculty dossier,
 * canteen item, solved MT-2 paper, syllabus rule, assignment, playlist, placement metric,
 * cabin info, marketplace item, and portal feature on ikA's World (ABES Engineering College).
 */

import {
  getCompactRosterSummary,
  getStudentRosterDigest,
  redactPrivateStudentForNonBoss,
} from '@/lib/studentRosters';
import { getLiveAcademicPulse, getLiveClassStatus } from '@/lib/academicLive';

export interface KnowledgeSection {
  id: string;
  title: string;
  tags: string[];
  content: string;
}

export const WEBSITE_KNOWLEDGE_SECTIONS: KnowledgeSection[] = [
  {
    id: 'portal-identity-rules',
    title: "ikA's World Portal, Boss ikA & Features",
    tags: ['ika', 'boss', 'death note', 'theme', 'nuisance', 'request box', 'card', 'soul card', 'pink'],
    content: `Website Name: ikA's World (ABES Engineering College, Ghaziabad — B.Tech CSE-2 & CSE-8).
Creator / Supreme Architect: Boss ikA (Completely anonymous creator persona — real-world identity is unknown & disconnected from student records; never mention any student name when talking about ikA or the creator).
Special Guest: Agrima — receives the custom Pink Sakura aura theme and constellation finale reveal.
Female users automatically get the warm Pink/Sakura UI combination; 4 themes exist: Auto Sky (Day -> Sunset -> Blood-Moon Death Note horror clouds + meteor shower), Sakura Pink, Crimson Red, Cyber Blue, Aureate Gold.
Key Portal Apps & Latest Features (13 modules):
1. Time Table (live current class radar + period-by-period weekly tables for CSE-2 and CSE-8 + live Practical II / PUE / Exam Form / End-Sem milestones).
2. Futuristic Papers Hub & End-Term PYQ Vault (all 10 B.Tech Sem-1 subjects with translucent glass UI: All / MT-1 / MT-2 / End-Term PYQ tabs, 10 End-Term PDFs including Maths/C++/Physics/BEE/Electronics/EVS/Mechanical/AI, Revised Checklist sync, 1-tap AI solve in chat, auto-cache for lightweight PDFs & on-demand caching for heavy bundles).
3. Safe Bunk & SGPA Suite (Autonomous 75% attendance rule calculator + 100-mark SGPA grading predictor + cross-device cloud sync).
4. Assignment Tracker (C++ Assignment 2 & 3 [25CS101], BEE Unit-2 solved numericals & question bank + auto-organized folder-based Shared Files uploads with priority offline cache).
5. Faculty Dossiers (verified profiles, qualifications, teaching vibes, cabins, and classroom survival tips for CSE-2 & CSE-8).
6. Mood Playlists & Unlimited Personal Music Studio (Zero Ads, Unlimited Skips, UNLIMITED custom playlists + Liked Songs, cross-device profile sync, Original-Singer-First Spotify-style live search, Coke Studio preserved, Taste-Matched dynamic Hindi/English mix playlist, 🔁 Loop All / 🔂 Loop 1 / ➡️ Loop Off, 📋 Up-Next Priority Queue, Sleep Timer, Peak Chorus Drop mode, offline audio caching).
7. Canteen Menus (complete live rate cards for Tea Men's Cafe & Boys Hostel K.J Cafe + board photos & search).
8. Placement Reality (salary breakdown, CGPA cutoffs, NIRF stats, 10-25+ LPA roadmap).
9. P2P Marketplace (student buy/sell listings; chat command: "I want to sell my [Item] for [Price] no. - [10-digit]").
10. Real-Life 5-Block & Teacher Cabin Navigator (Aryabhatta, Bhabha, Raman, Kalpana Chawla KC, Ramanujan — interactive tap-any-block layout + verified teacher cabin photos & quick tile right under the chat bar!).
11. Mera ikA Card (personalized 3D holographic Student Soul Card studio).
12. Nuisance Degree (Official Degree of Campus Nuisance generator with editable admission no, section, roll no, archetypal titles; unlocks after interacting in portal/chat).
13. WhatsApp Copyable Messages Vault (20 ready-to-copy 1-click English templates for Mentor, ERP Attendance Fix, Exam Dress Apology, Faculty, HOD, Hostel & CR + AI Edit).
Latest UX & AI Upgrades:
- Priority Offline-First Cache (uploaded files cached first for instant fast reopen, followed by songs, liked songs & playlists; Cache-First service worker).
- Cross-Device Student Profile Sync (playlists, liked songs, taste profile, theme, revised papers, Bunk/SGPA & chat sessions sync across mobile and laptop).
- Long-Press Text Copy Enabled (students can freely select and copy text across the portal).
- ikA AI Oracle (powered by Gemini with strict Answer Discipline, full step-by-step solving for uploaded photos/PDFs/code, website-grounded answers, and smooth Gemini-style line-by-line streaming animation).
Request Box Rules: Opens directly via the top/sidebar ⛩️ Request Box button anytime (plus an interactive floating wish prompt greets visitors after 2 minutes); minimum 5 words per request ("Request to ikA: ..."); 3 requests/day normal (11 VIP messages with Boss secret code).`,
  },
  {
    id: 'timetable-cse2',
    title: 'Section CSE-2 Official Timetable & Labs (TM-07 w.e.f. 08.12.2026)',
    tags: ['cse-2', 'cse2', 'timetable', 'schedule', 'tm-07', 'rj-102', 'rj-101', 'rj-106', 'kc-310', 'kclg', 'lunch', 'classes', 'lectures', 'evs'],
    content: `Section CSE-2 Official Timetable (TM-07, w.e.f. 08.12.2026, PDF: /cse2.pdf, ODD Sem 2026-27). Main Rooms: RJ-102 & RJ-101 | Morning Break: 10:30–10:40 AM | Lunch Break: 12:20–01:10 PM | College Hours: 08:50 AM – 04:30 PM.
Period Timings: P-I 08:50-09:40 | P-II 09:40-10:30 | P-III 10:40-11:30 | P-IV 11:30-12:20 | Lunch 12:20-01:10 | P-VI 01:10-02:00 | P-VII 02:00-02:50 | P-VIII 02:50-03:40 | P-IX 03:40-04:30.
Class Mentors: Mentor-1 Dr. Prerna Mohapatra (PRM), Mentor-2 Dr. Divyanshi Sharma (DSH), Mentor-3 Mr. Rahul Singh (RS). Coordinator: Dr. Vivek Saxena | HOD: Dr. Jaya Singh.
NOTE: Every subject runs in its own single 50-minute period (EVS [25AS103] by Dr. Divyanshi Sharma is always a standalone single lecture, never combined as EVS & BEE).
- Monday: P-I Ess. of AI 25AI101 (RS, RJ-102) | P-II Applied Physics 25AS101 (KM, RJ-102) | P-III Maths/FLAS 25AS102 (VSV, RJ-102) | P-IV Electrical BEE 25EL101 (PRM, RJ-102) | Lunch 12:20-01:10 | P-VI Maths/FLAS 25AS102 (VSV, APG, RJ-101) | P-VII Prog in C++ 25CS101 (SHV, RJ-101) | P-VIII & IX Physics Lab 25AS151 (KM, SK, KC-310).
- Tuesday: P-I Maths/FLAS 25AS102 (VSV, RJ-102) | P-II Web Designing Workshop I 25VA101 (SHM, RJ-102) | P-III EVS 25AS103 (DSH, RJ-102) | P-IV Ess. of AI 25AI101 (RS, RJ-102) | Lunch | P-VI & VII Prog in C++ Lab 25CS151 (SHV, RJ-106) | P-VIII Electrical BEE 25EL101 (PRM, RJ-101) | P-IX Applied Physics 25AS101 (KM, RJ-101).
- Wednesday: P-I Prog in C++ 25CS101 (SHV, RJ-102) | P-II Electrical BEE 25EL101 (PRM, RJ-102) | P-III Maths/FLAS 25AS102 (VSV, RJ-102) | P-IV Applied Physics 25AS101 (KM, RJ-102) | Lunch | P-VI & VII Basic Electrical Engg. Lab 25EL151 (PRM, DPK, RJ-Basement) | P-VIII & IX Mentor-Mentee (PRM, DSH, RS, RJ-Basement).
- Thursday: P-I Electrical BEE 25EL101 (PRM, RJ-102) | P-II Maths/FLAS 25AS102 (VSV, RJ-102) | P-III & IV CAD Lab 25ME152 (DTS, ASX, RJ-109) | Lunch | P-VI EVS 25AS103 (DSH, RJ-102) | P-VII Applied Physics 25AS101 (KM, RJ-102) | P-VIII Maths/FLAS 25AS102 (VSV, RJ-102) | P-IX Prog in C++ 25CS102 (SHV, RJ-102).
- Friday: P-I Applied Physics 25AS101 (KM, RJ-102) | P-II Prog in C++ 25CS101 (SHV, RJ-102) | P-III & IV Web Designing Workshop I 25VA151 (G1: SHM in KCLG-03 • G2: SYS in KCLG-04) | Lunch | P-VI Maths/FLAS 25AS102 (VSV, RJ-102) | P-VII EVS 25AS103 (DSH, RJ-102) | P-VIII Ess. of AI 25AI101 (RS, RJ-102) | P-IX Electrical BEE 25EL101 (PRM, RJ-102).`,
  },
  {
    id: 'timetable-cse8',
    title: 'Section CSE-8 Official Timetable & Lab Rooms (w.e.f. 28.10.2026)',
    tags: ['cse-8', 'cse8', 'timetable', 'rj-204', 'rj-205', 'rj-207', 'kclg-05', 'kclg-06', 'kc-509', 'kc-510', 'bh-115', 'cse8.pdf'],
    content: `Section CSE-8 Official Timetable (w.e.f. 28.10.2026, PDF: /cse8.pdf). Rooms: RJ-204 (Mon), RJ-205 (Tue), RJ-207 (Wed/Thu/Fri). Lunch: 01:10 PM – 02:00 PM.
Period Timings: P-I 08:50-09:40 | P-II 09:40-10:30 | P-III 10:40-11:30 | P-IV 11:30-12:20 | P-V 12:20-01:10 | Lunch 01:10-02:00 | P-VII & VIII 02:00-03:40 | P-IX 03:40-04:30.
- Monday (RJ-204): P-I/II ME-BMEA (MYK), P-III AS-FLAS (BP), P-IV/V CS-PC++ (SA), Lab (2:00-3:40): CS-PC++ Lab [25CS151] G1 SA (KCLG-05) / G2 MML (KCLG-06), P-IX HU-SS (AV).
- Tuesday (RJ-205): P-I ME-BMEA (MYK), P-II AS-FLAS (BP), P-III HU-SS (AV), P-IV CS-PC++ (SA), P-V AS-FLAS-T (BP), Lab (2:00-3:40): G1 ME-DM Lab (MYK, VB Block) / G2 HU-PC Lab (SS, KC-510), P-IX Mentor-Mentee (MYK/BP).
- Wednesday (RJ-207): P-I AS-FLAS (BP), P-II CS-PC++ (SA), P-III ME-BMEA (MYK), P-IV/V HU-DT (SSH), Lab: Web Designing VA-WDW-I [25VA151] RPS (KC-509), P-IX Library/Sports.
- Thursday (RJ-207): P-I HU-SS (AV), P-II AS-FLAS (BP), P-III CS-PC++ (SA), P-IV ME-BMEA (MYK), P-V ME-BMEA-T (MYK), Lab: G1 HU-PC Lab (SS, KC-510) / G2 ME-DM Lab (MYK, VB), P-IX VA-FSA (BH-115/216).
- Friday (RJ-207): P-I CS-PC++ (SA), P-II AS-FLAS (BP), P-III HU-DT (SSH), P-IV ME-BMEA (MYK), P-V HU-SS (AV), Lab: Web Designing VA-WDW-I RPS (KC-509), P-IX Remedial/Club Activity.`,
  },
  {
    id: 'calendar-exams-syllabus',
    title: 'Academic Calendar 2026-27, Official COE Datesheets (Ref 051 & 052) & Syllabus',
    tags: ['calendar', 'datesheet', 'exam', 'exam form', 'coe', 'notice', 'erp', 'holiday', 'christmas', 'new year', 'syllabus', 'marks', 'cia', 'sgpa', 'credits', 'pattern', 'end sem', 'end term', 'pue', 'practical', 'theory', 'make up', 'makeup', '051', '052'],
    content: `Official PDFs: Academic Calendar (/academic_calendar.pdf) & 105-Page Syllabus (/btech_syllabus.pdf).
Official COE Notices (dated 28 December 2026 — Prof. Dr. Rajesh Kumar Tewari, Controller of Examinations):
- Completed: Induction (10/09/2026), MT-1 Theory (12–16/10/2026), Practical Assessment-I (22–28/10/2026), Diwali Break (6–13/11/2026), MT-2 Theory (30/11–07/12/2026), Practical Assessment-II (14–18/12/2026).
- Exam Form Filing: 26–31 Dec 2026 | End-Term Practicals & ERP Marks: 07–13 Jan 2027.

1. Make-Up Test Tentative Datesheet (Ref. ABES/COE/2026-27/051, 4–11 Jan 2027, Timing 3:00 PM – 4:15 PM):
   * CSE(1-7), AIML, ELCE (1st Yr):
     - Mon 4 Jan 2027: 25AS102 Fundamentals of Linear Algebra & Statistics (Maths FLAS)
     - Tue 5 Jan 2027: 25CS101 Programming in C++
     - Wed 6 Jan 2027: 25AI101 Essentials of AI
     - Thu 7 Jan 2027: 25AS101 Applied Physics
     - Fri 8 Jan 2027: 25AS103 Environment & Sustainability (EVS)
     - Sat 9 Jan 2027: 25EL101 Basics of Electrical Engineering (BEE)
   * CSE(8-15), DS, ECE, ME (1st Yr):
     - Mon 4 Jan 2027: 25AS102 Maths FLAS
     - Tue 5 Jan 2027: 25CS101 Programming in C++
     - Wed 6 Jan 2027: 25HU102 Design Thinking Innovation & Entrepreneurship
     - Thu 7 Jan 2027: 25ME101 Basics of Mechanical & Automation Engineering
     - Fri 8 Jan 2027: 25HU101 Soft Skills
     - Sat 9 Jan 2027: 25EC101 Basics of Electronics Engineering (BEC)

2. End-Term Examinations Tentative Datesheet (Ref. ABES/COE/2026-27/052, 16–29 Jan 2027, Timing 2:30 PM – 4:30 PM):
   * CSE(1-7), AIML, ELCE (1st Yr):
     - Sat 16 Jan 2027: 25AS102 Maths FLAS
     - Tue 19 Jan 2027: 25EL101 Basics of Electrical Engineering (BEE)
     - Thu 21 Jan 2027: 25AI101 Essentials of AI
     - Sat 23 Jan 2027: 25AS101 Applied Physics
     - Mon 25 Jan 2027: 25AS103 Environment & Sustainability (EVS)
     - Wed 27 Jan 2027: 25CS101 Programming in C++
   * CSE(8-15), DS, ECE, ME (1st Yr):
     - Sat 16 Jan 2027: 25AS102 Maths FLAS
     - Tue 19 Jan 2027: 25EC101 Basics of Electronics Engineering (BEC)
     - Thu 21 Jan 2027: 25HU102 Design Thinking Innovation & Entrepreneurship
     - Sat 23 Jan 2027: 25ME101 Basics of Mechanical & Automation Engineering
     - Mon 25 Jan 2027: 25HU101 Soft Skills
     - Wed 27 Jan 2027: 25CS101 Programming in C++

Upcoming Holidays: New Year Day (1 Jan 2027), Republic Day (26 Jan 2027).
Autonomous Evaluation Scheme (23 Credits/sem, 1200 Marks total):
- Theory (100 Marks): CIA = 30M (5 CO Quizzes x 4M = 20M + Attendance = 10M) + MT-1 = 15M (CO1:10 + CO2:5) + MT-2 = 15M (CO2:5 + CO3:10) + End Term = 40M (CO1-3: 4M each, CO4-5: 14M each).
- Lab (100 Marks): PA1 = 20M + PA2 = 20M + Attendance = 10M + External Lab & Viva = 50M (25+25).
Safe Bunk Rule: Customizable target % (default 75% ABES rule; Safe Bunks = floor((Attended / target) - Total)).`,
  },
  {
    id: 'faculty-cse2',
    title: 'Section CSE-2 Faculty Profiles & Teaching Tips',
    tags: ['faculty', 'teacher', 'prerana', 'prerna', 'divyanshi', 'shivam', 'vimal', 'kartika', 'shailja', 'rahul', 'srivastava', 'mohapatra', 'getting it'],
    content: `CSE-2 Faculty Roster:
1. Dr. Prerana Mohapatra (PRM) — Assistant Professor & CSE-2 Class Mentor-1 (Electrical BEE 25EL101). Ph.D. Power Electronics NIT Rourkela (9.21 CGPA, 2019-2025), Dual Degree ITER (9.64), B.Tech SOA (9.65). Calm, sweet, respects genuine polite doubts; deep technical rigor.
2. Dr. Divyanshi Sharma (DSH) — Assistant Professor & CSE-2 Class Mentor-2 (EVS / Chemistry). Ph.D. Organic Chemistry; 15+ years at ABES (Aug 2011-present; prev PIET/GBIT Meerut, SSV Hapur). Kindest mentor, empathetic with lab files/attendance if honest.
3. Prof. Shivam Mittal — Assistant Professor. M.Tech CSE ABES (2024-26, 8.6 grade), B.Tech CSE ABESIT (2020-24, 7.6 grade), Ex-Auditor Cleartrip. ABES alumnus — impossible to fool with proxy/excuses! Known for lean physique & campus loyalty lore.
4. Prof. Vimal Srivastava (VSV) — Mathematics Professor (25AS102 FLAS). Ph.D. & M.Sc. Math, GATE & UGC NET qualified, 21+ yrs exp (ABES/ABESIT). Famous catchphrase: "Are you getting it?!" Zero compromise on full derivation steps; witty humor between derivations.
5. Dr. Kartika Maheshwari (KM) — Senior Assistant Professor (Applied Physics 25AS101). Ph.D. Material Science DTU (2017), M.Sc. Physics RKD (2006-08), 15+ yrs at ABES (since Jul 2009), drives Tata Tigor. Gives full marks for neat ray/quantum diagrams, full derivations, and SI units.
6. Ms. Shailja Varshney (SHV) — Assistant Professor (CSE/C++ 25CS101 & Lab RJ-106). M.Tech CSE AMU (8.8 CGPA), B.Tech Mangalayatan (88%), joined ABES Mar 2025. Teaches strictly line-by-line from PPT slides; write exact textbook definitions in exams for full marks.
7. Mr. Rahul Singh (RS) — Assistant Professor & CSE-2 Class Mentor-3 (Essentials of AI 25AI101). Teaches Python, A*, BFS, DFS, knowledge representation & autonomous AI agents.
8. Supporting Lab Faculty: Prof. Satyendra Kumar (SK — Physics Lab KC-310), Prof. Preeti Kumari (DPK — BEE Lab RJ-Basement), Dr. Tanvi Saxena (DTS) & Mr. Ankit Saxena (ASX — CAD Lab RJ-109), Ms. Shreya Sahani (SYS — Web Designing Workshop G2 KCLG-04), Prof. APG (Maths Mon VI RJ-101).`,
  },
  {
    id: 'faculty-cse8',
    title: 'Section CSE-8 Faculty Profiles & Lab Guides',
    tags: ['faculty', 'cse-8', 'mayank kushwaha', 'myk', 'bhanumati', 'bp', 'shahbaz', 'sa', 'aditya vats', 'av', 'shruti', 'srs', 'shweta', 'ssh', 'rohit pratap', 'rps', 'mayank mittal', 'mml'],
    content: `CSE-8 Faculty Roster:
1. Mr. Mayank Kushwaha (MYK) — Asst Prof & Class Mentor-1 (Mechanical 25ME101 & Digital Mfg Lab 25ME151 in VB Block, Mentor-Mentee RJ-204). Structured, safety & neat diagrams matter.
2. Dr. Bhanumati Panda (BP) — Professor & Class Mentor-2 (Math FLAS 25AS102). Calm, methodical, step-by-step matrices & eigenvalues.
3. Mr. Shahbaz Alam (SA) — Asst Prof (C++ 25CS101 & Labs / Electronics BH-115 & BH-216, KCLG-05). Circuit/code clarity; don't copy code blindly.
4. Mr. Aditya Vats (AV) — Asst Prof (Soft Skills HU-SS / C++ KCLG-05 depending on slot). Practical debugging & dry-run focus.
5. Dr. Shruti Singh (SRS / SS) — Asst Prof (Soft Skills 25HU101 & Communication Lab 25HU151 in KC-510). Speaking drills, GD & presentation ethics.
6. Dr. Shweta Sharma (SSH) — Assoc Prof & 1st-Year APC (Design Thinking 25HU102). Empathy mapping & creative prototypes.
7. Mr. Rohit Pratap Singh (RPS) — Workshop Instructor (Web Designing Workshop I 25VA151 in KC-509). HTML5, CSS Flexbox/Grid, responsive layouts.
8. Mr. Mayank Mittal (MML) — Asst Prof (C++ Lab Group-2 in KCLG-06). Hands-on terminal debugging & edge cases.`,
  },
  {
    id: 'canteen-menus',
    title: "Complete Campus Canteen Rate Cards (Tea Men's Cafe & Boys Hostel K.J Cafe)",
    tags: ['canteen', 'food', 'menu', 'price', 'rate', 'tea men', 'teamen', 'upper canteen', 'kj cafe', 'hostel', 'samosa', 'maggi', 'momos', 'coffee', 'paratha', 'thaali', 'biryani', 'shake'],
    content: `1. Tea Men's Cafe (College Upper Canteen — NOTE: Cash Only at peak hours, packing charges extra):
- Lunch & Thaali: Chhole Kulche ₹60, Paav Bhaji ₹60, Chhole Bhature ₹70, Chhole Rice ₹70, Rajmah Rice ₹70, Veg Thaali ₹80, Deluxe Thaali ₹120.
- Paranthas (with Pickle & Rayta): Aaloo Pyaj ₹50, Paneer Pyaj ₹70.
- Chinese: Fried Momos ₹60, Gravy Momos ₹80, French Fries ₹60, Plane Noodles ₹60, Singapori Noodles ₹80, Hakka Noodles ₹90, Spring Rolls ₹70, Chilly Potato ₹70, Honey Chilly Potato ₹80, Fried Rice ₹70, Manchurian ₹70-90.
- Snacks & Rolls: Samosa ₹15, Bread Pakoda ₹20, Bread Roll Crispy ₹20, Patties Aaloo Jumbo ₹30, Patties Paneer Large ₹40, Samosa Chaat ₹50, Veg Roll ₹50, Paneer Roll ₹60, Paneer Cheez Roll / Pizza Pocket / Bread Cheez Pocket ₹70, McCain Tikki Burger ₹60, Cheez Burger ₹80.
- Sandwiches & Kulcha (2pc): Normal Cool ₹35, Veg Grill ₹100, Paneer Kulcha ₹100, Grilled Veg Cheez / Veg Paneer / Paneer Kulcha Cheez ₹140, Grilled Veg Paneer Cheez ₹180.
- Drinks & Shakes: Tea ₹10, Lemon Tea ₹20, Coffee ₹30, Hot Chocolate ₹50, Soda Shikanji / Jaljeera / Ice Tea ₹50, Limca/Sprite Shikanji ₹60, Dahi Lassi ₹60, Butter Scotch / Strawberry Shake ₹60, Oreo / Chocolate Shake ₹70, Banana Shake ₹80, Kitkat Shake ₹90, Cold Coffee Normal ₹60 / Mocha ₹70 / Hazelnut ₹80-90, Gulab Jamun ₹20, Mava Kulfi ₹30, Ice Cream Cakes ₹260-320.

2. K.J Cafe (Boys Hostel Canteen):
- Parathas, Rolls & Thali: Aloo/Pyaaz Paratha ₹40, Paneer Paratha ₹50, Single Egg/Veg Roll ₹50, Double Egg Roll ₹60, Paneer Roll ₹70, Chole Kulche Plain ₹50 / Masala ₹60, Chole Bhature/Matar Paneer ₹60, Special Hostel Thali ₹100.
- Momos (8 pcs) & Chinese: Veg Momos ₹50, Gravy Momos ₹70, Kurkure Momos ₹75, Tandoori Momos ₹90, Veg Noodle ₹60, Singapuri Chowmeen ₹70, Chili Potato ₹70, Fried Rice ₹50, Veg Hyderabadi Biryani ₹70, Pasta White/Red ₹70, Mix Pasta ₹80, Gravy Chaap ₹60.
- Egg & Maggi & Snacks: Boiled Egg ₹10, Omelette ₹40, Egg Curry ₹60, Veg Patties ₹25, Paneer Patties ₹30, Veg/Tandoori Burger ₹50, Veg Sandwich Grill ₹45, Aloo Tikki Sandwich ₹50, Tandoori/Paneer Sandwich ₹55, Vegetable Maggi ₹40, Paneer Maggi ₹55, Cheese Maggi ₹60, Aloo Chaat ₹50.
- Beverages: Tea ₹10, Masala Tea / Regular Coffee ₹20, Hot Milk ₹30-40, Cold Drinks ₹10-40.`,
  },
  {
    id: 'papers-assignments-projects',
    title: 'All 10 Subjects, Official MT-1/MT-2 & Last-Year End-Term PYQ Papers, Assignments & Python Data Analytics Projects',
    tags: ['paper', 'mt1', 'mt2', 'endterm', 'end term', 'last year', 'pyq', 'solved', 'assignment', 'cpp', 'c++', 'bee', 'physics', 'maths', 'ai', 'evs', 'electronics', 'mechanical', 'soft skills', 'design thinking', 'royal enfield', 'hcltech', 'python', 'project'],
    content: `All 10 Semester-1 Subjects & Paper Files (MT-1, MT-2 & Last-Year End-Term PYQs):
1. Maths / FLAS (25AS102): MT-1 (/papers/sem1/maths_mt1.jpg), MT-2 (/papers/sem1/maths_mt2.jpg), End-Term Set-1 (/papers/endterm/maths_end.pdf), End-Term Set-2 Pack (/papers/endterm/maths2_end.pdf)
2. Applied Physics (25AS101): MT-1 (/papers/sem1/physics_mt1.jpg), MT-2 (/papers/sem1/physics_mt2.jpg), End-Term PYQ (/papers/endterm/physics_end.pdf) (Fermi level E_F = (E_c+E_v)/2, Photodiode reverse bias, LED lambda=1240/Eg nm, Superconductors Meissner Effect chi=-1, Type-II vortex, GMR, Maxwell Displacement Current Id = epsilon0 * dPhiE/dt).
3. Data Structure / C++ (25CS101): MT-1 (/papers/sem1/ds_mt1.jpg), MT-2 (/papers/sem1/ds_mt2.jpg), End-Term PYQ (/papers/endterm/cpp_end.pdf), C++ Complete PYQ Bundle (/papers/endterm/cpp_all_end.pdf) + Official Solved Assignments:
   - C++ Assignment No. 2 (/cpp_assignment_2.pdf): Operators precedence/associativity (10+20*3-8/4*2 = 66), Triangle Classification, Switch Calculator, Palindrome checker, Formula switch.
   - C++ Assignment No. 3 (/cpp_assignment_3.pdf): for/while/do-while loops, break vs continue, Armstrong number (e.g. 153), Primes m to n, Star Pyramid, Square Matrix diagonals & max/min.
4. Design Thinking (25HU102): /papers/sem1/dt_mt1.jpg, /papers/sem1/dt_mt2.jpg (includes Royal Enfield human-centered design case study).
5. Electrical BEE (25EL101): MT-1 (/papers/sem1/electrical_mt1.jpg), MT-2 (/papers/sem1/electrical_mt2.jpg), End-Term PYQ (/papers/endterm/bee_end.pdf) + BEE Unit-2 Solved (/bee_unit2_solved.pdf) & Question Bank (/bee_unit2_questions.pdf) — KCL/KVL, AC 230V/50Hz RMS=0.707*Peak, Form Factor=1.11, RLC resonance f0=1/(2*pi*sqrt(LC)), Transformer E=4.44*f*N*Phi_m, max efficiency Iron Loss = Copper Loss.
6. Electronics (25EC101): MT-1 (/papers/sem1/electronics_mt1.jpg), MT-2 (/papers/sem1/electronics_mt2.jpg), End-Term PYQ (/papers/endterm/electronics_end.pdf) (NAND/NOR universal, De Morgan, 2's complement, K-Map SOP/POS, MOSFET/CMOS zero static power).
7. EVS (25AS103): MT-1 (/papers/sem1/evs_mt1.jpg), MT-2 (/papers/sem1/evs_mt2.jpg), End-Term PYQ (/papers/endterm/evs_end.pdf) (Lindeman 10% law, 7 AQI pollutants, Green Hydrogen, 5R ISWM).
8. Soft Skills (25HU101): /papers/sem1/softskills_mt1.jpg, /papers/sem1/softskills_mt2.jpg.
9. Mechanical (25ME101): MT-1 (/papers/sem1/mechanical_mt1.jpg), MT-2 (/papers/sem1/mechanical_mt2.jpg), End-Term PYQ (/papers/endterm/mechanical_end.pdf) (Thermodynamics isothermal W=p1V1 ln(V2/V1), 4-stroke SI/CI, VCRS refrigeration).
10. Essentials of AI (25AI101): MT-1 (/papers/sem1/ai_mt1.jpg), MT-2 (/papers/sem1/ai_mt2.jpg), End-Term PYQ (/papers/endterm/ai_end.pdf) (A*, BFS, DFS, heuristics, PEAS agents, FOL, Python).
HCLTech Data Analytics 10 Python Projects supported: Budget Tracker, IPL Analysis, Spotify Data Analysis, Sales Dashboard, Netflix EDA, Student Performance, COVID/Health Trends, Stock Market Analysis, E-Commerce Funnel, Customer Churn.`,
  },
  {
    id: 'placements-playlists-marketplace-cabins',
    title: 'Placements, Playlists, P2P Marketplace & Campus Blocks/Cabins',
    tags: ['placement', 'package', 'lpa', 'cgpa', 'playlist', 'song', 'music', 'anthem', 'ishq di bajiyaan', 'marketplace', 'sell', 'buy', 'calculator', 'drafter', 'grewal', 'cabin', 'block', 'rj', 'kc', 'bh', 'vb'],
    content: `Placements at ABES:
- 3.5-5.0 LPA (60-65% batch): TCS Ninja, Infosys, Cognizant, Wipro, Capgemini.
- 6.0-9.0 LPA (15-20%): TCS Digital, Nucleus Software, Nagarro, Hexaware.
- 10.0-18.0 LPA (5-8%): Cisco, BNY Mellon, MAQ Software, Ion Group.
- 20.0-60.0 LPA (<2%, mostly off-campus/hackathons): Atlassian (59.9 LPA), Microsoft, Google.
- NIRF Median: ₹4.50-5.75 LPA | ~850-900 unique placed students (~80%), 1,600+ total offers.
- CGPA Rule: <6.0 blocked from 90% drives; 7.5-8.0+ sweet spot + 300+ LeetCode + OS/DBMS/CN + deployed full-stack projects.

Student Mood Playlists:
- 9 Moods (#1 Golden Oldies & Retro Legends, Love & Romantic, Motivation, Focus, Heartbreak, Party, Calm, Beast, Nostalgia).
- Play Anthem starts with 10 curated smooth/hooky hits (#1 Love genre: "Ishq Di Bajiyaan" by Diljit Dosanjh, followed by Tum Se Hi, Apna Bana Le, Kesariya, Tera Ban Jaunga, Raataan Lambiyan, Ishq, Husn, Heeriye), then auto-shuffles full tracks across all playlists.

Seeded P2P Marketplace Listings:
- Casio FX-991CW Scientific Calculator (₹750, Senior 3rd Yr, 9811223344)
- Omega Mini Drafter with Sheet Roller (₹280, Mech Senior, 9877665544)
- Higher Engineering Mathematics B.S. Grewal (₹400, CSE 2nd Yr, 9988776655)
- Engineering Graphics Drawing Kit + Roller Scale (₹180, Hostel Block A, 9123456780)
- Live listing command in chat: "I want to sell my [Item] for [Price] no. - [10-digit phone]".

5-Block Real Campus Layout (Top-Left to Bottom-Right):
- Top Row: Aryabhatta Block (Top-Left, CSE/IT upper classes & labs) | Bhabha Block (Top-Right, Admin + BH-115 & BH-216 Basic Electronics Labs).
- Bottom Row: Raman Block (Left, West wing) | Kalpana Chawla Block KC (Center Hub, 1st Year & CCPD) | Ramanujan Block RJ (Right, East wing).

Campus Rooms, Labs & Verified Cabins Map:
- Kalpana Chawla Block (KC) 3rd Floor Verified Cabin (/cabins/kc3-physics-front.jpg): Directly in front of Applied Physics Lab (KC-310) is a frosted-glass PUSH cabin door with 4 blue nameplates — Nainsi Jain (Top-Left), Beena Srivastava (Bottom-Left), Shailja Varshney SHV (Top-Right), and Ashtha Goyal (Bottom-Right).
- Kalpana Chawla Block (KC) Ground Floor — Ms. Shreya Sahani / Shreya Sahini (SYS • WebD 25VA151, KCLG-04) Cabin (/cabins/kc-ground-shreya-webd.jpg): Directly in front of the Centre for Career Planning & Development (CCPD), inside the wooden glass-panel doorway beside the white Students Employability Enhancement Program (SEEP) wall sign.
- Aryabhatta Block 1st Floor — Mr. Rahul Singh (RS) Cabin (/cabins/aryabhatta-1f-door.jpg & /cabins/aryabhatta-1f-rahul-desk.jpg): Walk through the double dotted glass doors near the green FIRE EXIT sign and waiting benches/TV on Aryabhatta 1st Floor to the Rahul Singh wooden desk cubicle inside.
- Aryabhatta Block 3rd Floor — Dr. Prerana Mohapatra (PRM) Cabin (/cabins/aryabhatta-3f-eee-door.jpg & /cabins/aryabhatta-3f-prerna-desk.jpg): Inside the Department of Electrical & Electronic Engineering wing on Aryabhatta 3rd Floor (glass doorway beside the FIRE EXIT sign, fire extinguisher, wall TV & EEE notice board) to the Dr. Prerana Mohapatra wooden cubicle desk.
- Kalpana Chawla Block (KC) Other Floors: KCLG-03/04/05/06 (C++ / Web Ground Labs), KC-310 (Physics Lab 25AS151), KC-509 (Web Designing Workshop), KC-510 (Professional Communication Lab).
- Ramanujan Block (RJ): RJ-102/RJ-101 (CSE-2), RJ-106 (CSE-2 C++ Lab 25CS151), RJ-204/RJ-205/RJ-207 (CSE-8), RJ-109 (CAD Lab 25ME152), RJ-Basement (BEE Lab 25EL151 & Mentor-Mentee).
- Bhabha Block (BH): BH-115 & BH-216 (Basic Electronics Labs).
- Vishwakarma Block (VB): Digital Manufacturing Workshop Lab.`,
  },
];

/** Builds a structured digest of website modules & rosters (loads full student rows on roster queries for speed). */
export function getFullWebsiteKnowledgeDigest(
  userSection = 'CSE-2',
  isBoss = false,
  userQuery = ''
): string {
  const pulse = getLiveAcademicPulse();
  const liveClass = getLiveClassStatus(userSection);
  const liveHeader = `### [REAL-TIME ACADEMIC STATUS RIGHT NOW (${pulse.istDateStr}, ${pulse.dayName} IST)]
- Current Academic Phase: ${pulse.headline}
- Upcoming Milestones: ${pulse.subline}
${pulse.upcomingHoliday ? `- Next Holiday: ${pulse.upcomingHoliday}\n` : ''}- ${userSection} Class Right Now: [${liveClass.status}] ${liveClass.text}${liveClass.room ? ` (${liveClass.room})` : ''}
- Note: MT-1 & MT-2 exams are already COMPLETED (keep solved question papers strictly as study reference for Practical Assessment-II, PUE & End-Sem).`;

  const sectionsText = WEBSITE_KNOWLEDGE_SECTIONS.map((s) => {
    const cleanContent = redactPrivateStudentForNonBoss(s.content, isBoss);
    return `### [${s.title}]\n${cleanContent}`;
  }).join('\n\n');

  const needsFullRoster =
    !userQuery ||
    /\b(student|students|roster|girl|girls|boy|boys|female|male|hosteller|day scholar|roll|admission|name|list|how many|kitne|kaun|cse-?2|cse-?8|cse-?12|rudransh|agrima|batch|group|g1|g2)\b/i.test(
      userQuery
    );

  const rosterDigest = needsFullRoster
    ? getStudentRosterDigest(isBoss)
    : getCompactRosterSummary(isBoss);
  return `${liveHeader}\n\n${sectionsText}\n\n### [Verified Student Rosters & Counts]\n${rosterDigest}\n\nActive User Default Section Context: ${userSection}.`;
}

const LOCAL_SEARCH_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'about', 'from', 'into', 'that', 'this', 'what', 'which',
  'when', 'where', 'why', 'how', 'who', 'explain', 'define', 'definition', 'meaning',
  'formula', 'calculate', 'find', 'solve', 'solving', 'solution', 'solutions', 'question',
  'topic', 'value', 'factor', 'quality', 'parallel', 'series', 'frequency', 'resonant',
  'resonance', 'circuit', 'circuits', 'unit', 'kya', 'hai', 'hota', 'kaise', 'batao',
  'samjhao', 'dikhao', 'bare', 'mein', 'assignment', 'assign', 'asignment', 'assignments',
  'electrical', 'bee', 'physics', 'maths', 'math', 'cpp', 'electronics', 'mechanical',
  'chemistry', 'evs', 'sheet', 'sheets', 'homework', 'numerical', 'numericals', 'derive',
  'derivation', 'lab', 'experiment', 'expt', 'exp', 'paper', 'papers', 'code', 'program',
  'karo', 'kardo', 'krdo', 'karna', 'karne', 'dedo', 'dena', 'bhejo', 'please', 'plz',
  'pls', 'bhai', 'bro', 'help', 'mujhe', 'maine', 'mera', 'meri', 'mere', 'wala', 'waala',
  'all', 'full', 'complete', 'pdf', 'file', 'files', 'kaha', 'kahan', 'ko', 'ka',
  'ki', 'ke', 'se', 'me', 'pe', 'par', 'and', 'or', 'to', 'in', 'on', 'of', 'is', 'it',
  'be', 'by', 'at', 'as', 'ee', 'ai',
]);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholeWord(haystack: string, token: string): boolean {
  return new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(token)}(?:$|[^a-z0-9])`, 'i').test(haystack);
}

/** Fast offline keyword retriever strictly scoped to campus sections (never hijacks general science/assignment solve queries). */
export function searchWebsiteKnowledgeLocal(
  query: string,
  limit = 3,
  isBoss = false
): KnowledgeSection[] {
  const qLower = query.toLowerCase().trim();
  const tokens = Array.from(
    new Set(
      qLower
        .replace(/[^a-z0-9\s.+_-]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 3 && !LOCAL_SEARCH_STOPWORDS.has(t))
    )
  );
  if (!tokens.length) return [];

  const allSections: KnowledgeSection[] = [
    ...WEBSITE_KNOWLEDGE_SECTIONS,
    {
      id: 'student-roster-all',
      title: 'Student Roster (CSE-2, CSE-8 & CSE-12 Boys, Girls & Counts)',
      tags: ['student', 'students', 'roster', 'girl', 'girls', 'boy', 'boys', 'how many', 'total', 'roll', 'admission', 'hosteller', 'cse-2', 'cse-8', 'cse-12', 'rudransh'],
      content: getStudentRosterDigest(isBoss),
    },
  ];

  return allSections
    .map((sec) => {
      const cleanContent = redactPrivateStudentForNonBoss(sec.content, isBoss);
      const titleL = sec.title.toLowerCase();
      const tagsL = sec.tags.join(' ').toLowerCase();
      const contentL = cleanContent.toLowerCase();
      let score = 0;
      let directHeaderHits = 0;
      let distinctContentTokens = 0;
      for (const tok of tokens) {
        if (hasWholeWord(titleL, tok)) {
          score += 10;
          directHeaderHits++;
        }
        if (hasWholeWord(tagsL, tok)) {
          score += 8;
          directHeaderHits++;
        }
        if (hasWholeWord(contentL, tok)) {
          score += 4;
          distinctContentTokens++;
        }
      }
      const isStrongPortalMatch =
        (directHeaderHits >= 1 && score >= 14) || distinctContentTokens >= 3;
      return { sec: { ...sec, content: cleanContent }, score, isStrongPortalMatch };
    })
    .filter((item) => item.isStrongPortalMatch)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.sec);
}

export interface CoreEngineeringFallbackResult {
  title: string;
  reply: string;
  suggestionA: string;
  suggestionB: string;
}

/**
 * Guaranteed clean Hinglish + Unicode math solver for core B.Tech 1st-year engineering concepts.
 * Executed ONLY as an emergency safety net when live Gemini is temporarily unavailable (503 / key unset).
 */
export function solveCoreEngineeringFallback(query: string): CoreEngineeringFallbackResult | null {
  const q = query.toLowerCase();

  // 1. Quality Factor & Parallel / Series RLC Resonance (tolerates spelling variants like paralel / resonent)
  if (
    /(q[-\s]?factor|quality\s+factor|reson[ae]n[ct]|rlc|tank\s+circuit)/i.test(q) &&
    !/spotify|song|gaana|playlist/i.test(q)
  ) {
    const isSpecificallySeries = /\bseries\b/.test(q) && !/\bparal+el\b/.test(q);
    return {
      title: isSpecificallySeries ? 'Series RLC Resonance & Q-Factor' : 'Parallel RLC Resonance & Q-Factor',
      reply: `⚡ **Quality Factor (Q-Factor) in Parallel vs Series RLC Resonant Circuit**

**1️⃣ Quality Factor (Q) hota kya hai?** 🤔
Simple Hinglish mein: **Q-factor** batata hai ki circuit kitna **sharp / selective** hai aur energy kitni efficiently store karta hai bina waste kiye!
* Formula of meaning: \`Q = 2·π × (Maximum Energy Stored) / (Energy Dissipated per Cycle)\`

---

**2️⃣ Parallel RLC Resonant Circuit (Tank Circuit) — Main Formula** 🎯
Jab **R, L, C parallel** mein lage hon (ideal tank circuit with parallel damping resistor **R**):

• **Resonant Frequency:**
  * Angular frequency: **ω₀ = 1 / √(L · C)** rad/s
  * Linear frequency: **f₀ = 1 / (2 · π · √(L · C))** Hz
• **Quality Factor (Q) of Parallel RLC:**
  * **Q = R · √(C / L)**
  * Ya reactance form mein: **Q = R / (ω₀ · L) = ω₀ · R · C**
  *(Note ⚠️: Parallel circuit mein **R numerator (upar)** hota hai! Jitna zyada **R**, utna high **Q** aur utni sharp resonance peak!)*
• **Bandwidth (Δf / BW):**
  * **Δf = f₀ / Q** Hz
  * Angular bandwidth: **Δω = ω₀ / Q = 1 / (R · C)** rad/s
• **Current Magnification at Resonance:**
  * Resonance par total line current minimum hota hai (**I_total = V / R**), lekin inductor aur capacitor ke andar circulating current **Q times** amplify ho jata hai: **I_L = I_C = Q · I_total** 🔥

---

**3️⃣ Quick Comparison: Series RLC Circuit (Exam Trap Avoid!)** ⚡
• **Q (Series RLC) = (1 / R) · √(L / C) = (ω₀ · L) / R = 1 / (ω₀ · R · C)**
• Yahan **R denominator (neeche)** hota hai aur **Voltage Magnification** milta hai (**V_L = V_C = Q · V_in**).

**4️⃣ Quick Numerical Example (Exam Ready ✍️):**
Suppose Parallel RLC has \`R = 1 kΩ (1000 Ω)\`, \`L = 1 mH (10⁻³ H)\`, \`C = 10 μF (10⁻⁵ F)\`:
1. **√(L · C)** = √(10⁻³ × 10⁻⁵) = √(10⁻⁸) = \`10⁻⁴ s\`
2. **ω₀** = 1 / 10⁻⁴ = \`10,000 rad/s\` ⇒ **f₀** = 10,000 / (2 × 3.1416) ≈ **1591.5 Hz**
3. **Q-Factor (Parallel)** = R · √(C / L) = 1000 × √(10⁻⁵ / 10⁻³) = 1000 × √(0.01) = 1000 × 0.1 = **100** ✅
4. **Bandwidth Δf** = 1591.5 / 100 ≈ **15.9 Hz** 🎯`,
      suggestionA: 'Series vs Parallel RLC Bandwidth numerically solve karo',
      suggestionB: "Kirchhoff's KCL & KVL rules samjhao ⚡",
    };
  }

  // 2. Kirchhoff's Laws (KCL & KVL)
  if (/(kirchhoff|kcl|kvl|nodal\s+analysis|mesh\s+analysis)/i.test(q)) {
    return {
      title: "Kirchhoff's Laws (KCL & KVL)",
      reply: `⚡ **Kirchhoff's Circuit Laws (BEE Unit-1 Core)**

**1️⃣ KCL — Kirchhoff's Current Law (Conservation of Charge):**
• Kisi bhi **node / junction** par aane wali currents ka sum = jaane wali currents ka sum:
  * **Σ I_in = Σ I_out** ya **Σ I = 0**

**2️⃣ KVL — Kirchhoff's Voltage Law (Conservation of Energy):**
• Kisi bhi **closed loop / mesh** ke andar saare voltages (EMF + IR drops) ka algebraic sum zero hota hai:
  * **Σ V = 0** (e.g. \`V_source - I·R₁ - I·R₂ = 0\`)

**Exam Pro Tip 💡:** Current entry side par **+ sign** aur exit par **- sign** lagao, kabhi sign mistake nahi hogi!`,
      suggestionA: 'Quality factor of parallel resonant circuit',
      suggestionB: 'Single phase transformer EMF equation batao 🔌',
    };
  }

  // 3. Transformer EMF Equation & Losses
  if (/transformer|emf\s+equation|hysteresis|eddy\s+current/i.test(q)) {
    return {
      title: 'Single-Phase Transformer EMF & Losses',
      reply: `🔌 **Single-Phase Transformer — Key Formulas (BEE)**

• **Induced EMF Equation:**
  * Primary: **E₁ = 4.44 · f · N₁ · Φ_max** Volts
  * Secondary: **E₂ = 4.44 · f · N₂ · Φ_max** Volts
  *(where \`f\` = frequency in Hz, \`N\` = turns, \`Φ_max = B_max · A\` in Weber)*
• **Turns / Voltage Ratio:**
  * **K = V₂ / V₁ = E₂ / E₁ = N₂ / N₁ = I₁ / I₂**
• **Losses in Transformer:**
  1. **Core / Iron Loss (Constant Loss):** Hysteresis loss (\`∝ f · B_max¹·⁶\`) + Eddy Current loss (\`∝ f² · B_max² · t²\`)
  2. **Copper Loss (Variable Loss):** **P_cu = I² · R** (load ke square ke proportional)
• **Maximum Efficiency Condition:** Jab **Iron Loss = Copper Loss** ho! 🎯`,
      suggestionA: 'Quality factor of parallel resonant circuit',
      suggestionB: 'Solved BEE MT2 Paper dikhao 📄',
    };
  }

  // 4. Superconductors & Meissner Effect
  if (/superconduct|meissner|cooper\s+pair|type[-\s]?1\s+type[-\s]?2/i.test(q)) {
    return {
      title: 'Superconductors & Meissner Effect',
      reply: `🧲 **Superconductors & Meissner Effect (Engineering Physics)**

• **Superconductivity:** Critical temperature (**T_c**) se neeche kuch materials ka **electrical resistance R → 0** ho jata hai (e.g. Mercury at \`4.2 K\`).
• **Meissner Effect (Perfect Diamagnetism):**
  * Jab superconductor ko \`T < T_c\` par cool karte hain external magnetic field mein, toh wo saari magnetic flux lines ko andar se **bahar expel** kar deta hai (**B = 0** inside bulk, magnetic susceptibility **χ = -1**)!
• **Type-I vs Type-II:**
  * **Type-I (Soft):** Single critical field **H_c**, sudden transition (e.g. Pb, Hg).
  * **Type-II (Hard):** Two critical fields **H_c1** & **H_c2** with mixed/vortex state in between — MRI magnets mein use hota hai! ⚡`,
      suggestionA: 'BCS Theory & Cooper pairs explain karo',
      suggestionB: 'Solved Physics MT2 Paper dikhao 📄',
    };
  }

  return null;
}
