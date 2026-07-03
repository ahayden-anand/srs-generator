export type PlatformType = "Web" | "Mobile" | "Desktop" | "Cross-Platform";

export interface SrsProjectInput {
  projectName: string;
  projectDescription: string;
  platform: PlatformType;
  industry: string;
  techPreferences: string;
  additionalNotes: string;
}

export interface SavedSrsDocument {
  id: string;
  projectName: string;
  projectDescription: string;
  platform: PlatformType;
  industry: string;
  techPreferences: string;
  additionalNotes: string;
  markdownContent: string;
  createdAt: string;
}

export interface PresetProject {
  name: string;
  description: string;
  platform: PlatformType;
  industry: string;
  techPreferences: string;
  additionalNotes: string;
}
