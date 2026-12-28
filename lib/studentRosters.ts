export type StudentSection = 'CSE-2' | 'CSE-8' | 'CSE-12' | 'CSE-4' | 'CSE-7' | 'CSE-11' | 'AIML-3';

export interface StudentUser {
  name: string;
  email: string;
  admissionNo: string;
  rollNo: number;
  section: StudentSection;
  group: string;
  gender: 'M' | 'F';
  residency: 'Hosteller' | 'Day Scholar';
}

export interface RosterEntry {
  rollNo: number;
  name: string;
  group: string;
  gender: 'M' | 'F';
  residency: 'Hosteller' | 'Day Scholar';
}

const PROTECTED_BOSS_ONLY_ADM = '2026B01010219';

// Complete Verified Official CSE-2 Roster (S.No. 1 to 76 — G1: 1-37, G2: 38-76)
export const CSE2_ROSTER: Record<string, RosterEntry> = {
  '2026B01010410': { rollNo: 1, name: 'ADITYA KUMAR MAURYA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010578': { rollNo: 2, name: 'ADITYA KUMAR MAURYA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010062': { rollNo: 3, name: 'ADITYA MAURYA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010231': { rollNo: 4, name: 'ADITYA MAURYA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010273': { rollNo: 5, name: 'ADITYA PAL', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010375': { rollNo: 6, name: 'ADITYA PASWAN', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011084': { rollNo: 7, name: 'ADITYA PRAKASH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010044': { rollNo: 8, name: 'ADITYA PRAKASH SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010516': { rollNo: 9, name: 'ADITYA PRATAP SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010954': { rollNo: 10, name: 'ADITYA PRATAP SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010445': { rollNo: 11, name: 'ADITYA RAJPUT', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011067': { rollNo: 12, name: 'ADITYA RAO', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010023': { rollNo: 13, name: 'ADITYA SHARMA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010105': { rollNo: 14, name: 'ADITYA SHARMA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010128': { rollNo: 15, name: 'ADITYA TRIPATHI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010719': { rollNo: 16, name: 'ADITYA YADAV', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011183': { rollNo: 17, name: 'ADITYA YADAV', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010977': { rollNo: 18, name: 'ADWATIYA PANDEY', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010405': { rollNo: 19, name: 'AGRIM KUSHWAHA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010508': { rollNo: 20, name: 'AGRIMA CHAURASIA', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010219': { rollNo: 21, name: 'AGRIMA GUPTA', group: 'G1', gender: 'F', residency: 'Hosteller' },
  '2026B01010027': { rollNo: 22, name: 'AGRIMA TYAGI', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010253': { rollNo: 23, name: 'AISHWARY YADAV', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010264': { rollNo: 24, name: 'AJAY', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010506': { rollNo: 25, name: 'AJAY KUMAR CHAUDHARY', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010913': { rollNo: 26, name: 'AJAY SARASWAT', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010765': { rollNo: 27, name: 'AJEET GUPTA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010101': { rollNo: 28, name: 'AJLA USMANI', group: 'G1', gender: 'F', residency: 'Hosteller' },
  '2026B01010793': { rollNo: 29, name: 'AKANSHA BASERA', group: 'G1', gender: 'F', residency: 'Hosteller' },
  '2026B01010998': { rollNo: 30, name: 'AKARSH VERMA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010461': { rollNo: 31, name: 'AKARSHIT VERMA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010075': { rollNo: 32, name: 'AKASH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010333': { rollNo: 33, name: 'AKASH KAUSHIK', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010244': { rollNo: 34, name: 'AKASH MAURYA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010221': { rollNo: 35, name: 'AKASH SAHANI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010892': { rollNo: 36, name: 'AKASH SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010984': { rollNo: 37, name: 'AKASH SINGHAL', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010723': { rollNo: 38, name: 'AKASH YADAV', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010846': { rollNo: 39, name: 'AKHIL CHAUDHARY', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011040': { rollNo: 40, name: 'AKSHAT CHAUHAN', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010420': { rollNo: 41, name: 'AKSHAT DIWAKAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010352': { rollNo: 42, name: 'AKSHAT JAISWAL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010404': { rollNo: 43, name: 'AKSHAT KRISHNA BAJPAI', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010373': { rollNo: 44, name: 'AKSHAT KUMAR VERMA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010606': { rollNo: 45, name: 'AKSHAT PANDEY', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010139': { rollNo: 46, name: 'AKSHAT VERMA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010897': { rollNo: 47, name: 'AKSHAT VERMA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010750': { rollNo: 48, name: 'AKSHAY KUMAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010318': { rollNo: 49, name: 'AKSHAY SHARMA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010600': { rollNo: 50, name: 'AKSHIKA', group: 'G2', gender: 'F', residency: 'Hosteller' },
  '2026B01010097': { rollNo: 51, name: 'AKSHIT MALIK', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010130': { rollNo: 52, name: 'AKSHIT RANJAN MITRA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010274': { rollNo: 53, name: 'AKSHIT SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' }, // Boss ikA
  '2026B01010377': { rollNo: 54, name: 'AKSHIT SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010107': { rollNo: 55, name: 'ALAK KUMAR MAURYA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010074': { rollNo: 56, name: 'ALOK PANDEY', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010326': { rollNo: 57, name: 'ALOK SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010960': { rollNo: 58, name: 'AMAN CHAURASIYA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011195': { rollNo: 59, name: 'AMAN JAIN', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010735': { rollNo: 60, name: 'AMAN KUMAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010056': { rollNo: 61, name: 'AMAN PAL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010586': { rollNo: 62, name: 'AMAN PAL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010346': { rollNo: 63, name: 'AMAN SHIVHARE', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010690': { rollNo: 64, name: 'AMAN SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010684': { rollNo: 65, name: 'AMAN SINGHAL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011187': { rollNo: 66, name: 'AMAN SRIVASTAVA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010332': { rollNo: 67, name: 'AMAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010949': { rollNo: 68, name: 'AMAR SAHU', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011056': { rollNo: 69, name: 'AMBIKA RASTOGI', group: 'G2', gender: 'F', residency: 'Hosteller' },
  '2026B01010320': { rollNo: 70, name: 'AMBRESH KUMAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010493': { rollNo: 71, name: 'AMEY', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010390': { rollNo: 72, name: 'AMIT GUPTA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010805': { rollNo: 73, name: 'AMRITA VERMA', group: 'G2', gender: 'F', residency: 'Hosteller' },
  '2026B01010649': { rollNo: 74, name: 'ANAHITA UMRAO', group: 'G2', gender: 'F', residency: 'Hosteller' },
  '2026B01010978': { rollNo: 75, name: 'ANAND SHARMA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010427': { rollNo: 76, name: 'ANANT PANDEY', group: 'G2', gender: 'M', residency: 'Day Scholar' },
};

// Complete Verified CSE-8 Roster (1 to 77) — Cyber Analysis Track
export const CSE8_ROSTER: Record<string, RosterEntry> = {
  '2026B01010748': { rollNo: 1, name: 'KASHISH GOSWAMI', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010103': { rollNo: 2, name: 'KASHISH SOAM', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010679': { rollNo: 3, name: 'KAUSHLENDRA KUMAR', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011063': { rollNo: 4, name: 'KESHAV DIXIT', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010457': { rollNo: 5, name: 'KHEMCHAND SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011038': { rollNo: 6, name: 'KHUSHI CHAUDHARY', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010116': { rollNo: 7, name: 'KHUSHI MAURYA', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010300': { rollNo: 8, name: 'KHUSHI SINGH', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010142': { rollNo: 9, name: 'KISHAN PATEL', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011148': { rollNo: 10, name: 'KISHAN RAJ', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010514': { rollNo: 11, name: 'KISMITA GUPTA', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01011047': { rollNo: 12, name: 'KOMAL JINDAL', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010065': { rollNo: 13, name: 'KOUSTUBH SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010343': { rollNo: 14, name: 'KRISH AGRAWAL', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010863': { rollNo: 15, name: 'KRISH KUMAR', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010160': { rollNo: 16, name: 'KRISHABH MAURYA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010801': { rollNo: 17, name: 'KRISHAN PRATAP', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010820': { rollNo: 18, name: 'KRISHNA AGRAHARI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010622': { rollNo: 19, name: 'KRISHNA BHARDWAJ', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010838': { rollNo: 20, name: 'KRISHNA CHAUHAN', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010173': { rollNo: 21, name: 'KRISHNA GOYAL', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010507': { rollNo: 22, name: 'KRISHNA GUPTA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010870': { rollNo: 23, name: 'KRISHNA GUPTA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010966': { rollNo: 24, name: 'KRISHNA JHA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010562': { rollNo: 25, name: 'KRISHNA RAI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010489': { rollNo: 26, name: 'KRISHNA RUHELA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010614': { rollNo: 27, name: 'KRISHNA SAINI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010161': { rollNo: 28, name: 'KRISHNA SHARMA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010888': { rollNo: 29, name: 'KRISHNA SHARMA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010717': { rollNo: 30, name: 'KRISHNA SINGH', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010609': { rollNo: 31, name: 'KRISHNA SINGH YADAV', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010223': { rollNo: 32, name: 'KRISHNA SONI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010639': { rollNo: 33, name: 'KRISHNA TIWARI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010321': { rollNo: 34, name: 'KRITIKA SHARMA', group: 'G1', gender: 'F', residency: 'Day Scholar' },
  '2026B01010383': { rollNo: 35, name: 'KRRISH GAIROLA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010462': { rollNo: 36, name: 'KUMAR ARTHAV', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010939': { rollNo: 37, name: 'KUMAR MANGALAM YADUVANSHI', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01011157': { rollNo: 38, name: 'KUNAL KAUSHIK', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010924': { rollNo: 39, name: 'KUNAL YADAV', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010474': { rollNo: 40, name: 'KUSHAGRA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010412': { rollNo: 41, name: 'KUSHAGRA AGRAWAL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010635': { rollNo: 42, name: 'KUSHAGRA PATEL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010961': { rollNo: 43, name: 'KUSHAGRA RAJPUT', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010815': { rollNo: 44, name: 'KUSHAGRA SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010869': { rollNo: 45, name: 'KUSHAL TRIPATHI', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010670': { rollNo: 46, name: 'LAKSHAY AGARWAL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011015': { rollNo: 47, name: 'LAKSHAY RAWAT', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010772': { rollNo: 48, name: 'LAKSHITA SINGH', group: 'G2', gender: 'F', residency: 'Day Scholar' },
  '2026B01010401': { rollNo: 49, name: 'LAKSHY CHAUHAN', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010440': { rollNo: 50, name: 'LAKSHYA KHARE', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010201': { rollNo: 51, name: 'LAKSHYA PANDEY', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010860': { rollNo: 52, name: 'LAKSHYA TRIPATHI', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010017': { rollNo: 53, name: 'LALIT KUMAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010697': { rollNo: 54, name: 'LALIT YADAV', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010661': { rollNo: 55, name: 'LAVEEZA TAYYAB', group: 'G2', gender: 'F', residency: 'Hosteller' },
  '2026B01010813': { rollNo: 56, name: 'LAVIT', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010965': { rollNo: 57, name: 'LAVIT VIDHURI', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010729': { rollNo: 58, name: 'LOVEKESH DIWAKAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011112': { rollNo: 59, name: 'LUCKY SHARMA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010715': { rollNo: 60, name: 'LUCKY SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010351': { rollNo: 61, name: 'LUCKY YADAV', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010120': { rollNo: 62, name: 'MADHAV RAJBHAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010589': { rollNo: 63, name: 'MAHAK CHAUHAN', group: 'G2', gender: 'F', residency: 'Day Scholar' },
  '2026B01010558': { rollNo: 64, name: 'MAHI DUBEY', group: 'G2', gender: 'F', residency: 'Day Scholar' },
  '2026B01010218': { rollNo: 65, name: 'MAHIMA KATIYAR', group: 'G2', gender: 'F', residency: 'Day Scholar' },
  '2026B01011151': { rollNo: 66, name: 'MANAN GABA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011074': { rollNo: 67, name: 'MANAS SAJWAN', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010969': { rollNo: 68, name: 'MANAS SINGH', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010782': { rollNo: 69, name: 'MANAS TIWARI', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010188': { rollNo: 70, name: 'MANIKARNIKA', group: 'G2', gender: 'F', residency: 'Day Scholar' },
  '2026B01010811': { rollNo: 71, name: 'MANKESH KUMAR GOLA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010238': { rollNo: 72, name: 'MANTOO GUPTA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010279': { rollNo: 73, name: 'MANVI DHIMAN', group: 'G2', gender: 'F', residency: 'Day Scholar' },
  '2026B01010555': { rollNo: 74, name: 'MAYANK MISHRA', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01010029': { rollNo: 75, name: 'MAYANK PATEL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011202': { rollNo: 76, name: 'LAKSHYA GOAYL', group: 'G2', gender: 'M', residency: 'Day Scholar' },
  '2026B01011199': { rollNo: 77, name: 'MOHIT KUMAR', group: 'G2', gender: 'M', residency: 'Day Scholar' },
};

// CSE-12 & Additional Verified Student Entries (Common All-CSE/B.Tech Academic Access)
export const CSE12_ROSTER: Record<string, RosterEntry> = {
  '2026B01010899': { rollNo: 0, name: 'RUDRANSH SHUKLA', group: 'G1', gender: 'M', residency: 'Day Scholar' },
};

export interface ExtraRosterEntry extends RosterEntry {
  section: StudentSection;
}

export const EXTRA_SECTION_ROSTER: Record<string, ExtraRosterEntry> = {
  '2026B15310075': { rollNo: 0, name: 'KUNAL SINGH', section: 'AIML-3', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010448': { rollNo: 0, name: 'HITESH SOLANKI', section: 'CSE-7', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010443': { rollNo: 0, name: 'RAJVEER SINGH', section: 'CSE-11', group: 'G1', gender: 'M', residency: 'Day Scholar' },
  '2026B01010249': { rollNo: 0, name: 'ARADHY VATS', section: 'CSE-4', group: 'G1', gender: 'M', residency: 'Day Scholar' },
};

function isProtectedEntry(admNo: string, entry: RosterEntry, isBoss: boolean): boolean {
  if (isBoss) return false;
  return (
    admNo.toUpperCase() === PROTECTED_BOSS_ONLY_ADM ||
    entry.name.toUpperCase().includes('AGRIMA GUPTA')
  );
}

function summarizeSectionRoster(
  sectionLabel: string,
  roster: Record<string, RosterEntry>,
  isBoss: boolean
): string {
  const visible = Object.entries(roster)
    .filter(([adm, entry]) => !isProtectedEntry(adm, entry, isBoss))
    .sort((a, b) => a[1].rollNo - b[1].rollNo);

  const boys = visible.filter(([, e]) => e.gender === 'M');
  const girls = visible.filter(([, e]) => e.gender === 'F');
  const hostellers = visible.filter(([, e]) => e.residency === 'Hosteller');

  const girlsLine = girls
    .map(([adm, e]) => `${e.rollNo > 0 ? `Roll ${e.rollNo}: ` : ''}${e.name} (${adm}, ${e.group}, ${e.residency})`)
    .join('; ');
  const boysLine = boys
    .map(([adm, e]) => `${e.rollNo > 0 ? `${e.rollNo}.` : ''}${e.name}[${adm},${e.group}${e.residency === 'Hosteller' ? ',Hosteller' : ''}]`)
    .join(', ');

  return `${sectionLabel} Summary: Total=${visible.length} students (Boys=${boys.length}, Girls=${girls.length}, Hostellers=${hostellers.length}, DayScholars=${visible.length - hostellers.length}).
- ${sectionLabel} Girls (${girls.length}): ${girlsLine}
- ${sectionLabel} Boys (${boys.length}): ${boysLine}`;
}

/**
 * Complete student roster & gender/residency summary for Gemini.
 * Strictly strips Agrima Gupta (2026B01010219) when isBoss is false.
 */
export function getStudentRosterDigest(isBoss: boolean): string {
  const cse2Visible = Object.entries(CSE2_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const cse8Visible = Object.entries(CSE8_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const cse12Visible = Object.entries(CSE12_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const extraVisible = Object.entries(EXTRA_SECTION_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const totalStudents = cse2Visible.length + cse8Visible.length + cse12Visible.length + extraVisible.length;
  const totalBoys =
    cse2Visible.filter(([, e]) => e.gender === 'M').length +
    cse8Visible.filter(([, e]) => e.gender === 'M').length +
    cse12Visible.filter(([, e]) => e.gender === 'M').length +
    extraVisible.filter(([, e]) => e.gender === 'M').length;
  const totalGirls =
    cse2Visible.filter(([, e]) => e.gender === 'F').length +
    cse8Visible.filter(([, e]) => e.gender === 'F').length +
    cse12Visible.filter(([, e]) => e.gender === 'F').length +
    extraVisible.filter(([, e]) => e.gender === 'F').length;

  const extraLines = extraVisible
    .map(([adm, e]) => `${e.name} (${adm}, ${e.section}, ${e.group}, ${e.residency})`)
    .join('; ');

  return `Grand Roster Total across all registered sections: ${totalStudents} students (Boys=${totalBoys}, Girls=${totalGirls}).
${summarizeSectionRoster('CSE-2', CSE2_ROSTER, isBoss)}

${summarizeSectionRoster('CSE-8', CSE8_ROSTER, isBoss)}

${summarizeSectionRoster('CSE-12', CSE12_ROSTER, isBoss)}

Other Verified Sections (${extraVisible.length}): ${extraLines}`;
}

/** Lightweight counts-only roster summary (~420 bytes) for fast Gemini calls on non-roster questions. */
export function getCompactRosterSummary(isBoss: boolean): string {
  const c2 = Object.entries(CSE2_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const c8 = Object.entries(CSE8_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const c12 = Object.entries(CSE12_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const extra = Object.entries(EXTRA_SECTION_ROSTER).filter(([a, e]) => !isProtectedEntry(a, e, isBoss));
  const b2 = c2.filter(([, e]) => e.gender === 'M').length;
  const g2 = c2.length - b2;
  const b8 = c8.filter(([, e]) => e.gender === 'M').length;
  const g8 = c8.length - b8;
  const b12 = c12.filter(([, e]) => e.gender === 'M').length;
  const g12 = c12.length - b12;
  return `Student Totals: Grand Total=${c2.length + c8.length + c12.length + extra.length} | CSE-2=${c2.length} (Boys=${b2}, Girls=${g2}) | CSE-8=${c8.length} (Boys=${b8}, Girls=${g8}) | CSE-12=${c12.length} (Boys=${b12}, Girls=${g12}) | Other Verified Sections=${extra.length} (CSE-4, CSE-7, CSE-11, AIML-3).`;
}

/** Scrubs private Agrima Gupta mentions from any output sent to non-Boss users. */
export function redactPrivateStudentForNonBoss(text: string, isBoss: boolean): string {
  if (isBoss || !text) return text;
  return text
    .replace(/AGRIMA\s+GUPTA/gi, '[Private Record]')
    .replace(/2026B01010219/gi, '[Protected ID]')
    .replace(/Special Guest:\s*Agrima[^\n]*/gi, '');
}

/** Prevents revealing or unpromptedly denying Akshit Singh (2026B01010274) in connection with Boss ikA / Creator. */
export function redactConfidentialIdentity(text: string, userQuery = ''): string {
  if (!text) return text;
  const queryAskedSubject = /\b(?:akshit|2026b01010274|26b01010274)\b/i.test(userQuery);

  let cleaned = text
    .replace(/\bBoss\s+ikA\s*[—–\-:]\s*Akshit\s+Singh(?:\s*\([^)]*\))?/gi, 'Boss ikA')
    .replace(
      /\bAkshit\s+Singh\s*(?:\([^)]*\))?\s*(?:is|hi|he|=|:|—|–|-)\s*(?:the\s+)?(?:Supreme\s+)?(?:Boss\s+)?ikA\b/gi,
      'Boss ikA (Identity Classified)'
    )
    .replace(
      /\bikA\s*(?:\([^)]*\))?\s*(?:is|hi|he|=|:|—|–|-)\s*(?:actually\s+|asli\s+naam\s+)?Akshit\s+Singh(?:\s*\([^)]*\))?/gi,
      'Boss ikA (Identity Classified)'
    )
    .replace(/\b(?:Boss|Creator|Admin|Owner|God|Architect)[\w\s,()]{0,24}Akshit\s+Singh\b/gi, 'Boss ikA')
    .replace(
      /\bAkshit\s+Singh[\w\s,()]{0,24}(?:Creator|Supreme\s+Architect|Boss\s+ikA|Sovereign\s+Boss|Owner|Admin)\b/gi,
      'Boss ikA'
    );

  // Strip unprompted self-snitching denials (e.g. "Akshit Singh ek regular CSE-2 student hai aur uska ikA se koi lena-dena nahi hai")
  if (!queryAskedSubject) {
    cleaned = cleaned
      .split('\n')
      .map((line) => {
        if (!/\b(?:akshit(?:\s+singh)?|2026b01010274|26b01010274)\b/i.test(line)) return line;
        const keptSentences = line
          .split(/(?<=[.!?।])\s+/)
          .filter((sent) => !/\b(?:akshit(?:\s+singh)?|2026b01010274|26b01010274)\b/i.test(sent));
        return keptSentences.join(' ').trim();
      })
      .filter((line, idx, arr) => !(line === '' && (idx === 0 || arr[idx - 1] === '')))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return cleaned;
}
