'use client';

import React, { useMemo, useState } from 'react';

interface StudentProfileLite {
  name?: string;
  admissionNo?: string;
  rollNo?: string | number;
  section?: string;
  group?: string;
}

interface WhatsAppTemplateItem {
  id: string;
  category: 'Mentor & ERP' | 'Faculty & Labs' | 'HOD & Office' | 'Hostel & Outpass' | 'Classmates & CR';
  title: string;
  badge: string;
  useCase: string;
  body: string;
}

const WHATSAPP_TEMPLATES: WhatsAppTemplateItem[] = [
  {
    id: 'erp-attendance-mismatch',
    category: 'Mentor & ERP',
    title: 'ERP Attendance Sahi Nahi Dikh Rahi (Discrepancy)',
    badge: 'Most Used',
    useCase: 'Jab aap class/biometric me present the par ERP par absent show ho raha ho',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, Adm No: {{ADM}}, Section {{SECTION}}, Group {{GROUP}}). Sir/Ma'am, mera {{SUBJECT}} / overall attendance ERP portal par sahi update nahi dikhai de raha hai jabki main {{DATE}} ko sabhi classes me present tha/thi.\n\nKripya ek baar ERP record verify karke attendance rectify karne ki kripa karein. Main attendance proofs/screenshot bhi share kar sakta/sakti hu.\n\nThank you,\n{{NAME}}\n{{ADM}} ({{SECTION}})`,
  },
  {
    id: 'biometric-absent-fix',
    category: 'Mentor & ERP',
    title: 'Biometric / Class Lagayi Par Absent Mark Hua',
    badge: 'Urgent',
    useCase: 'Biometric punch/present hone ke baad bhi ERP red mark dikhe',
    body: `Good Morning Sir/Ma'am,\n\nThis is {{NAME}} ({{ADM}}, Roll No: {{ROLL}}, {{SECTION}}). Sir/Ma'am, {{DATE}} ko maine {{SUBJECT}} ki class attend ki thi aur biometric bhi punch kiya tha, lekin ERP par aaj absent show ho raha hai.\n\nPlease sir/ma'am agar possible ho toh aaj ke register se cross-check karke update karwa dijiye.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'mentor-medical-duty-leave',
    category: 'Mentor & ERP',
    title: 'Medical Leave / Doctor Slip Attendance Consideration',
    badge: 'Medical',
    useCase: 'Tabiyat kharab hone par mentor ko prescription bhejte waqt',
    body: `Respected {{MENTOR}} Sir/Ma'am,\n\nI am your mentee {{NAME}} (Adm No: {{ADM}}, Roll No: {{ROLL}}, Section {{SECTION}}). Meri tabiyat kharab hone ke kaaran main {{DATE}} ko college attend nahi kar paya/payi.\n\nMain is message ke saath apni medical prescription / report attach kar raha/rahi hu. Kindly consider my medical leave for attendance eligibility.\n\nThank you for your support,\n{{NAME}} ({{ADM}})`,
  },
  {
    id: 'event-hackathon-duty-leave',
    category: 'Mentor & ERP',
    title: 'Hackathon / College Event Duty Leave Approval',
    badge: 'OD Request',
    useCase: 'Event, club duty ya hackathon participation ke liye OD attendance',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, Adm No: {{ADM}}, {{SECTION}}). Main {{DATE}} ko college/technical event ({{CUSTOM}}) me participate kar raha/rahi hu.\n\nKripya mujhe Official Duty (OD) leave / attendance relaxation grant karne ki kripa karein. Approval slip/registration proof attached hai.\n\nWarm regards,\n{{NAME}}`,
  },
  {
    id: 'low-attendance-warning-reply',
    category: 'Mentor & ERP',
    title: 'Low Attendance Warning Reply (< 75% Assurance)',
    badge: 'Polite',
    useCase: 'Mentor ne 75% se kam attendance par notice/message bheja ho',
    body: `Respected {{MENTOR}} Sir/Ma'am,\n\nThank you for informing me regarding my current attendance status. I am {{NAME}} ({{ADM}}, {{SECTION}}). Kuch genuine reasons ki wajah se pichle kuch din classes miss hui, par ab se main 100% regular classes attend karunga/karungi aur 75% criteria poora karunga/karungi.\n\nKindly consider my assurance.\n\nSincerely,\n{{NAME}} (Roll No: {{ROLL}})`,
  },
  {
    id: 'mentor-meeting-slot',
    category: 'Mentor & ERP',
    title: 'Mentor-Mentee Meeting & ERP Form Verification',
    badge: 'Routine',
    useCase: 'Mentor interaction slot confirm ya form verification poochne ke liye',
    body: `Good Afternoon {{MENTOR}} Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, {{ADM}}, {{SECTION}}). Sir/Ma'am, mera mentor-mentee ERP form update ho gaya hai. Aaj/kal aap kab free honge signature aur verification ke liye?\n\nPlease time bata dijiye, main cabin me aa jaunga/jaungi.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'faculty-mt-marks-check',
    category: 'Faculty & Labs',
    title: 'MT-1 / MT-2 Answer Sheet & Marks Re-check',
    badge: 'Exams',
    useCase: 'Mid-Term marks totaling mistake ya step marking poochne ke liye',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, Adm No: {{ADM}}, {{SECTION}}). Sir/Ma'am, maine apni {{SUBJECT}} MT answer sheet dekhi aur mujhe ek question ke marks totaling/checking me confusion lag raha hai.\n\nKya main aaj free lecture ya break me aapke cabin aakar 2 minute re-verify kara sakta/sakti hu?\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'faculty-assignment-extension',
    category: 'Faculty & Labs',
    title: 'Assignment / Lab File Late Submission Permission',
    badge: 'Polite',
    useCase: 'Practical file ya assignment me 1 din ka extension maangne ke liye',
    body: `Respected Sir/Ma'am,\n\nThis is {{NAME}} (Roll No: {{ROLL}}, {{SECTION}}, Group {{GROUP}}). Sir/Ma'am, {{SUBJECT}} ki assignment/lab file nearly complete hai, par technical/genuine issue ki wajah se final formatting bachi hai.\n\nKripya mujhe kal subah tak submit karne ki permission de dijiye. Main time par upload/submit kar dunga/dungi.\n\nRegards,\n{{NAME}} ({{ADM}})`,
  },
  {
    id: 'faculty-doubt-cabin',
    category: 'Faculty & Labs',
    title: 'Subject Doubt Clear Karne Ka Cabin Time Request',
    badge: 'Study',
    useCase: 'Kisi numerical, derivation ya code logic pe faculty se time lena',
    body: `Good Afternoon Sir/Ma'am,\n\nI am {{NAME}} from {{SECTION}} (Roll No: {{ROLL}}). Sir/Ma'am, mujhe {{SUBJECT}} ke topic ({{CUSTOM}}) me ek doubt aa raha hai.\n\nAaj aap apne cabin me kis time available honge jab main 5 minute doubts pooch saku?\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'faculty-late-entry-apology',
    category: 'Faculty & Labs',
    title: '8:50 AM / Traffic Late Entry Polite Message',
    badge: 'Quick',
    useCase: 'Subah bus/traffic delay hone par class ke pehle inform karna',
    body: `Good Morning Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, {{SECTION}}). Traffic/transport delay ke kaaran aaj {{SUBJECT}} lecture me 5-10 minute late ho gaya/gayi hu. Sir/Ma'am please allow entry after I reach.\n\nSorry for the inconvenience.\n{{NAME}}`,
  },
  {
    id: 'faculty-viva-prep-syllabus',
    category: 'Faculty & Labs',
    title: 'Practical / Internal Assessment Syllabus Confirmation',
    badge: 'Practical',
    useCase: 'Lab viva experiments aur file index confirm karne ke liye',
    body: `Respected Sir/Ma'am,\n\nThis is {{NAME}} ({{SECTION}}, Group {{GROUP}}, Roll No: {{ROLL}}). Sir/Ma'am, upcoming {{SUBJECT}} lab viva / practical ke liye kaun-kaun se experiments aur units final prepare karne hain? Kripya confirm kar dijiye taaki poora group sahi format me ready kar sake.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'hod-bonafide-noc',
    category: 'HOD & Office',
    title: 'Bonafide Certificate / Internship NOC Request',
    badge: 'Official',
    useCase: 'Bank loan, scholarship, passport ya internship NOC ke liye',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}}, a student of B.Tech 1st Year, Section {{SECTION}} (Admission No: {{ADM}}, Roll No: {{ROLL}}). Mujhe {{CUSTOM}} ke purpose ke liye College Bonafide Certificate / NOC ki aavashyakta hai.\n\nKripya application process aur required documents guide kar dijiye.\n\nThanking you,\n{{NAME}} ({{ADM}})`,
  },
  {
    id: 'section-timetable-issue',
    category: 'HOD & Office',
    title: 'ERP Batch / Lab Group (G1/G2) Mismatch Fix',
    badge: 'ERP Fix',
    useCase: 'Jab ERP par galat lab group ya section show ho raha ho',
    body: `Respected Sir/Ma'am,\n\nMy name is {{NAME}} (Adm No: {{ADM}}, Section {{SECTION}}). Sir/Ma'am, mera official lab group **{{GROUP}}** hai, lekin ERP/timetable portal par galat group reflect ho raha hai jisse attendance conflict ho rahi hai.\n\nPlease ERP database me mera group update karwane ki kripa karein.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'urgent-home-leave',
    category: 'HOD & Office',
    title: 'Urgent Family / Emergency Leave Intimation',
    badge: 'Leave',
    useCase: 'Ghar par zaroori kaam ya emergency hone par leave inform karna',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Adm No: {{ADM}}, Roll No: {{ROLL}}, {{SECTION}}). Ghar par ek urgent family requirement ke kaaran mujhe {{DATE}} ko leave leni pad rahi hai. Main wapas aate hi saare missed notes aur assignments complete kar lunga/lungi.\n\nKindly approve my leave.\n\nSincerely,\n{{NAME}}`,
  },
  {
    id: 'hostel-room-repair',
    category: 'Hostel & Outpass',
    title: 'Hostel Room Maintenance (Wi-Fi / Fan / AC / Water)',
    badge: 'Warden',
    useCase: 'Hostel warden ya supervisor ko room repair complaint bhejna',
    body: `Respected Warden Sir/Ma'am,\n\nI am {{NAME}} (Adm No: {{ADM}}, Room/Block: {{CUSTOM}}). Mere hostel room me {{DATE}} se Wi-Fi / Electrical / Plumbing issue ({{CUSTOM}}) aa raha hai jisse padhai me dikkat ho rahi hai.\n\nPlease electrician/maintenance staff ko bhej kar aaj fix karwa dijiye.\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'hostel-outpass-permission',
    category: 'Hostel & Outpass',
    title: 'Weekend Home / Day Outpass Approval Message',
    badge: 'Outpass',
    useCase: 'Weekend ghar jaane ya market outpass approve karwane ke liye',
    body: `Respected Warden Sir/Ma'am,\n\nI am {{NAME}} (Adm No: {{ADM}}, {{SECTION}}). Maine ERP par {{DATE}} ke liye home/day outpass apply kiya hai. Parents se confirmation call ho chuka hai.\n\nKripya mera outpass portal par approve kar dijiye.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'notes-pyq-classmate',
    category: 'Classmates & CR',
    title: 'Notes / Solved Assignment PDF Maangne Ka Message',
    badge: 'Hinglish',
    useCase: 'Dost ya CR se aaj ke class notes aur PDF maangna',
    body: `Bhai/Yaar, aaj {{SUBJECT}} lecture me jo board/PPT pe padhaya uske clear notes aur PDF photos bhej de please 🙏. Mera thoda part miss ho gaya tha ({{DATE}}). Kal class me milte hain! — {{NAME}}`,
  },
  {
    id: 'cr-erp-bulk-issue',
    category: 'Classmates & CR',
    title: 'CR Ko Section-Wide ERP / Class Timing Inform Karna',
    badge: 'CR Ping',
    useCase: 'Class Representative ko ERP issue ya room change confirm karna',
    body: `Hey CR, main {{NAME}} (Roll No: {{ROLL}}, {{SECTION}}, {{GROUP}}). {{DATE}} ki {{SUBJECT}} class ka attendance abhi tak ERP par reflect nahi hua hai / room change ka confirm update group me daal do please taaki sabka record sahi rahe 👍.`,
  },
  {
    id: 'hackathon-team-pitch',
    category: 'Classmates & CR',
    title: 'SIH / Hackathon Team Join Pitch Message',
    badge: 'Tech',
    useCase: 'Seniors ya batchmates ko hackathon team join karne ke liye message',
    body: `Hi! Main {{NAME}} ({{SECTION}}, Roll No: {{ROLL}}). Main C++ / Web Dev / UI-UX par kaam kar raha/rahi hu aur upcoming hackathon ({{CUSTOM}}) ke liye ek serious team dhundh raha/rahi hu. Agar slot khali hai toh let's team up and build something crazy! 🚀`,
  },
];

const CATEGORIES = ['All', 'Mentor & ERP', 'Faculty & Labs', 'HOD & Office', 'Hostel & Outpass', 'Classmates & CR'] as const;

export default function WhatsAppMessagesStudio({
  currentUser,
  onBackToOverview,
  onAskGeminiForCustomTemplate,
}: {
  currentUser: StudentProfileLite | null;
  onBackToOverview: () => void;
  onAskGeminiForCustomTemplate?: (prompt: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoFillDetails, setAutoFillDetails] = useState(true);
  const [subjectField, setSubjectField] = useState('Applied Physics / C++');
  const [mentorField, setMentorField] = useState('Mentor');
  const [dateField, setDateField] = useState('aaj / 05 Dec');
  const [customField, setCustomField] = useState('Tech Event / Room Detail');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const renderTemplateText = useMemo(() => {
    const uName = autoFillDetails ? currentUser?.name || '[Your Name]' : '[Your Name]';
    const uAdm = autoFillDetails ? currentUser?.admissionNo || '[Admission No]' : '[Admission No]';
    const uRoll = autoFillDetails && currentUser?.rollNo !== undefined && currentUser?.rollNo !== ''
      ? String(currentUser.rollNo)
      : '[Roll No]';
    const uSec = autoFillDetails ? currentUser?.section || 'CSE-2' : '[Section]';
    const uGrp = autoFillDetails ? currentUser?.group || 'G1/G2' : '[Group]';

    return (raw: string) =>
      raw
        .replaceAll('{{NAME}}', uName)
        .replaceAll('{{ADM}}', uAdm)
        .replaceAll('{{ROLL}}', uRoll)
        .replaceAll('{{SECTION}}', uSec)
        .replaceAll('{{GROUP}}', uGrp)
        .replaceAll('{{SUBJECT}}', subjectField.trim() || '[Subject Name]')
        .replaceAll('{{MENTOR}}', mentorField.trim() || '[Mentor Name]')
        .replaceAll('{{DATE}}', dateField.trim() || '[Date]')
        .replaceAll('{{CUSTOM}}', customField.trim() || '[Details]');
  }, [autoFillDetails, currentUser, subjectField, mentorField, dateField, customField]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return WHATSAPP_TEMPLATES.filter((t) => {
      const catOk = selectedCategory === 'All' || t.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.useCase.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
      <div className="w-full max-w-5xl space-y-5 animate-in fade-in duration-200 pb-14">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToOverview}
              className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs text-slate-200 hover:text-white cursor-pointer transition"
            >
              ← Overview
            </button>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <span>💬</span> WhatsApp Copyable Messages Vault
              </h2>
              <p className="text-xs text-slate-300">
                1-Click Copy Templates for Mentor, ERP Attendance Fix, Faculty, HOD, Hostel &amp; CR ({WHATSAPP_TEMPLATES.length} ready templates)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAutoFillDetails((p) => !p)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              autoFillDetails
                ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                : 'bg-white/[0.06] border-white/15 text-slate-300'
            }`}
          >
            {autoFillDetails ? '✓ Auto-Fill My Details: ON' : 'Auto-Fill My Details: OFF'}
          </button>
        </div>

        {/* Quick Customizer Bar */}
        <div className="glossy-tile p-4 rounded-2xl border border-white/15 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div>
              <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Subject / Course</label>
              <input
                type="text"
                value={subjectField}
                onChange={(e) => setSubjectField(e.target.value)}
                placeholder="e.g. Applied Physics / C++"
                className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-emerald-400/60"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Mentor / Teacher Name</label>
              <input
                type="text"
                value={mentorField}
                onChange={(e) => setMentorField(e.target.value)}
                placeholder="e.g. Dr. Prerana"
                className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-emerald-400/60"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Date / Day</label>
              <input
                type="text"
                value={dateField}
                onChange={(e) => setDateField(e.target.value)}
                placeholder="e.g. 05 Dec / aaj"
                className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-emerald-400/60"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Custom Topic / Room</label>
              <input
                type="text"
                value={customField}
                onChange={(e) => setCustomField(e.target.value)}
                placeholder="e.g. Hackathon / Room 214"
                className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-emerald-400/60"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between pt-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search template (e.g. erp, attendance, biometric, medical, hostel, bonafide, notes)..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-black/55 border border-white/15 text-xs text-white placeholder-slate-400 outline-none focus:border-emerald-400/60"
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-600/85 border-emerald-400 text-white'
                      : 'bg-white/[0.06] border-white/12 text-slate-300 hover:bg-white/[0.12]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Template Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTemplates.map((tpl) => {
            const finalBody = renderTemplateText(tpl.body);
            const isCopied = copiedId === tpl.id;
            return (
              <div
                key={tpl.id}
                className="glossy-tile p-4 rounded-2xl border border-white/15 hover:border-emerald-400/45 flex flex-col justify-between gap-3 transition shadow-lg"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-mono text-emerald-200 font-bold">
                          {tpl.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-amber-300 font-semibold">
                          {tpl.badge}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white leading-snug">{tpl.title}</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">{tpl.useCase}</p>
                    </div>
                  </div>

                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-black/55 border border-white/10 rounded-xl p-3 leading-relaxed max-h-52 overflow-y-auto">
                    {finalBody}
                  </pre>
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy(tpl.id, finalBody)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      isCopied
                        ? 'bg-emerald-500 text-black border-emerald-300'
                        : 'bg-emerald-600/80 hover:bg-emerald-500 text-white border-emerald-400/50'
                    }`}
                  >
                    <span>{isCopied ? '✓' : '📋'}</span>
                    <span>{isCopied ? 'Copied to Clipboard!' : 'Copy Message'}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(finalBody)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-xs font-semibold text-white transition flex items-center gap-1"
                    title="Open directly in WhatsApp"
                  >
                    <span>📲</span> WhatsApp
                  </a>

                  {onAskGeminiForCustomTemplate && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskGeminiForCustomTemplate(
                          `Rewrite this WhatsApp message politely in clear Hinglish/English for my situation (${tpl.title}):\n${finalBody}`
                        )
                      }
                      className="py-2 px-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/35 text-xs font-semibold text-indigo-200 transition cursor-pointer"
                      title="Customize with Gemini AI"
                    >
                      ✨ AI Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="glossy-tile p-8 rounded-2xl border border-white/15 text-center space-y-2">
            <p className="text-sm text-slate-300">Koi matching template nahi mila — search clear karein ya Gemini AI se custom message banwayein!</p>
            {onAskGeminiForCustomTemplate && searchQuery.trim() && (
              <button
                type="button"
                onClick={() =>
                  onAskGeminiForCustomTemplate(
                    `Write a ready-to-copy WhatsApp message for a college student about: ${searchQuery.trim()}`
                  )
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                🤖 Generate WhatsApp Message via Gemini
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
