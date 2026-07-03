import React, { useState, useEffect, useRef } from "react";
import { 
  FileText, Copy, Check, Download, Edit3, Eye, 
  Database, Server, RefreshCw, Key, ArrowRight,
  ShieldAlert, Activity, Cpu, Laptop, Users, HelpCircle,
  FileSpreadsheet, ClipboardCheck, Play, Save
} from "lucide-react";
import mermaid from "mermaid";

// Initialize Mermaid outside the component to ensure it is configured once
mermaid.initialize({
  startOnLoad: true,
  theme: "base",
  securityLevel: "loose",
  themeVariables: {
    fontFamily: "Inter, system-ui, sans-serif",
    primaryColor: "#eff6ff", // blue-50
    primaryTextColor: "#1e3a8a", // blue-900
    primaryBorderColor: "#bfdbfe", // blue-200
    lineColor: "#64748b", // slate-500
    secondaryColor: "#f8fafc", // slate-50
    tertiaryColor: "#f1f5f9", // slate-100
  }
});

interface MermaidProps {
  chart: string;
}

export const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const renderChart = async () => {
      if (!elementRef.current) return;
      try {
        setError(null);
        const cleanChart = chart.trim();
        if (!cleanChart) return;

        // Generate a unique ID for this rendering
        const id = `mermaid-chart-${Math.random().toString(36).substring(2, 9)}`;
        
        // Render using mermaid.render
        const { svg: renderedSvg } = await mermaid.render(id, cleanChart);
        
        if (isMounted) {
          setSvg(renderedSvg);
        }
      } catch (err: any) {
        console.error("Mermaid parsing error:", err);
        if (isMounted) {
          setError(err.message || "Failed to render diagram due to syntax constraint.");
        }
      }
    };

    renderChart();
    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error) {
    return (
      <div className="p-4 my-4 border border-rose-200 bg-rose-50/60 rounded-lg text-rose-800 text-xs font-mono">
        <div className="flex items-center gap-2 mb-2 font-bold uppercase tracking-wider text-[10px] text-rose-700">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
          Diagram Rendering Interrupted
        </div>
        <p className="mb-2 text-[11px] leading-relaxed font-medium">{error}</p>
        <pre className="bg-white/80 p-3 rounded border border-rose-100 max-h-48 overflow-y-auto font-mono text-[10px] text-slate-500">{chart}</pre>
      </div>
    );
  }

  return (
    <div className="w-full border border-slate-200 bg-slate-50/50 rounded-lg p-4 my-5 flex flex-col items-center justify-center shadow-sm overflow-hidden group hover:border-blue-300 transition-all">
      <div className="w-full flex items-center justify-between border-b border-slate-200/60 pb-2.5 mb-4 text-slate-400">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
          <Activity className="h-3.5 w-3.5 text-blue-500" />
          Interactive System Diagram
        </span>
        <span className="text-[9px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-mono">Mermaid.js</span>
      </div>
      {svg ? (
        <div 
          ref={elementRef} 
          dangerouslySetInnerHTML={{ __html: svg }} 
          className="max-w-full overflow-x-auto flex justify-center py-2 transition-all duration-300"
        />
      ) : (
        <div ref={elementRef} className="text-slate-400 text-xs py-8 flex items-center gap-2.5 font-mono">
          <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />
          <span>Generating vector diagram...</span>
        </div>
      )}
    </div>
  );
};

interface MarkdownRendererProps {
  markdown: string;
  projectName: string;
  isStreaming: boolean;
  onUpdateMarkdown?: (newMarkdown: string) => void;
}

interface ParsedSection {
  id: number;
  title: string;
  header: string;
  content: string;
}

// Custom Markdown Blocks parsing
export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ 
  markdown, 
  projectName,
  isStreaming,
  onUpdateMarkdown 
}) => {
  const [activeTab, setActiveTab] = useState<number>(1);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [viewMode, setViewMode] = useState<"document" | "interactive" | "tabs">("tabs");

  useEffect(() => {
    setEditContent(markdown);
  }, [markdown]);

  const handleCopy = () => {
    navigator.clipboard.writeText(isEditing ? editContent : markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([isEditing ? editContent : markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/\s+/g, "-")}-srs.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveEdit = () => {
    if (onUpdateMarkdown) {
      onUpdateMarkdown(editContent);
    }
    setIsEditing(false);
  };

  // Sections config
  const sectionsConfig = [
    { id: 1, title: "Overview", pattern: "## 1. Project Overview" },
    { id: 2, title: "Target Users", pattern: "## 2. Target Users" },
    { id: 3, title: "Functional Requirements", pattern: "## 3. Functional Requirements" },
    { id: 4, title: "Non-Functional", pattern: "## 4. Non-Functional Requirements" },
    { id: 5, title: "User Stories", pattern: "## 5. User Stories" },
    { id: 6, title: "Database Schema", pattern: "## 6. Database Schema" },
    { id: 7, title: "REST API", pattern: "## 7. REST API Endpoints" },
    { id: 8, title: "Tech Stack", pattern: "## 8. Recommended Tech Stack" },
    { id: 9, title: "Roadmap", pattern: "## 9. Development Roadmap" },
    { id: 10, title: "Future Enhancements", pattern: "## 10. Future Enhancements" }
  ];

  // Helper to slice markdown into structured sections
  const getParsedSections = (): ParsedSection[] => {
    const contentToParse = isEditing ? editContent : markdown;
    const parsed: ParsedSection[] = [];

    for (let i = 0; i < sectionsConfig.length; i++) {
      const current = sectionsConfig[i];
      const next = sectionsConfig[i + 1];

      let startIdx = contentToParse.indexOf(current.pattern);
      if (startIdx === -1) {
        startIdx = contentToParse.toLowerCase().indexOf(current.title.toLowerCase());
      }

      if (startIdx !== -1) {
        let endIdx = contentToParse.length;
        if (next) {
          let nextStart = contentToParse.indexOf(next.pattern);
          if (nextStart === -1) {
            nextStart = contentToParse.toLowerCase().indexOf(next.title.toLowerCase());
          }
          if (nextStart !== -1 && nextStart > startIdx) {
            endIdx = nextStart;
          }
        }

        let sectionText = contentToParse.substring(startIdx, endIdx).trim();
        
        // Strip the main markdown ## title from the visual content block
        let cleanText = sectionText;
        const headingMatch = sectionText.match(/^##\s+.*\n/);
        if (headingMatch) {
          cleanText = sectionText.substring(headingMatch[0].length).trim();
        }

        parsed.push({
          id: current.id,
          title: current.title,
          header: current.pattern.replace("## ", ""),
          content: cleanText
        });
      }
    }

    return parsed;
  };

  const parsedSections = getParsedSections();

  // If streaming and our active tab doesn't exist yet, default back to an available tab
  useEffect(() => {
    if (parsedSections.length > 0 && !parsedSections.some(s => s.id === activeTab)) {
      // Find the highest parsed section id
      const maxId = Math.max(...parsedSections.map(s => s.id));
      setActiveTab(maxId);
    }
  }, [parsedSections, activeTab]);

  // Helper to parse content into segments of plain text and Mermaid code blocks
  const parseMermaidBlocks = (text: string) => {
    const segments: Array<{ type: "text" | "mermaid"; content: string }> = [];
    const regex = /```mermaid\s*([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      const textBefore = text.substring(lastIndex, match.index);
      if (textBefore.trim()) {
        segments.push({ type: "text", content: textBefore });
      }
      segments.push({ type: "mermaid", content: match[1].trim() });
      lastIndex = regex.lastIndex;
    }

    const textAfter = text.substring(lastIndex);
    if (textAfter.trim() || segments.length === 0) {
      segments.push({ type: "text", content: textAfter });
    }

    return segments;
  };

  // Beautiful renderers for specific markdown formats
  const renderFormattedSectionContent = (content: string, sectionId: number) => {
    if (!content) return <p className="text-slate-400 italic">Generating content...</p>;

    const segments = parseMermaidBlocks(content);

    return (
      <div className="space-y-4">
        {segments.map((seg, idx) => {
          if (seg.type === "mermaid") {
            return <Mermaid key={idx} chart={seg.content} />;
          }

          const trimmedText = seg.content.trim();
          if (!trimmedText) return null;

          // Special visual renderer for API Endpoints (Section 7)
          if (sectionId === 7) {
            return <React.Fragment key={idx}>{renderApiEndpoints(trimmedText)}</React.Fragment>;
          }

          // Special visual renderer for Database Schema (Section 6)
          if (sectionId === 6) {
            return <React.Fragment key={idx}>{renderDatabaseSchema(trimmedText)}</React.Fragment>;
          }

          // Special visual renderer for User Stories (Section 5)
          if (sectionId === 5) {
            return <React.Fragment key={idx}>{renderUserStories(trimmedText)}</React.Fragment>;
          }

          // Special visual renderer for Non-Functional Requirements (Section 4)
          if (sectionId === 4) {
            return <React.Fragment key={idx}>{renderNonFunctionalRequirements(trimmedText)}</React.Fragment>;
          }

          // Default rich-text helper for lists, paragraphs, subheadings, etc.
          return <React.Fragment key={idx}>{renderRichText(trimmedText)}</React.Fragment>;
        })}
      </div>
    );
  };

  // 1. Render API Endpoints visual interface
  const renderApiEndpoints = (content: string) => {
    // Attempt to extract tables
    const tableRegex = /\|([\s\S]+?)\|/g;
    const lines = content.split("\n");
    const tableRows: string[][] = [];
    let inTable = false;

    lines.forEach(line => {
      if (line.trim().startsWith("|")) {
        const parts = line.split("|").map(p => p.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        if (parts.length > 0 && !parts[0].includes("---")) {
          tableRows.push(parts);
        }
        inTable = true;
      } else {
        inTable = false;
      }
    });

    if (tableRows.length > 1) {
      const dataRows = tableRows.slice(1);

      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-150 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">System API Endpoint Map</h4>
              <p className="text-xs text-slate-500">Core service routes mapped from specification tables.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
              <Server className="h-3 w-3" />
              <span>{dataRows.length} Routes Defined</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {dataRows.map((row, idx) => {
              const method = (row[0] || "GET").toUpperCase();
              const endpoint = row[1] || "/api/v1/route";
              const desc = row[2] || "Description not provided";
              const params = row[3] || "";
              const response = row[4] || "";

              const badgeColors: Record<string, string> = {
                GET: "bg-emerald-50 text-emerald-700 border-emerald-200/50",
                POST: "bg-blue-50 text-blue-700 border-blue-200/50",
                PUT: "bg-amber-50 text-amber-700 border-amber-200/50",
                PATCH: "bg-orange-50 text-orange-700 border-orange-200/50",
                DELETE: "bg-rose-50 text-rose-700 border-rose-200/50",
              };

              const methodColor = badgeColors[method] || "bg-slate-50 text-slate-600 border-slate-200";

              return (
                <div key={idx} className="group overflow-hidden rounded border border-slate-200 bg-white shadow-sm transition-all hover:border-slate-300">
                  <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold tracking-wide border ${methodColor}`}>
                        {method}
                      </span>
                      <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                        {endpoint}
                      </code>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-600">
                      ROUTE US-{100 + idx}
                    </span>
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50/50 p-3.5">
                    <p className="font-medium text-slate-700 text-xs leading-relaxed">{desc}</p>
                    
                    {(params || response) && (
                      <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-slate-150 pt-3 sm:grid-cols-2">
                        {params && (
                          <div className="rounded border border-slate-200 bg-white p-2.5">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Request Context</span>
                            <div className="mt-1 font-mono text-[11px] text-slate-600 leading-normal line-clamp-3 overflow-y-auto whitespace-pre-line max-h-24">
                              {params}
                            </div>
                          </div>
                        )}
                        {response && (
                          <div className="rounded border border-slate-200 bg-white p-2.5">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Success Response</span>
                            <div className="mt-1 font-mono text-[11px] text-emerald-700 leading-normal line-clamp-3 overflow-y-auto whitespace-pre-line max-h-24">
                              {response}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded border border-blue-100 bg-blue-50/50 p-4">
            <h5 className="flex items-center gap-2 font-bold text-blue-900 text-xs uppercase tracking-wider">
              <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
              <span>Standard API Protocols</span>
            </h5>
            <p className="mt-1 text-slate-600 text-xs leading-relaxed">
              All routes default to JSON content payloads over HTTPS. Standard secure status codes must accompany all transactions (e.g., 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error).
            </p>
          </div>
        </div>
      );
    }

    return renderRichText(content);
  };

  // 2. Render Database Schema (Section 6)
  const renderDatabaseSchema = (content: string) => {
    // Let's identify schema tables
    const blocks = content.split(/(?=###\s+)/g);
    const tables: Array<{ name: string; desc: string; fields: string[][] }> = [];

    blocks.forEach(block => {
      const lines = block.split("\n");
      const titleLine = lines.find(l => l.trim().startsWith("### "));
      
      if (titleLine) {
        const name = titleLine.replace("### ", "").trim();
        const desc = lines.find(l => l.trim() && !l.trim().startsWith("#") && !l.trim().startsWith("|")) || "Entity collection";
        
        const fields: string[][] = [];
        lines.forEach(line => {
          if (line.trim().startsWith("|") && !line.includes("---")) {
            const cols = line.split("|").map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
            if (cols.length > 0 && cols[0].toLowerCase() !== "column" && cols[0].toLowerCase() !== "field") {
              fields.push(cols);
            }
          }
        });

        if (fields.length > 0) {
          tables.push({ name, desc, fields });
        }
      }
    });

    if (tables.length > 0) {
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-150 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Relational Entity Schema</h4>
              <p className="text-xs text-slate-500">Database models, relations, and index layouts.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
              <Database className="h-3.5 w-3.5" />
              <span>{tables.length} Core Tables</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {tables.map((table, tIdx) => (
              <div key={tIdx} className="rounded border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-150 p-3">
                  <div className="flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5 text-blue-600" />
                    <h5 className="font-bold text-slate-900 text-xs font-mono">{table.name}</h5>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">{table.desc}</p>
                </div>

                <div className="divide-y divide-slate-100 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50/40 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="px-3.5 py-2">Field</th>
                        <th className="px-3.5 py-2">Type</th>
                        <th className="px-3.5 py-2">Key / Relations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {table.fields.map((field, fIdx) => {
                        const fieldName = field[0] || "id";
                        const fieldType = field[1] || "VARCHAR";
                        const fieldMeta = field[2] || field[3] || "";

                        const isPK = fieldName.toLowerCase() === "id" || fieldMeta.toLowerCase().includes("pk") || fieldMeta.toLowerCase().includes("primary key");
                        const isFK = fieldMeta.toLowerCase().includes("fk") || fieldMeta.toLowerCase().includes("foreign key") || fieldMeta.toLowerCase().includes("references");

                        return (
                          <tr key={fIdx} className="hover:bg-slate-50/50">
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-medium text-slate-900 text-xs">
                              <span className="flex items-center gap-1.5">
                                {isPK && <Key className="h-3 w-3 text-amber-500 shrink-0" />}
                                {isFK && <ArrowRight className="h-3 w-3 text-blue-500 shrink-0" />}
                                {fieldName}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                                {fieldType}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-500 text-[11px]">
                              {isPK && <span className="mr-1.5 font-bold text-amber-600">PK</span>}
                              {isFK && <span className="mr-1.5 font-bold text-blue-600">FK</span>}
                              <span>{fieldMeta.replace(/^(PK|FK|Primary Key|Foreign Key)\s*,?\s*/i, "")}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return renderRichText(content);
  };

  // 3. Render User Stories visual interface (Section 5)
  const renderUserStories = (content: string) => {
    const lines = content.split("\n");
    const stories: Array<{ role: string; action: string; benefit: string }> = [];

    let currentStory: Partial<{ role: string; action: string; benefit: string }> = {};

    lines.forEach((line) => {
      const trimmed = line.trim();
      
      const asAMatch = trimmed.match(/\*\*As a\*\*\s+([^,]+)/i) || trimmed.match(/As a\s+([^,]+)/i);
      const wantToMatch = trimmed.match(/\*\*I want to\*\*\s+(.+?)(?=,\s*\*\*So that\*\*|,\s*So that|$)/i) || trimmed.match(/I want to\s+(.+)/i);
      const soThatMatch = trimmed.match(/\*\*So that\*\*\s+(.+)/i) || trimmed.match(/So that\s+(.+)/i);

      if (asAMatch) {
        if (currentStory.role) {
          stories.push(currentStory as any);
          currentStory = {};
        }
        currentStory.role = asAMatch[1].trim();
      }
      if (wantToMatch) {
        currentStory.action = wantToMatch[1].replace(/,$/, "").trim();
      }
      if (soThatMatch) {
        currentStory.benefit = soThatMatch[1].trim();
      }
    });

    if (currentStory.role && currentStory.action && currentStory.benefit) {
      stories.push(currentStory as any);
    }

    if (stories.length > 0) {
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-150 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Verified Agile User Stories</h4>
              <p className="text-xs text-slate-500">Comprehensive customer paths outlining core system values.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
              <Users className="h-3 w-3" />
              <span>{stories.length} Scenarios</span>
            </span>
          </div>

          <div className="space-y-3">
            {stories.map((story, idx) => {
              return (
                <div key={idx} className="p-4 bg-white border-l-4 border-blue-500 shadow-sm rounded-r italic text-sm text-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 not-italic">
                    <span>Story US-{100 + idx}</span>
                    <span>•</span>
                    <span className="text-blue-600">{story.role}</span>
                  </div>
                  <p className="leading-relaxed">
                    "As a <span className="font-bold text-slate-900">{story.role}</span>, I want to <span className="font-bold text-slate-900">{story.action}</span>, so that I can <span className="font-bold text-slate-900">{story.benefit}</span>."
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return renderRichText(content);
  };

  // 4. Render Non-Functional Requirements grid (Section 4)
  const renderNonFunctionalRequirements = (content: string) => {
    const lines = content.split("\n");
    const items: Array<{ category: string; description: string }> = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith("- **") || trimmed.startsWith("* **")) {
        const parts = trimmed.split("**:");
        if (parts.length >= 2) {
          const category = parts[0].replace(/[-*]\s*\*\*/, "").trim();
          const description = parts.slice(1).join("**").trim();
          items.push({ category, description });
        }
      }
    });

    if (items.length > 0) {
      const getIcon = (category: string) => {
        const cat = category.toLowerCase();
        if (cat.includes("performance") || cat.includes("speed")) return Activity;
        if (cat.includes("security") || cat.includes("privacy")) return ShieldAlert;
        if (cat.includes("scalability") || cat.includes("capacity")) return Cpu;
        if (cat.includes("availability") || cat.includes("uptime")) return RefreshCw;
        if (cat.includes("reliability") || cat.includes("fault")) return Save;
        if (cat.includes("accessibility") || cat.includes("compliance")) return Laptop;
        return HelpCircle;
      };

      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-150 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">System Metrics & Quality Standards</h4>
              <p className="text-xs text-slate-500">Non-functional performance, safety, and compliance parameters.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {items.map((item, idx) => {
              const Icon = getIcon(item.category);
              return (
                <div key={idx} className="flex gap-3 rounded border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-slate-50 text-blue-600">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-900 text-xs leading-tight uppercase tracking-wider">{item.category}</h5>
                    <p className="text-slate-600 text-xs leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return renderRichText(content);
  };

  // Fallback beautiful plain rich-text parser
  const renderRichText = (text: string) => {
    const paragraphs = text.split("\n\n");
    return (
      <div className="space-y-4 text-slate-700 leading-relaxed text-xs sm:text-sm">
        {paragraphs.map((p, pIdx) => {
          const trimmed = p.trim();
          if (!trimmed) return null;

          // Check if sub-heading
          if (trimmed.startsWith("### ")) {
            return (
              <h4 key={pIdx} className="text-sm font-bold text-slate-900 border-l-4 border-blue-600 pl-2.5 mt-5 mb-2 uppercase tracking-tight">
                {trimmed.replace("### ", "").replace(/\*\*/g, "")}
              </h4>
            );
          }

          // Check if table block
          if (trimmed.startsWith("|")) {
            const rows = trimmed.split("\n").filter(r => r.trim());
            return (
              <div key={pIdx} className="my-3 overflow-x-auto rounded border border-slate-200">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-200">
                    {rows.map((row, rIdx) => {
                      const cells = row.split("|").map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
                      if (cells.length === 0 || row.includes("---")) return null;
                      
                      const isHeader = rIdx === 0;
                      return (
                        <tr key={rIdx} className={isHeader ? "bg-slate-50 font-bold text-slate-800 uppercase tracking-wider text-[10px]" : "hover:bg-slate-50/50 text-slate-600"}>
                          {cells.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-2.5 leading-normal">
                              {renderInlineFormatting(cell)}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          }

          // Check if bullet lists
          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            const listItems = trimmed.split("\n").filter(l => l.trim());
            return (
              <ul key={pIdx} className="space-y-2 my-2 pl-0.5">
                {listItems.map((item, lIdx) => {
                  const itemContent = item.replace(/^[-*]\s+/, "");
                  const boldSplit = itemContent.split(":");
                  if (boldSplit.length >= 2 && itemContent.includes("**")) {
                    return (
                      <li key={lIdx} className="flex items-start gap-2 text-slate-600 leading-relaxed text-xs sm:text-sm">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                        <div>
                          <strong className="text-slate-800 font-semibold">
                            {boldSplit[0].replace(/\*\*/g, "")}:
                          </strong>
                          <span> {boldSplit.slice(1).join(":")}</span>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li key={lIdx} className="flex items-start gap-2 text-slate-600 leading-relaxed text-xs sm:text-sm">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                      <span>{renderInlineFormatting(itemContent)}</span>
                    </li>
                  );
                })}
              </ul>
            );
          }

          return (
            <p key={pIdx} className="leading-relaxed text-slate-600 text-xs sm:text-sm">
              {renderInlineFormatting(trimmed)}
            </p>
          );
        })}
      </div>
    );
  };

  // Helper for bold and italic inline codes
  const renderInlineFormatting = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={idx} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-600">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col h-full rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Document Workspace Control Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-white">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm leading-tight sm:text-base">
              {projectName || "Software Specification Document"}
            </h3>
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
              {isStreaming ? (
                <span className="flex items-center gap-1 text-blue-600 font-bold">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Streaming specification...
                </span>
              ) : (
                "Technical SRS Document (ISO 29148)"
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="inline-flex rounded border border-slate-200 bg-white p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => { setViewMode("tabs"); setIsEditing(false); }}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${viewMode === "tabs" && !isEditing ? "bg-slate-100 text-slate-950 font-bold" : "text-slate-500 hover:text-slate-800"}`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PREVIEW INDEX</span>
            </button>
            <button
              type="button"
              onClick={() => { setViewMode("document"); setIsEditing(false); }}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${viewMode === "document" && !isEditing ? "bg-slate-100 text-slate-950 font-bold" : "text-slate-500 hover:text-slate-800"}`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">FULL PAGE</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${isEditing ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-500 hover:text-slate-800"}`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">RAW SOURCE</span>
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* Action buttons */}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>COPY</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!markdown}
            className="inline-flex items-center justify-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50 active:scale-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>EXPORT MD</span>
          </button>
        </div>
      </div>

      {/* Main Document Content Workspace */}
      <div className="flex flex-1 flex-col overflow-hidden bg-slate-50 lg:flex-row">
        {/* LEFT NAV PANEL - For Tabs View */}
        {viewMode === "tabs" && !isEditing && (
          <div className="w-full shrink-0 border-r border-slate-200 bg-white p-3 lg:w-56 lg:overflow-y-auto">
            <div className="mb-2 text-[9px] font-bold uppercase tracking-widest text-slate-400 pl-1">
              Active Specification
            </div>
            <nav className="flex flex-row gap-1 overflow-x-auto pb-1.5 lg:flex-col lg:overflow-x-visible lg:pb-0">
              {sectionsConfig.map((sect) => {
                const isParsed = parsedSections.some(s => s.id === sect.id);
                const isActive = activeTab === sect.id;

                return (
                  <button
                    key={sect.id}
                    type="button"
                    onClick={() => setActiveTab(sect.id)}
                    disabled={!isParsed && isStreaming}
                    className={`flex items-center justify-between rounded px-2.5 py-1.5 text-left text-xs shrink-0 transition-all ${
                      isActive 
                        ? "bg-slate-100 text-blue-700 font-bold" 
                        : isParsed 
                          ? "text-slate-600 hover:bg-slate-50" 
                          : "text-slate-300 pointer-events-none"
                    }`}
                  >
                    <span>{sect.id}. {sect.title}</span>
                    {isParsed && !isActive && (
                      <span className="ml-1.5 h-1 w-1 rounded-full bg-blue-500" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* WORKSPACE AREA */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* RAW EDITOR MODE */}
          {isEditing ? (
            <div className="flex flex-col h-full space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Specification Source Editor</h4>
                  <p className="text-[10px] text-slate-400">Directly modify the Markdown document content.</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-blue-700"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </button>
              </div>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full flex-1 rounded border border-slate-300 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800 shadow-inner focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[350px]"
                placeholder="Write or edit software specification Markdown..."
              />
            </div>
          ) : viewMode === "tabs" ? (
            /* TABBED / INDEX WORKSPACE PREVIEW */
            <div className="mx-auto max-w-4xl rounded border border-slate-200 bg-white p-5 md:p-8 shadow-sm">
              {parsedSections.map((sect) => {
                if (sect.id !== activeTab) return null;

                return (
                  <div key={sect.id} className="space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        Section {sect.id}
                      </span>
                      <h2 className="mt-0.5 font-bold text-slate-900 text-lg md:text-xl tracking-tight">
                        {sect.header}
                      </h2>
                    </div>

                    <div className="prose max-w-none">
                      {renderFormattedSectionContent(sect.content, sect.id)}
                    </div>
                  </div>
                );
              })}
              
              {parsedSections.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100 text-slate-400 animate-pulse">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 font-bold text-slate-700 text-xs">Formatting document structure...</h4>
                  <p className="mt-1 text-[11px] text-slate-400">Section details are parsing and syncing in real-time.</p>
                </div>
              )}
            </div>
          ) : (
            /* FULL PAGE DOCUMENT VIEW */
            <div className="mx-auto max-w-4xl rounded border border-slate-200 bg-white p-6 md:p-10 shadow-sm space-y-10">
              <div className="text-center border-b border-slate-100 pb-6">
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                  Technical Specification Manual
                </span>
                <h1 className="mt-2 font-black text-slate-950 text-2xl tracking-tight md:text-3xl">
                  {projectName || "Software Requirements Specification"}
                </h1>
                <p className="mt-1 text-[11px] text-slate-400">
                  Issued under standard ISO/IEC/IEEE 29148:2018 guidelines.
                </p>
              </div>

              {parsedSections.map((sect) => (
                <section key={sect.id} className="space-y-4 border-b border-slate-100 pb-6 last:border-b-0 last:pb-0">
                  <h3 className="font-bold text-slate-900 text-base md:text-lg tracking-tight border-b border-slate-100 pb-1.5 flex items-center gap-2">
                    <span className="text-blue-600">{sect.id}.</span> {sect.title}
                  </h3>
                  <div className="prose max-w-none">
                    {renderFormattedSectionContent(sect.content, sect.id)}
                  </div>
                </section>
              ))}

              {parsedSections.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw className="h-6 w-6 animate-spin text-blue-500" />
                  <h4 className="mt-3 font-bold text-slate-700 text-xs">Awaiting stream packets...</h4>
                  <p className="mt-1 text-[11px] text-slate-400">The specification is being crafted section-by-section.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
