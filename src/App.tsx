import React, { useState, useEffect } from "react";
import { 
  Sparkles, FileText, ChevronRight, Layers, History, Trash2, 
  HelpCircle, Settings, Play, ArrowRight, Laptop, AlertCircle, 
  Database, Server, BookOpen, RefreshCw, RefreshCw as Spinner, ExternalLink
} from "lucide-react";
import { SrsProjectInput, SavedSrsDocument, PlatformType } from "./types";
import { MarkdownRenderer } from "./components/MarkdownRenderer";

export default function App() {
  // Inputs state
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [platform, setPlatform] = useState<PlatformType>("Web");
  const [industry, setIndustry] = useState("");
  const [techPreferences, setTechPreferences] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  // System states
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markdownContent, setMarkdownContent] = useState("");
  const [history, setHistory] = useState<SavedSrsDocument[]>([]);
  const [activeDocument, setActiveDocument] = useState<SavedSrsDocument | null>(null);
  const [progressStep, setProgressStep] = useState<string>("");
  const [progressValue, setProgressValue] = useState<number>(0);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("srs_history");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Error reading SRS history from localStorage:", e);
    }
  }, []);

  // Save history to localStorage
  const saveHistoryToStorage = (updatedHistory: SavedSrsDocument[]) => {
    try {
      localStorage.setItem("srs_history", JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
    } catch (e) {
      console.error("Error writing SRS history to localStorage:", e);
    }
  };

  // Generate SRS document
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !projectDescription.trim() || !platform) {
      setError("Project Name, Description, and Target Platform are required to draft a specification.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setMarkdownContent("");
    setActiveDocument(null);
    setProgressValue(10);
    setProgressStep("Initializing Business Analyst Engine...");

    const steps = [
      { step: "Establishing system boundaries and overview...", val: 20 },
      { step: "Analyzing user personas and core targets...", val: 30 },
      { step: "Defining functional requirement criteria (12-15 FRs)...", val: 40 },
      { step: "Mapping non-functional performance benchmarks...", val: 50 },
      { step: "Drafting agile user scenarios...", val: 60 },
      { step: "Architecting database entity tables...", val: 70 },
      { step: "Constructing full REST API endpoint specifications...", val: 80 },
      { step: "Aligning recommended framework tech stacks...", val: 90 },
      { step: "Mapping four-phase release milestones...", val: 95 },
      { step: "Designing future-ready enhancements...", val: 98 }
    ];

    let stepIndex = 0;
    const progressTimer = setInterval(() => {
      if (stepIndex < steps.length) {
        setProgressStep(steps[stepIndex].step);
        setProgressValue(steps[stepIndex].val);
        stepIndex++;
      } else {
        clearInterval(progressTimer);
      }
    }, 4000);

    try {
      const response = await fetch("/api/generate-srs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName,
          projectDescription,
          platform,
          industry,
          techPreferences,
          additionalNotes,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");

      if (!reader) {
        throw new Error("Streaming is not supported by your browser environment.");
      }

      let done = false;
      let accumulatedText = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          accumulatedText += chunk;
          setMarkdownContent(accumulatedText);
        }
      }

      clearInterval(progressTimer);
      setProgressValue(100);
      setProgressStep("Specification document successfully generated.");

      // Create a history item
      const newDoc: SavedSrsDocument = {
        id: crypto.randomUUID(),
        projectName,
        projectDescription,
        platform,
        industry: industry || "General SaaS",
        techPreferences: techPreferences || "Standard web stack",
        additionalNotes,
        markdownContent: accumulatedText,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " (" + new Date().toLocaleDateString() + ")",
      };

      const updatedHistory = [newDoc, ...history];
      saveHistoryToStorage(updatedHistory);
      setActiveDocument(newDoc);

    } catch (err: any) {
      clearInterval(progressTimer);
      console.error("SRS generation error:", err);
      setError(err.message || "An unexpected network error occurred while generating the document.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Load an item from history
  const handleLoadHistory = (doc: SavedSrsDocument) => {
    setActiveDocument(doc);
    setMarkdownContent(doc.markdownContent);
    setProjectName(doc.projectName);
    setProjectDescription(doc.projectDescription);
    setPlatform(doc.platform);
    setIndustry(doc.industry);
    setTechPreferences(doc.techPreferences);
    setAdditionalNotes(doc.additionalNotes);
    setError(null);
  };

  // Delete history item
  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((doc) => doc.id !== id);
    saveHistoryToStorage(updated);
    if (activeDocument?.id === id) {
      setActiveDocument(null);
      setMarkdownContent("");
    }
  };

  // Update Markdown after inline editing
  const handleUpdateMarkdown = (newMarkdown: string) => {
    setMarkdownContent(newMarkdown);
    if (activeDocument) {
      const updatedDoc = { ...activeDocument, markdownContent: newMarkdown };
      const updatedHistory = history.map((doc) => doc.id === activeDocument.id ? updatedDoc : doc);
      saveHistoryToStorage(updatedHistory);
      setActiveDocument(updatedDoc);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top Header Bar */}
      <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-6 border-b border-slate-700 shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-lg">A</div>
          <div>
            <span className="font-semibold tracking-tight text-base sm:text-lg">SRS Pro Analyst Studio</span>
            <p className="text-[10px] text-slate-400 -mt-1 hidden sm:block">Automated software requirements specifications</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-bold text-slate-400 tracking-wider uppercase">v2.4.1 Stable</div>
          
          {markdownContent && (
            <button 
              type="button"
              onClick={() => {
                const blob = new Blob([markdownContent], { type: "text/markdown" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${(projectName || "nexus-marketplace").toLowerCase().replace(/\s+/g, "-")}-srs.md`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-xs font-bold transition-colors shadow uppercase tracking-wide"
            >
              Export Markdown
            </button>
          )}

          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-200">
            JD
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE CONTENT */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          
          {/* SETUP CONTROL CENTER (5 cols) */}
          <aside className="space-y-6 lg:col-span-5 flex flex-col justify-start">
            
            {/* Project Indicator Panel */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Draft Project</h3>
              <p className="text-sm font-semibold text-slate-800 mt-1 truncate">
                {projectName || "New Specification Workspace"}
              </p>
            </div>

            {/* SPECIFICATION PARAMETERS FORM */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
              <div className="mb-4 border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Specification Parameters</h3>
                <p className="text-xs text-slate-500 mt-1">Define your software project's scope, industry, and requirements.</p>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {/* Project Name */}
                  <div className="space-y-1 sm:col-span-2">
                    <label htmlFor="projectName" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Name *</label>
                    <input
                      id="projectName"
                      type="text"
                      required
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="e.g. Nexus Marketplace, FinFlow Analytics"
                      className="w-full rounded border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  {/* Target Platform */}
                  <div className="space-y-1">
                    <label htmlFor="platform" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Platform *</label>
                    <select
                      id="platform"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as PlatformType)}
                      className="w-full rounded border border-slate-200 bg-slate-50/50 px-2 py-2 text-xs text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="Web">Web Application</option>
                      <option value="Mobile">Mobile App</option>
                      <option value="Desktop">Desktop Client</option>
                      <option value="Cross-Platform">Cross-Platform (SaaS)</option>
                    </select>
                  </div>

                  {/* Industry / Domain */}
                  <div className="space-y-1">
                    <label htmlFor="industry" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Industry Sector</label>
                    <input
                      id="industry"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. E-commerce, Healthcare"
                      className="w-full rounded border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Tech stack preferences */}
                <div className="space-y-1">
                  <label htmlFor="techPreferences" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tech Preferences</label>
                  <input
                    id="techPreferences"
                    type="text"
                    value={techPreferences}
                    onChange={(e) => setTechPreferences(e.target.value)}
                    placeholder="e.g. React, PostgreSQL, Stripe, Node.js"
                    className="w-full rounded border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Project Description */}
                <div className="space-y-1">
                  <label htmlFor="projectDescription" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Functional Overview *</label>
                  <textarea
                    id="projectDescription"
                    required
                    rows={4}
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Describe your software product's primary functionality, target audience, key pain points, and administrative workflows..."
                    className="w-full rounded border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Scope & Additional Notes */}
                <div className="space-y-1">
                  <label htmlFor="additionalNotes" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Special Compliance / Scope Notes</label>
                  <textarea
                    id="additionalNotes"
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="e.g. Requires OAuth2, compliance with HIPAA guidelines, custom geolocation queries..."
                    className="w-full rounded border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="flex gap-2 rounded border border-rose-100 bg-rose-50 p-3 text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Submission button */}
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full py-2 bg-slate-900 text-white rounded font-semibold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow disabled:opacity-75"
                >
                  {isGenerating ? (
                    <>
                      <Spinner className="h-4 w-4 animate-spin text-blue-500" />
                      <span className="uppercase tracking-wider text-xs">Generating Roadmap...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-blue-400" />
                      <span className="uppercase tracking-wider text-xs">Generate Specifications</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* DOCUMENT GENERATION HISTORY */}
            {history.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-1.5">
                    <History className="h-3.5 w-3.5 text-slate-400" />
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Specification History</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Are you sure you want to clear your specification history?")) {
                        saveHistoryToStorage([]);
                        setActiveDocument(null);
                        setMarkdownContent("");
                      }
                    }}
                    className="text-[9px] font-bold text-slate-400 hover:text-red-600 transition-colors uppercase tracking-wider"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {history.map((doc) => {
                    const isActive = activeDocument?.id === doc.id;
                    return (
                      <div
                        key={doc.id}
                        onClick={() => handleLoadHistory(doc)}
                        className={`group flex items-center justify-between rounded border p-2.5 text-left transition-all cursor-pointer ${
                          isActive 
                            ? "border-blue-500 bg-blue-50/30 text-blue-900" 
                            : "border-slate-150 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-bold text-slate-800 text-xs">{doc.projectName}</h4>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                            <span>{doc.platform}</span>
                            <span>•</span>
                            <span>{doc.createdAt}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteHistory(doc.id, e)}
                          className="ml-2 rounded p-1 text-slate-300 transition-colors hover:bg-slate-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          {/* LIVE DOCUMENT WORKSPACE (7 cols) */}
          <section className="lg:col-span-7 flex flex-col h-full">
            {markdownContent ? (
              <MarkdownRenderer
                markdown={markdownContent}
                projectName={projectName}
                isStreaming={isGenerating}
                onUpdateMarkdown={handleUpdateMarkdown}
              />
            ) : (
              /* EMPTY / AWAITING STATE */
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center min-h-[550px]">
                {isGenerating ? (
                  /* Loading / Streaming status logs */
                  <div className="space-y-6 max-w-sm w-full">
                    <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                      <div className="absolute inset-0 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
                      <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Analyst Engine Engaged</h3>
                      <p className="font-mono text-xs text-blue-700 bg-blue-50/50 rounded-lg px-3 py-2 inline-block animate-pulse max-w-full truncate font-semibold">
                        {progressStep || "Drafting parameters..."}
                      </p>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 text-left">
                      <div className="flex items-center justify-between text-xs text-blue-800 mb-2">
                        <span className="font-bold uppercase tracking-wider text-[10px]">Document Completion</span>
                        <span className="font-bold">{progressValue}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-blue-200 rounded-full">
                        <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${progressValue}%` }}></div>
                      </div>
                    </div>
                    
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">ISO/IEC/IEEE 29148 Standard Compliant</p>
                  </div>
                ) : (
                  /* Standard Empty Desk state */
                  <div className="max-w-md space-y-6">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded bg-slate-900 text-white shadow-sm">
                      <FileText className="h-6 w-6 text-blue-500" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Document Workspace</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Input your software project details on the left, or pick an industry template, to draft a highly technical and compliant <strong>Software Requirements Specification (SRS)</strong> document.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                      <div className="rounded border border-slate-200 p-3 bg-slate-50/50">
                        <h5 className="font-bold text-slate-800 text-xs">Standard ISO Compliant</h5>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Covers relational schemas, UML-ready user stories, and compliance boundaries.</p>
                      </div>
                      <div className="rounded border border-slate-200 p-3 bg-slate-50/50">
                        <h5 className="font-bold text-slate-800 text-xs">Full Developer Spec</h5>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Generates custom relational tables, structured models, and active REST route definitions.</p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-blue-700 uppercase tracking-widest bg-blue-50 rounded px-3 py-1 animate-pulse">
                      <Play className="h-3 w-3 fill-blue-600 text-blue-600 shrink-0" />
                      <span>Workspace Ready</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

        </div>
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 bg-slate-100 border-t border-slate-200 px-6 flex items-center justify-between shrink-0 mt-8">
        <div className="flex items-center gap-4 text-[10px] text-slate-400 uppercase font-bold">
          <span>Project: {projectName ? projectName.toUpperCase().replace(/\s+/g, "-") : "SRS-GEN-DRAFT"}</span>
          <span className="hidden sm:inline">Draft: Stable Alpha v2.4</span>
          <span>Last Edited: Just now</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-green-600 font-bold uppercase">
           <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
           System Online
        </div>
      </footer>

    </div>
  );
}
