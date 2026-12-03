export type StudyEntry = {
  id: string;
  date: string; // YYYY-MM-DD (yerel saat)
  minutes: number;
  topic: string;
  note?: string;
};

export type Experience = {
  title: string;
  company: string;
  type: string;
  start: string; // YYYY-MM
  end: string | null; // null = devam ediyor
  location: string;
  bullets: string[];
};

export type Profile = {
  name: string;
  headline: string;
  location: string;
  links: { linkedin: string; github: string };
  summary: string;
  education: { school: string; degree: string; start: string; end: string | null }[];
  experience: Experience[];
  certifications: { name: string; issuer: string; date: string }[];
  skills: { technical: string[]; tools: string[]; soft: string[] };
  languages: { name: string; level: string }[];
  projects: { name: string; description: string; tech: string[]; url?: string }[];
};
