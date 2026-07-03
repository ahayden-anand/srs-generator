import React from "react";
import { PresetProject } from "../types";
import { Sparkles, ShoppingBag, HeartPulse, CreditCard, ShieldCheck } from "lucide-react";

interface PresetProjectsProps {
  onSelect: (preset: PresetProject) => void;
}

const PRESET_PROJECTS: PresetProject[] = [
  {
    name: "MedConnect Portal",
    platform: "Cross-Platform",
    industry: "Healthcare & Telehealth",
    techPreferences: "React Native, Node.js, PostgreSQL, Firebase Auth",
    description: "A secure patient-doctor communication portal that allows real-time video consultations, prescription management, automated appointment booking, and encrypted medical record sharing. It must comply with HIPAA security requirements.",
    additionalNotes: "Integrate with Twilio for video calling, send automated SMS reminders, and include a simple rating system for practitioners.",
  },
  {
    name: "FinFlow SaaS Analytics",
    platform: "Web",
    industry: "Fintech & SaaS",
    techPreferences: "Next.js, TailwindCSS, Express, MongoDB, Stripe, Recharts",
    description: "An AI-powered subscription intelligence dashboard for SaaS companies. It integrates with payment processors to aggregate transaction records, calculate real-time MRR/ARR, churn rates, customer lifetime value, and perform predictive forecasting.",
    additionalNotes: "Requires OAuth-based connection to Stripe, multi-currency conversions, and an interactive chart dashboard utilizing Recharts.",
  },
  {
    name: "ArtisanCraft Marketplace",
    platform: "Mobile",
    industry: "E-commerce",
    techPreferences: "Flutter, Go backend, PostgreSQL, Supabase, Cloudinary",
    description: "A localized mobile e-commerce application connecting local craftsmen with custom furniture and artwork buyers. It supports visual search, custom commissioning agreements with escrow billing, shipment tracking, and social reviews.",
    additionalNotes: "Must have an advanced geographic search (find craftsmen within 50 miles) and high-quality image galleries with upload compression.",
  },
  {
    name: "EduSphere LMS Platform",
    platform: "Web",
    industry: "Edtech & E-Learning",
    techPreferences: "React (Vite), Express.js, Cloud SQL PostgreSQL, Redis",
    description: "A micro-learning management system designed for corporative training. It features modular video courses, interactive quizzes with auto-grading, personalized learning paths, and progress dashboards for managers.",
    additionalNotes: "Include automated generation of PDF course completion certificates and support offline caching for learning content.",
  }
];

export const PresetProjects: React.FC<PresetProjectsProps> = ({ onSelect }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-blue-600" />
        <span>SELECT TEMPLATE SPECIFICATION</span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {PRESET_PROJECTS.map((preset) => {
          const Icon = getIconForIndustry(preset.industry);
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => onSelect(preset)}
              className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3.5 text-left transition-all hover:border-blue-500 hover:shadow-sm active:bg-slate-50"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-blue-50 text-blue-600">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="truncate font-semibold text-slate-800 text-sm">{preset.name}</h4>
                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 uppercase tracking-tight">
                    {preset.platform}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] font-medium text-blue-600 uppercase tracking-wider">{preset.industry}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {preset.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

function getIconForIndustry(industry: string) {
  if (industry.includes("Healthcare")) return HeartPulse;
  if (industry.includes("Fintech")) return CreditCard;
  if (industry.includes("E-commerce")) return ShoppingBag;
  return ShieldCheck;
}
