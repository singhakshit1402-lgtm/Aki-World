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
    title: 'ERP Attendance Not Showing Correctly (Discrepancy)',
    badge: 'Most Used',
    useCase: 'When you attended classes or punched biometric but ERP marks you absent',
    body: `Respected {{MENTOR}} Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, Adm No: {{ADM}}, Section {{SECTION}}, Group {{GROUP}}). My attendance for {{SUBJECT}} / overall record is not showing accurately on the ERP portal, even though I attended all scheduled classes on {{DATE}}.\n\nKindly verify the attendance register/records and rectify it on the ERP at your earliest convenience. I can share screenshots or proof if needed.\n\nThank you,\n{{NAME}}\n{{ADM}} ({{SECTION}})`,
  },
  {
    id: 'exam-improper-dress-apology',
    category: 'Mentor & ERP',
    title: 'Exam Dress Code / Proper Uniform Apology & Permission Application',
    badge: '#2 Exam App',
    useCase: 'When appearing for an exam/test without proper college uniform or exam dress code',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}}, a student of B.Tech 1st Year, Section {{SECTION}} (Roll No: {{ROLL}}, Admission No: {{ADM}}). I sincerely apologize for not being in proper college uniform/dress code during today's {{SUBJECT}} examination on {{DATE}} due to an unavoidable reason ({{CUSTOM}}).\n\nKindly forgive this lapse for today and grant me permission to appear in the examination. I assure you that I will strictly follow the proper uniform and dress code rules in all upcoming examinations.\n\nThanking you,\n{{NAME}}\nRoll No: {{ROLL}} | Adm No: {{ADM}} ({{SECTION}})`,
  },
  {
    id: 'biometric-absent-fix',
    category: 'Mentor & ERP',
    title: 'Marked Absent Despite Biometric / Class Presence',
    badge: 'Urgent',
    useCase: 'When you punched biometric or answered roll call but still appear absent',
    body: `Good Morning Sir/Ma'am,\n\nThis is {{NAME}} ({{ADM}}, Roll No: {{ROLL}}, {{SECTION}}). I attended the {{SUBJECT}} lecture and marked my presence on {{DATE}}, yet the ERP portal reflects an absence for that session.\n\nCould you please cross-check the attendance sheet for {{DATE}} and update it accordingly?\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'mentor-medical-duty-leave',
    category: 'Mentor & ERP',
    title: 'Medical Leave & Prescription Attendance Consideration',
    badge: 'Medical',
    useCase: 'Sending doctor prescription/medical slip to your mentor for attendance relief',
    body: `Respected {{MENTOR}} Sir/Ma'am,\n\nI am your mentee {{NAME}} (Adm No: {{ADM}}, Roll No: {{ROLL}}, Section {{SECTION}}). Due to sudden illness/medical reasons, I was unable to attend college on {{DATE}}.\n\nI am attaching my medical prescription and fitness documents for your reference. Kindly consider my medical leave for attendance eligibility.\n\nThank you for your understanding and support,\n{{NAME}} ({{ADM}})`,
  },
  {
    id: 'event-hackathon-duty-leave',
    category: 'Mentor & ERP',
    title: 'Hackathon / College Event Official Duty (OD) Leave',
    badge: 'OD Request',
    useCase: 'Requesting Official Duty attendance for technical events, clubs, or hackathons',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, Adm No: {{ADM}}, {{SECTION}}). I will be representing/participating in {{CUSTOM}} on {{DATE}}.\n\nKindly grant me Official Duty (OD) leave for the missed lectures on that date. My event registration/approval slip is attached below.\n\nWarm regards,\n{{NAME}}`,
  },
  {
    id: 'low-attendance-warning-reply',
    category: 'Mentor & ERP',
    title: 'Low Attendance Warning Reply (< 75% Assurance)',
    badge: 'Polite',
    useCase: 'Responding professionally to a mentor warning regarding low attendance',
    body: `Respected {{MENTOR}} Sir/Ma'am,\n\nThank you for bringing my attendance status to my attention. I am {{NAME}} ({{ADM}}, {{SECTION}}). Due to unavoidable personal/health reasons, I missed a few recent lectures, but I assure you that I will attend classes regularly moving forward and bring my attendance above the 75% requirement.\n\nThank you for your guidance.\n\nSincerely,\n{{NAME}} (Roll No: {{ROLL}})`,
  },
  {
    id: 'mentor-meeting-slot',
    category: 'Mentor & ERP',
    title: 'Mentor-Mentee Meeting & ERP Form Verification',
    badge: 'Routine',
    useCase: 'Asking your mentor for a cabin slot to verify or sign mentoring records',
    body: `Good Afternoon {{MENTOR}} Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, {{ADM}}, {{SECTION}}). I have updated my mentor-mentee form details on the ERP portal. Could you please let me know a convenient time today or tomorrow when I can visit your cabin for verification and signature?\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'faculty-mt-marks-check',
    category: 'Faculty & Labs',
    title: 'MT-1 / MT-2 Answer Sheet & Marks Re-check Request',
    badge: 'Exams',
    useCase: 'Politely requesting answer script review or totaling correction',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, Adm No: {{ADM}}, {{SECTION}}). After reviewing my {{SUBJECT}} Mid-Term answer sheet, I noticed a minor discrepancy in the mark totaling / evaluation of one question.\n\nMay I visit your cabin during the break or a free lecture today for a quick 2-minute review?\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'faculty-assignment-extension',
    category: 'Faculty & Labs',
    title: 'Assignment / Lab File Deadline Extension Request',
    badge: 'Polite',
    useCase: 'Requesting a short 1-day extension on an assignment or practical file',
    body: `Respected Sir/Ma'am,\n\nThis is {{NAME}} (Roll No: {{ROLL}}, {{SECTION}}, Group {{GROUP}}). My {{SUBJECT}} assignment/lab record is nearly finished, but due to a genuine technical issue I need a brief extension to finalize formatting.\n\nKindly allow me to submit it by tomorrow morning. I appreciate your consideration.\n\nRegards,\n{{NAME}} ({{ADM}})`,
  },
  {
    id: 'faculty-doubt-cabin',
    category: 'Faculty & Labs',
    title: 'Subject Doubt Clearing — Cabin Appointment Request',
    badge: 'Study',
    useCase: 'Asking faculty for 5 minutes in their cabin to clear a concept or numerical',
    body: `Good Afternoon Sir/Ma'am,\n\nI am {{NAME}} from {{SECTION}} (Roll No: {{ROLL}}). I have a conceptual doubt regarding {{CUSTOM}} in {{SUBJECT}}.\n\nCould you please let me know when you will be free in your cabin today so I can get it clarified?\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'faculty-late-entry-apology',
    category: 'Faculty & Labs',
    title: '8:50 AM / Transit Delay Late Entry Notice',
    badge: 'Quick',
    useCase: 'Informing faculty politely before arriving a few minutes late due to transit',
    body: `Good Morning Sir/Ma'am,\n\nI am {{NAME}} (Roll No: {{ROLL}}, {{SECTION}}). Due to heavy traffic/transit delay this morning, I am running about 5–10 minutes late for the {{SUBJECT}} lecture. I kindly request permission to join the class once I arrive.\n\nApologies for the inconvenience.\n{{NAME}}`,
  },
  {
    id: 'faculty-viva-prep-syllabus',
    category: 'Faculty & Labs',
    title: 'Practical / Internal Assessment Syllabus Confirmation',
    badge: 'Practical',
    useCase: 'Confirming final lab experiments, viva syllabus, and index format',
    body: `Respected Sir/Ma'am,\n\nThis is {{NAME}} ({{SECTION}}, Group {{GROUP}}, Roll No: {{ROLL}}). Could you kindly confirm the final list of experiments and units to prepare for the upcoming {{SUBJECT}} lab viva and internal assessment so our group prepares accurately?\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'hod-bonafide-noc',
    category: 'HOD & Office',
    title: 'Bonafide Certificate / Internship NOC Request',
    badge: 'Official',
    useCase: 'Requesting procedure/approval for Bonafide Certificate or Internship NOC',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}}, a B.Tech 1st Year student in Section {{SECTION}} (Admission No: {{ADM}}, Roll No: {{ROLL}}). I require a College Bonafide Certificate / NOC for {{CUSTOM}}.\n\nKindly guide me on the application procedure and any supporting documents required.\n\nThanking you,\n{{NAME}} ({{ADM}})`,
  },
  {
    id: 'section-timetable-issue',
    category: 'HOD & Office',
    title: 'ERP Batch / Lab Group (G1/G2) Mismatch Correction',
    badge: 'ERP Fix',
    useCase: 'When your assigned lab group or section displays incorrectly on ERP',
    body: `Respected Sir/Ma'am,\n\nMy name is {{NAME}} (Adm No: {{ADM}}, Section {{SECTION}}). My official lab group is {{GROUP}}, however an incorrect batch/group is currently mapped on the ERP portal, causing attendance conflicts.\n\nKindly assist in updating my correct group on the ERP system.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'urgent-home-leave',
    category: 'HOD & Office',
    title: 'Urgent Family / Emergency Leave Intimation',
    badge: 'Leave',
    useCase: 'Notifying department/mentor when an unavoidable family emergency arises',
    body: `Respected Sir/Ma'am,\n\nI am {{NAME}} (Adm No: {{ADM}}, Roll No: {{ROLL}}, {{SECTION}}). Due to an urgent family commitment, I will need to take leave on {{DATE}}. I will catch up on all missed lectures, notes, and assignments immediately upon my return.\n\nKindly approve my leave request.\n\nSincerely,\n{{NAME}}`,
  },
  {
    id: 'hostel-room-repair',
    category: 'Hostel & Outpass',
    title: 'Hostel Room Maintenance Request (Wi-Fi / Electrical / Water)',
    badge: 'Warden',
    useCase: 'Reporting Wi-Fi, electrical, or plumbing repair to the hostel warden/supervisor',
    body: `Respected Warden Sir/Ma'am,\n\nI am {{NAME}} (Adm No: {{ADM}}, Room/Block: {{CUSTOM}}). Since {{DATE}}, we have been facing an electrical/Wi-Fi/maintenance issue in our hostel room, which is affecting our study schedule.\n\nKindly arrange for the maintenance staff to inspect and resolve it today.\n\nThank you,\n{{NAME}}`,
  },
  {
    id: 'hostel-outpass-permission',
    category: 'Hostel & Outpass',
    title: 'Weekend Home / Day Outpass Approval Request',
    badge: 'Outpass',
    useCase: 'Requesting quick approval of an applied hostel outpass',
    body: `Respected Warden Sir/Ma'am,\n\nI am {{NAME}} (Adm No: {{ADM}}, {{SECTION}}). I have submitted a day/home outpass request on the ERP portal for {{DATE}}, and parent confirmation has been completed.\n\nKindly approve my outpass request on the portal.\n\nRegards,\n{{NAME}}`,
  },
  {
    id: 'notes-pyq-classmate',
    category: 'Classmates & CR',
    title: 'Request Class Notes / Solved PDFs From a Classmate',
    badge: 'Friendly',
    useCase: 'Asking a friend or classmate for today’s board notes or PPT slides',
    body: `Hey, could you please share clear photos or the PDF notes from today's {{SUBJECT}} lecture ({{DATE}})? I missed a small portion of the class and want to catch up before tomorrow's session. Thanks in advance! — {{NAME}}`,
  },
  {
    id: 'cr-erp-bulk-issue',
    category: 'Classmates & CR',
    title: 'Inform CR About Section-Wide ERP / Room Update',
    badge: 'CR Ping',
    useCase: 'Flagging missing section attendance or timetable updates to your Class Representative',
    body: `Hi CR, this is {{NAME}} (Roll No: {{ROLL}}, {{SECTION}}, {{GROUP}}). The attendance for our {{SUBJECT}} lecture on {{DATE}} hasn't updated on ERP yet (or there appears to be a room/schedule mismatch). Could you please confirm with faculty and drop an update in our section group? Thanks!`,
  },
  {
    id: 'hackathon-team-pitch',
    category: 'Classmates & CR',
    title: 'Hackathon / SIH Team Collaboration Pitch',
    badge: 'Tech',
    useCase: 'Reaching out to seniors or peers to join or form a hackathon team',
    body: `Hi! I'm {{NAME}} from {{SECTION}} (Roll No: {{ROLL}}). I'm working on C++, Web Development, and UI/UX, and I'm looking to team up for the upcoming {{CUSTOM}} hackathon. If your team has an open slot or you'd like to collaborate, let's connect and build something impactful!`,
  },
];

const CATEGORIES = ['All', 'Mentor & ERP', 'Faculty & Labs', 'HOD & Office', 'Hostel & Outpass', 'Classmates & CR'] as const;

export default function WhatsAppMessagesStudio({
  currentUser,
  onBackToOverview,
  onAskGeminiForCustomTemplate,
  onActivity,
}: {
  currentUser: StudentProfileLite | null;
  onBackToOverview: () => void;
  onAskGeminiForCustomTemplate?: (prompt: string) => void;
  onActivity?: (feature: string, what: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoFillDetails, setAutoFillDetails] = useState(true);
  const [subjectField, setSubjectField] = useState('Applied Physics / C++');
  const [mentorField, setMentorField] = useState('Mentor');
  const [dateField, setDateField] = useState('today (05 Dec)');
  const [customField, setCustomField] = useState('Tech Event / Room 214');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const renderTemplateText = useMemo(() => {
    const uName = autoFillDetails ? currentUser?.name || '[Your Name]' : '[Your Name]';
    const uAdm = autoFillDetails ? currentUser?.admissionNo || '[Admission No]' : '[Admission No]';
    const uRoll =
      autoFillDetails &&
      currentUser?.rollNo !== undefined &&
      currentUser?.rollNo !== '' &&
      String(currentUser.rollNo) !== '0'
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
    const tplTitle = WHATSAPP_TEMPLATES.find((t) => t.id === id)?.title || id;
    onActivity?.('Template Copy', `Copied: ${tplTitle}`);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center w-full">
      <div className="w-full max-w-5xl laptop-campus-content-back space-y-5 animate-in fade-in duration-200 pb-14">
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
                1-Click English Templates for Mentor, ERP Attendance Fix, Faculty, HOD, Hostel &amp; CR ({WHATSAPP_TEMPLATES.length} ready templates)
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
                placeholder="e.g. 05 Dec / today"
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
                  onClick={() => {
                    setSelectedCategory(cat);
                    onActivity?.('Category Filter', `Viewing ${cat} templates`);
                  }}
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
                          `Rewrite this WhatsApp message politely in clear professional English for my situation (${tpl.title}):\n${finalBody}`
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
            <p className="text-sm text-slate-300">No matching template found — clear your search or let Gemini AI write a custom English WhatsApp message!</p>
            {onAskGeminiForCustomTemplate && searchQuery.trim() && (
              <button
                type="button"
                onClick={() =>
                  onAskGeminiForCustomTemplate(
                    `Write a polite, ready-to-copy English WhatsApp message for a college student about: ${searchQuery.trim()}`
                  )
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                🤖 Generate English WhatsApp Message via Gemini
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
