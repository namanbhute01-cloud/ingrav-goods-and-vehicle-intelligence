import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity, AlertTriangle, ArrowRight, Bell, Boxes, Bus, Camera, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleAlert, Clock3, CloudOff, Cpu, Database, Download,
  FileImage, FileText, Filter, Gauge, LayoutDashboard, Menu, MoreHorizontal, Package,
  Radio, RefreshCw, Search, Server, Settings2, ShieldCheck, SlidersHorizontal, Sun, Moon, Truck,
  VideoOff, Workflow, X,
} from "lucide-react";

type PageId = "overview" | "monitor" | "detections" | "inbound" | "evidence" | "cameras" | "models" | "health";
type IconType = typeof Activity;

const navigation: { id: PageId; label: string; to: string; icon: IconType }[] = [
  { id: "overview", label: "Overview", to: "/", icon: LayoutDashboard },
  { id: "monitor", label: "Live Monitor", to: "/monitor", icon: VideoOff },
  { id: "detections", label: "Detections", to: "/detections", icon: Activity },
  { id: "inbound", label: "Inbound Visits", to: "/inbound", icon: Package },
  { id: "evidence", label: "Evidence Library", to: "/evidence", icon: FileImage },
  { id: "cameras", label: "Camera & ROI", to: "/cameras", icon: Camera },
  { id: "models", label: "Models & Configuration", to: "/models", icon: Settings2 },
  { id: "health", label: "System Health", to: "/health", icon: Gauge },
];

const headings: Record<PageId, { title: string; subtitle: string }> = {
  overview: { title: "Operations Overview", subtitle: "A clear view of vehicle activity, detection records and system health." },
  monitor: { title: "Live Vehicle Monitor", subtitle: "Review camera previews and the latest vehicle observations." },
  detections: { title: "Detection Records", subtitle: "Search and inspect vehicle observations with model provenance." },
  inbound: { title: "Inbound Goods Records", subtitle: "Review inbound visit records and their verification state." },
  evidence: { title: "Evidence Library", subtitle: "Browse stored detection images and their associated records." },
  cameras: { title: "Camera Configuration", subtitle: "Manage video sources and configure the monitored region." },
  models: { title: "Detection Configuration", subtitle: "Review model availability and capability status." },
  health: { title: "System Health & Diagnostics", subtitle: "Understand service connectivity, storage and processing readiness." },
};

const demoDetections = [
  { id: "DET-00842", time: "09:41:18", vehicle: "Truck", camera: "CAM-01", track: "trk-018", confidence: "0.94", evidence: "Stored", state: "Observed" },
  { id: "DET-00841", time: "09:38:52", vehicle: "Car", camera: "CAM-02", track: "trk-006", confidence: "0.89", evidence: "Stored", state: "Observed" },
  { id: "DET-00840", time: "09:32:07", vehicle: "Truck", camera: "CAM-01", track: "trk-017", confidence: "0.91", evidence: "Pending", state: "Observed" },
  { id: "DET-00839", time: "09:26:44", vehicle: "Bus", camera: "CAM-03", track: "trk-002", confidence: "0.86", evidence: "Stored", state: "Observed" },
  { id: "DET-00838", time: "09:20:12", vehicle: "Truck", camera: "CAM-02", track: "trk-015", confidence: "0.92", evidence: "Stored", state: "Observed" },
];

const demoVisits = [
  { id: "VIS-00128", entry: "09:41", vehicle: "Truck", camera: "CAM-01", plate: "Not recorded", verification: "Pending", lifecycle: "Open" },
  { id: "VIS-00127", entry: "09:18", vehicle: "Truck", camera: "CAM-02", plate: "Not recorded", verification: "Unknown", lifecycle: "Open" },
  { id: "VIS-00126", entry: "Yesterday", vehicle: "Truck", camera: "CAM-01", plate: "Not recorded", verification: "Pending", lifecycle: "Closed" },
];

function DemoBanner() {
  return <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning/70 bg-warning/40 px-4 py-3 text-sm text-warning-foreground"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><p><strong className="font-semibold">Preview workspace.</strong> No INGRAV backend is connected. Example rows are illustrative demo data; live counts, video and actions are unavailable.</p></div>;
}

function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warning" | "danger" | "info" }) {
  const styles = {
    neutral: "border-border bg-muted text-muted-foreground",
    good: "border-success/70 bg-success text-success-foreground",
    warning: "border-warning/70 bg-warning text-warning-foreground",
    danger: "border-destructive/20 bg-destructive/10 text-destructive",
    info: "border-info/70 bg-info text-info-foreground",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${styles[tone]}`}>{children}</span>;
}

function StatusMark({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warning" | "danger" }) {
  const dotTone = tone === "good" ? "good" : tone === "warning" ? "warning" : tone === "danger" ? "danger" : "";
  return <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><span className="status-dot" data-tone={dotTone} />{children}</span>;
}

function Panel({ title, eyebrow, action, children, className = "" }: { title: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel min-w-0 ${className}`}><div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4"><div className="min-w-0">{eyebrow && <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{eyebrow}</p>}<h2 className="panel-title">{title}</h2></div>{action}</div><div className="p-5">{children}</div></section>;
}

function EmptyState({ icon: Icon = CloudOff, title, detail, action }: { icon?: IconType; title: string; detail: string; action?: ReactNode }) {
  return <div className="flex min-h-48 flex-col items-center justify-center px-5 py-8 text-center"><div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-muted text-muted-foreground"><Icon className="h-5 w-5" /></div><h3 className="text-sm font-semibold text-foreground">{title}</h3><p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">{detail}</p>{action && <div className="mt-4">{action}</div>}</div>;
}

export function DashboardPage({ page }: { page: PageId }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [introOpen, setIntroOpen] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const heading = headings[page];
  const Icon = navigation.find((item) => item.id === page)?.icon ?? LayoutDashboard;

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ingrav-theme") === "dark" ? "dark" : "light";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
    setTheme(savedTheme);
    setReducedMotion(prefersReducedMotion);

    if (window.sessionStorage.getItem("ingrav-intro-seen") === "true" || prefersReducedMotion) {
      window.sessionStorage.setItem("ingrav-intro-seen", "true");
      setIntroOpen(false);
    }
  }, []);

  useEffect(() => {
    if (!introOpen) return;
    const introTimer = window.setTimeout(() => {
      window.sessionStorage.setItem("ingrav-intro-seen", "true");
      setIntroOpen(false);
    }, reducedMotion ? 250 : 3600);
    return () => window.clearTimeout(introTimer);
  }, [introOpen, reducedMotion]);

  const finishIntro = () => {
    window.sessionStorage.setItem("ingrav-intro-seen", "true");
    setIntroOpen(false);
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    window.localStorage.setItem("ingrav-theme", nextTheme);
    setTheme(nextTheme);
  };

  return <div className="dashboard-frame flex text-foreground">
    {introOpen && <div className="startup-overlay" data-reduced-motion={reducedMotion} role="status" aria-label="INGRAV startup sequence">
      <div className="startup-radar" aria-hidden="true" />
      <div className="startup-scanline" aria-hidden="true" />
      <div className="startup-content">
        <div className="startup-emblem" aria-hidden="true"><Radio className="h-8 w-8" strokeWidth={1.6} /></div>
        <p className="startup-kicker">Operations intelligence</p>
        <h2 className="startup-wordmark">INGRAV</h2>
        <p className="startup-tagline">Intelligent Goods Recognition <span aria-hidden="true">·</span> Vehicle Analytics</p>
        <div className="startup-progress" aria-hidden="true"><span /></div>
        <p className="startup-caption">INGRAV OPERATIONS INTERFACE</p>
      </div>
      <button type="button" className="startup-skip focus-ring" onClick={finishIntro}>Skip intro <ArrowRight className="h-3.5 w-3.5" /></button>
    </div>}
    {sidebarOpen && <button aria-label="Close navigation" className="sidebar-scrim lg:hidden" onClick={() => setSidebarOpen(false)} />}
    <aside className="sidebar flex min-h-screen shrink-0 flex-col" data-open={sidebarOpen}>
      <div className="flex h-[76px] items-center gap-3 border-b border-border px-6">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-xs font-bold tracking-tight text-primary-foreground">IG</div>
        <div><p className="text-[15px] font-bold tracking-[0.12em] text-foreground">INGRAV</p><p className="mt-0.5 text-[9px] font-medium leading-none text-muted-foreground">INTELLIGENT GOODS & VEHICLE ANALYTICS</p></div>
      </div>
      <div className="px-4 pt-6"><p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Workspace</p><nav aria-label="Main navigation" className="space-y-1">{navigation.map((item) => {
        const NavIcon = item.icon;
        return <Link key={item.id} to={item.to} className="sidebar-link flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] focus-ring" data-active={page === item.id} onClick={() => setSidebarOpen(false)}><NavIcon className="h-[17px] w-[17px] shrink-0" strokeWidth={1.8} /><span className="min-w-0 truncate">{item.label}</span>{item.id === "health" && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-warning-foreground" />}</Link>;
      })}</nav></div>
      <div className="mt-auto p-4">
        <div className="rounded-xl border border-border bg-background p-3.5"><div className="flex items-center gap-2"><span className="status-dot" /><span className="text-xs font-semibold text-foreground">Backend disconnected</span></div><p className="mt-2 text-[11px] leading-4 text-muted-foreground">Connect the INGRAV service to load live system data.</p><div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[10px] text-muted-foreground"><span>Environment</span><span className="font-medium text-foreground">Preview</span></div></div>
        <div className="mt-4 flex items-center justify-between px-2 text-[10px] text-muted-foreground"><span>INGRAV dashboard</span><span>UI preview</span></div>
      </div>
    </aside>
    <main className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between gap-4 border-b border-border bg-background/95 px-5 backdrop-blur md:px-8">
        <div className="flex min-w-0 items-center gap-3"><button aria-label="Open navigation" className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-4 w-4" /></button><div className="min-w-0"><div className="flex items-center gap-2"><Icon className="hidden h-4 w-4 shrink-0 text-primary sm:block" /><h1 className="truncate text-[15px] font-semibold tracking-tight text-foreground">{heading.title}</h1></div><p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">{heading.subtitle}</p></div></div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3"><Pill tone="warning"><span className="status-dot" data-tone="warning" />Offline</Pill><button aria-label="Toggle dark mode" aria-pressed={theme === "dark"} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} className="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" onClick={toggleTheme}>{theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button><button aria-label="Replay INGRAV intro" title="Replay INGRAV intro" className="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" onClick={() => setIntroOpen(true)}><RefreshCw className="h-4 w-4" /></button><button aria-label="Notifications" className="focus-ring grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted"><Bell className="h-4 w-4" /></button><div className="hidden h-8 w-px bg-border sm:block" /><button className="focus-ring flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted" onClick={() => setNotice("Preview refreshed. Live backend data is still unavailable.")}><RefreshCw className="h-3.5 w-3.5 text-muted-foreground" /><span className="hidden sm:inline">Refresh view</span></button></div>
      </header>
      <div className="mx-auto max-w-[1500px] px-5 py-7 md:px-8 md:py-8">
        {notice && <div role="status" className="mb-4 flex items-center justify-between rounded-lg border border-info/70 bg-info px-4 py-2.5 text-xs text-info-foreground"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice("")}><X className="h-3.5 w-3.5" /></button></div>}
        <DemoBanner />
        <PageContent page={page} />
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-border py-5 text-[10px] text-muted-foreground"><span>INGRAV · Intelligent Goods Recognition & Vehicle Analytics</span><span>Preview UI · No live system data</span></footer>
      </div>
    </main>
  </div>;
}

function PageContent({ page }: { page: PageId }) {
  switch (page) {
    case "overview": return <Overview />;
    case "monitor": return <LiveMonitor />;
    case "detections": return <Detections />;
    case "inbound": return <Inbound />;
    case "evidence": return <Evidence />;
    case "cameras": return <Cameras />;
    case "models": return <Models />;
    case "health": return <Health />;
  }
}

function Overview() {
  const metrics = [
    { label: "Total detections", icon: Activity, context: "Connect backend for live totals" },
    { label: "Trucks observed", icon: Truck, context: "No live records available" },
    { label: "Active sources", icon: Camera, context: "Source status unavailable" },
    { label: "Pending inbound", icon: Package, context: "Record status unavailable" },
  ];
  const pipeline = ["Video source", "ROI", "Detection", "Tracking", "Storage", "Records"];
  return <>
    <PageIntro eyebrow="Facility operations" title="Good morning" subtitle="Monitor vehicle observations and system readiness from one place." action={<Pill><span className="status-dot" />Demo workspace</Pill>} />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, icon: MetricIcon, context }) => <div key={label} className="panel flex min-h-[132px] flex-col justify-between p-4"><div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">{label}</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-muted text-muted-foreground"><MetricIcon className="h-4 w-4" /></span></div><div><div className="text-[27px] font-semibold leading-none tracking-tight text-muted-foreground">—</div><p className="mt-2 text-[10px] text-muted-foreground">{context}</p></div></div>)}</div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
      <Panel title="Processing pipeline" eyebrow="Platform readiness" action={<Pill tone="warning">Awaiting connection</Pill>}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">{pipeline.map((stage, index) => <div key={stage} className="relative rounded-xl border border-border bg-background px-3 py-3.5"><p className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">0{index + 1}</p><p className="text-xs font-semibold text-foreground">{stage}</p><div className="mt-3"><StatusMark>Unknown</StatusMark></div>{index < pipeline.length - 1 && <ArrowRight className="absolute -right-2.5 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 bg-card text-muted-foreground xl:block" />}</div>)}</div>
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-muted/70 px-3.5 py-3 text-xs leading-5 text-muted-foreground"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />Pipeline states remain unknown until the connected service reports them.</div>
      </Panel>
      <Panel title="System status" eyebrow="Connection checks" action={<Link to="/health" className="focus-ring inline-flex items-center gap-1 text-xs font-medium text-primary">View diagnostics <ArrowRight className="h-3.5 w-3.5" /></Link>}>
        <div className="space-y-4">{[{ label: "Video sources", icon: Camera }, { label: "Detection engine", icon: Cpu }, { label: "Evidence storage", icon: Database }, { label: "Backend API", icon: Server }].map(({ label, icon: StatusIcon }) => <div key={label} className="flex items-center justify-between gap-3"><div className="flex items-center gap-2.5"><StatusIcon className="h-4 w-4 text-muted-foreground" /><span className="text-xs font-medium text-foreground">{label}</span></div><Pill>Not connected</Pill></div>)}</div>
        <div className="mt-5 rounded-xl border border-border bg-background p-3.5"><div className="flex items-center gap-2 text-xs font-semibold text-foreground"><CloudOff className="h-4 w-4 text-muted-foreground" />No live connection</div><p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">System health and camera state will appear when the INGRAV service is connected.</p></div>
      </Panel>
    </div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
      <Panel title="Recent vehicle activity" eyebrow="Illustrative sample records" action={<Link to="/detections" className="focus-ring inline-flex items-center gap-1 text-xs font-medium text-primary">All detections <ArrowRight className="h-3.5 w-3.5" /></Link>}>
        <div className="overflow-x-auto"><table className="w-full min-w-[690px] text-left"><thead><tr className="border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground"><th className="pb-3 font-medium">Time</th><th className="pb-3 font-medium">Vehicle</th><th className="pb-3 font-medium">Camera</th><th className="pb-3 font-medium">Track</th><th className="pb-3 font-medium">Confidence</th><th className="pb-3 font-medium">Evidence</th></tr></thead><tbody>{demoDetections.slice(0, 4).map((row) => <tr key={row.id} className="table-row border-b border-border/70 last:border-0"><td className="py-3 text-xs text-muted-foreground">{row.time}</td><td className="py-3 text-xs font-medium text-foreground">{row.vehicle}</td><td className="py-3 text-xs text-muted-foreground">{row.camera}</td><td className="py-3 font-mono text-[11px] text-muted-foreground">{row.track}</td><td className="py-3 text-xs text-muted-foreground">{row.confidence}</td><td className="py-3"><Pill tone={row.evidence === "Stored" ? "good" : "warning"}>{row.evidence}</Pill></td></tr>)}</tbody></table></div>
        <p className="mt-3 text-[10px] text-muted-foreground">Example rows only · not retrieved from a camera or database.</p>
      </Panel>
      <Panel title="Vehicle mix" eyebrow="No live distribution" action={<MoreHorizontal className="h-4 w-4 text-muted-foreground" />}>
        <EmptyState icon={Boxes} title="Waiting for detections" detail="Vehicle class distribution will populate from real detection records after connection." />
      </Panel>
    </div>
  </>;
}

function PageIntro({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p><h2 className="text-[25px] font-semibold tracking-tight text-foreground sm:text-[28px]">{title}</h2><p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p></div>{action}</div>;
}

function LiveMonitor() {
  return <>
    <PageIntro eyebrow="Live observation" title="Camera monitor" subtitle="The stream below is not available until a camera source is connected." action={<Pill tone="warning"><VideoOff className="h-3 w-3" />No live feed</Pill>} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.62fr)]">
      <div className="panel overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4"><div><h3 className="panel-title">Camera preview</h3><p className="mt-1 text-[11px] text-muted-foreground">Select a configured source after connecting INGRAV.</p></div><button disabled className="flex h-9 min-w-44 items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 px-3 text-xs text-muted-foreground opacity-70"><span>Select source</span><ChevronDown className="h-3.5 w-3.5" /></button></div>
        <div className="monitor-screen flex aspect-video min-h-[250px] flex-col items-center justify-center px-6 text-center sm:min-h-[380px]"><div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/60"><VideoOff className="h-6 w-6" /></div><p className="text-sm font-semibold text-white">Live preview unavailable</p><p className="mt-2 max-w-sm text-xs leading-5 text-white/60">No camera is connected to this dashboard. A real feed and detection overlays will appear here when the INGRAV service is wired in.</p><span className="mt-5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-white/65">No simulated video shown</span></div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3"><div className="flex items-center gap-4"><StatusMark>Source unavailable</StatusMark><span className="text-xs text-muted-foreground">Frame rate —</span></div><span className="text-[10px] text-muted-foreground">ROI overlay unavailable</span></div>
      </div>
      <Panel title="Current observations" eyebrow="Camera-local detections" action={<Pill>Unavailable</Pill>}><EmptyState icon={Activity} title="No detection events" detail="Current vehicles, confidence and track IDs will show here when live events are available." /></Panel>
    </div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><Panel title="Event timeline" eyebrow="Recent activity"><EmptyState icon={Clock3} title="No events to display" detail="Detection events are not available without a connected backend." /></Panel><Panel title="Monitor notes" eyebrow="Capability status"><div className="space-y-4 text-xs"><div className="flex justify-between gap-4"><span className="text-muted-foreground">Stream transport</span><span className="font-medium text-foreground">Not detected</span></div><div className="flex justify-between gap-4"><span className="text-muted-foreground">Detection overlays</span><span className="font-medium text-foreground">Unavailable</span></div><div className="flex justify-between gap-4"><span className="text-muted-foreground">Cross-camera identity</span><span className="font-medium text-foreground">Not supported</span></div></div></Panel></div>
  </>;
}

function Detections() {
  const [query, setQuery] = useState("");
  const [vehicle, setVehicle] = useState("All vehicles");
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const filtered = useMemo(() => demoDetections.filter((row) => (vehicle === "All vehicles" || row.vehicle === vehicle) && `${row.id} ${row.camera} ${row.track}`.toLowerCase().includes(query.toLowerCase())), [query, vehicle]);
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  return <>
    <PageIntro eyebrow="Observation records" title="Detection records" subtitle="Search sample observations and review the fields available in the interface." action={<Pill tone="info">Illustrative preview</Pill>} />
    <Panel title="Search and filter" eyebrow="Demo records" className="mb-5"><div className="flex flex-col gap-3 md:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input aria-label="Search detections" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search detection ID, camera or track…" className="focus-ring h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground" /></label><label className="relative"><Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><select aria-label="Filter by vehicle" value={vehicle} onChange={(event) => { setVehicle(event.target.value); setPage(1); }} className="focus-ring h-10 min-w-44 appearance-none rounded-lg border border-input bg-background pl-9 pr-8 text-xs text-foreground"><option>All vehicles</option><option>Truck</option><option>Car</option><option>Bus</option></select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /></label><button disabled title="CSV export requires a connected backend" className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-4 text-xs font-medium text-muted-foreground opacity-70"><Download className="h-3.5 w-3.5" />Export CSV</button></div></Panel>
    <Panel title="Detection history" eyebrow={`${filtered.length} example records · demo only`} action={<Pill>Not live</Pill>}>
      <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left"><thead><tr className="border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground">{["Detection ID", "Timestamp", "Class", "Camera", "Track ID", "Confidence", "Evidence", "State"].map((heading) => <th key={heading} className="pb-3 pr-4 font-medium">{heading}</th>)}</tr></thead><tbody>{shown.map((row) => <tr key={row.id} className="table-row border-b border-border/70 last:border-0"><td className="py-3.5 pr-4 font-mono text-[11px] font-medium text-primary">{row.id}</td><td className="py-3.5 pr-4 text-xs text-muted-foreground">Today · {row.time}</td><td className="py-3.5 pr-4 text-xs font-medium text-foreground">{row.vehicle}</td><td className="py-3.5 pr-4 text-xs text-muted-foreground">{row.camera}</td><td className="py-3.5 pr-4 font-mono text-[11px] text-muted-foreground">{row.track}</td><td className="py-3.5 pr-4 text-xs text-muted-foreground">{row.confidence}</td><td className="py-3.5 pr-4"><Pill tone={row.evidence === "Stored" ? "good" : "warning"}>{row.evidence}</Pill></td><td className="py-3.5 pr-4"><Pill tone="info">{row.state}</Pill></td></tr>)}</tbody></table>
        {shown.length === 0 && <EmptyState icon={Search} title="No matching sample records" detail="Try another detection ID, camera or vehicle class." />}</div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><p className="text-[10px] text-muted-foreground">Illustrative interface values only. Model provenance and evidence paths require backend data.</p><div className="flex items-center gap-2"><button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button><span className="min-w-16 text-center text-[11px] text-muted-foreground">Page {page} / {pages}</span><button aria-label="Next page" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))} className="focus-ring grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button></div></div>
    </Panel>
  </>;
}

function Inbound() {
  return <>
    <PageIntro eyebrow="Inbound workflow" title="Inbound goods records" subtitle="Separate observed vehicle details from values verified by an operator or rule." action={<button disabled className="focus-ring flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground opacity-55" title="Record creation is unavailable without the backend"><Package className="h-3.5 w-3.5" />New record</button>} />
    <div className="mb-5 grid gap-3 sm:grid-cols-3">{[{ label: "Pending", count: "—", icon: Clock3 }, { label: "Verified", count: "—", icon: ShieldCheck }, { label: "Closed today", count: "—", icon: Check }].map(({ label, count, icon: CardIcon }) => <div key={label} className="panel flex items-center gap-3 p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-muted-foreground"><CardIcon className="h-4 w-4" /></span><div><p className="text-[10px] text-muted-foreground">{label}</p><p className="mt-0.5 text-lg font-semibold text-muted-foreground">{count}</p></div></div>)}</div>
    <Panel title="Recent inbound visits" eyebrow="Illustrative sample records" action={<button disabled className="focus-ring flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-[11px] text-muted-foreground opacity-65"><Download className="h-3 w-3" />Receipt export</button>}>
      <div className="overflow-x-auto"><table className="w-full min-w-[770px] text-left"><thead><tr className="border-b border-border text-[10px] uppercase tracking-wide text-muted-foreground">{["Visit ID", "Entry", "Vehicle", "Plate", "Camera", "Verification", "Lifecycle"].map((heading) => <th key={heading} className="pb-3 pr-4 font-medium">{heading}</th>)}</tr></thead><tbody>{demoVisits.map((row) => <tr key={row.id} className="table-row border-b border-border/70 last:border-0"><td className="py-4 pr-4 font-mono text-[11px] font-medium text-primary">{row.id}</td><td className="py-4 pr-4 text-xs text-muted-foreground">{row.entry}</td><td className="py-4 pr-4 text-xs font-medium text-foreground">{row.vehicle}</td><td className="py-4 pr-4 text-xs text-muted-foreground">{row.plate}</td><td className="py-4 pr-4 text-xs text-muted-foreground">{row.camera}</td><td className="py-4 pr-4"><Pill tone={row.verification === "Pending" ? "warning" : "neutral"}>{row.verification}</Pill></td><td className="py-4 pr-4"><Pill tone="info">{row.lifecycle}</Pill></td></tr>)}</tbody></table></div>
      <p className="mt-3 text-[10px] text-muted-foreground">Sample rows do not represent actual visits. AI observations are not verified facts.</p>
    </Panel>
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><Panel title="Record lifecycle" eyebrow="Workflow status"><div className="grid grid-cols-2 gap-3">{["PENDING", "UNKNOWN", "VERIFIED", "CLOSED"].map((state, index) => <div key={state} className="rounded-xl border border-border bg-background p-3"><p className="text-[10px] font-semibold tracking-wide text-muted-foreground">0{index + 1}</p><p className="mt-2 text-xs font-semibold text-foreground">{state}</p></div>)}</div><p className="mt-3 text-[11px] leading-5 text-muted-foreground">Inbound records are not automatically created from zone events in this preview.</p></Panel><Panel title="Observed vs verified" eyebrow="Data integrity"><div className="space-y-3"><div className="rounded-lg border border-info/70 bg-info/40 p-3"><p className="text-xs font-semibold text-info-foreground">AI observation</p><p className="mt-1 text-[11px] text-info-foreground/80">A model may suggest a vehicle class or plate when supported.</p></div><div className="rounded-lg border border-success/70 bg-success/30 p-3"><p className="text-xs font-semibold text-success-foreground">Verified value</p><p className="mt-1 text-[11px] text-success-foreground/80">Requires an operator or an explicit verification rule.</p></div></div></Panel></div>
  </>;
}

function Evidence() {
  const [view, setView] = useState<"grid" | "list">("grid");
  return <>
    <PageIntro eyebrow="Stored images" title="Evidence library" subtitle="Browse detection crops and evidence linked to inbound records." action={<Pill>Storage unavailable</Pill>} />
    <Panel title="Evidence browser" eyebrow="No backend files loaded" action={<div className="flex items-center rounded-lg border border-border p-0.5"><button aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`focus-ring rounded-md px-2.5 py-1.5 text-[10px] ${view === "grid" ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"}`}>Grid</button><button aria-pressed={view === "list"} onClick={() => setView("list")} className={`focus-ring rounded-md px-2.5 py-1.5 text-[10px] ${view === "list" ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"}`}>List</button></div>}>
      <div className="mb-5 flex flex-wrap gap-2"><button disabled className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-[11px] text-muted-foreground opacity-60"><Search className="h-3.5 w-3.5" />Search evidence</button><button disabled className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-[11px] text-muted-foreground opacity-60"><Filter className="h-3.5 w-3.5" />All vehicle classes <ChevronDown className="h-3 w-3" /></button><button disabled className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-[11px] text-muted-foreground opacity-60"><Clock3 className="h-3.5 w-3.5" />Date range</button></div>
      <div className={view === "grid" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "space-y-3"}><EmptyState icon={FileImage} title="No evidence images available" detail="Stored detection crops and record attachments will appear here after connecting the evidence store." /></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-[10px] text-muted-foreground"><span>Storage path and image availability not reported</span><span className="flex items-center gap-1.5"><Database className="h-3.5 w-3.5" />Archive integration: not connected</span></div>
    </Panel>
  </>;
}

function Cameras() {
  const [roi, setRoi] = useState({ x: 18, y: 22, width: 52, height: 44, padding: 8 });
  const update = (key: keyof typeof roi, value: string) => setRoi((current) => ({ ...current, [key]: Math.max(0, Math.min(100, Number(value) || 0)) }));
  const fields: { label: string; key: keyof typeof roi }[] = [{ label: "X", key: "x" }, { label: "Y", key: "y" }, { label: "Width", key: "width" }, { label: "Height", key: "height" }, { label: "Padding", key: "padding" }];
  return <>
    <PageIntro eyebrow="Sources and zones" title="Camera configuration" subtitle="Configure source types and the region used for vehicle inference." action={<Pill>Source settings unavailable</Pill>} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-5"><Panel title="Video sources" eyebrow="Connection status" action={<button disabled className="rounded-lg border border-border px-3 py-1.5 text-[10px] font-medium text-muted-foreground opacity-60">Add source</button>}><EmptyState icon={Camera} title="No source configurations loaded" detail="Camera IDs, source credentials and health are unavailable until the service is connected." /></Panel><Panel title="Supported source types" eyebrow="Platform capabilities"><div className="flex flex-wrap gap-2">{["RTSP / IP camera", "Video file", "Webcam", "Image directory", "URL source", "Push frames"].map((type) => <Pill key={type}>{type}</Pill>)}</div><p className="mt-3 text-[11px] leading-5 text-muted-foreground">These source types are listed in the supplied INGRAV brief; configured sources have not been verified from this app.</p></Panel></div>
      <Panel title="ROI editor" eyebrow="Illustrative editor · not a camera frame" action={<Pill tone="warning">Demo canvas</Pill>}>
        <div className="roi-demo-grid relative aspect-[16/9] overflow-hidden rounded-xl border border-border"><div className="absolute left-3 top-3 rounded-md bg-background/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-foreground">Illustrative canvas · no live image</div><div className="roi-padded absolute" style={{ left: `${Math.max(1, roi.x - roi.padding)}%`, top: `${Math.max(1, roi.y - roi.padding)}%`, width: `${Math.min(96 - roi.x, roi.width + roi.padding * 2)}%`, height: `${Math.min(96 - roi.y, roi.height + roi.padding * 2)}%` }} /><div className="roi-active absolute" style={{ left: `${roi.x}%`, top: `${roi.y}%`, width: `${roi.width}%`, height: `${roi.height}%` }}><span className="absolute -top-5 left-0 rounded bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-primary-foreground">OPERATOR ROI</span></div><div className="absolute bottom-3 right-3 rounded-md bg-background/90 px-2 py-1 text-[9px] text-muted-foreground">Amber = inference padding</div></div>
        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">INGRAV processes only the configured region of interest, reducing unnecessary inference on the rest of the frame. Coordinates below are local preview values only.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{fields.map(({ label, key }) => <label key={key} className="text-[10px] font-medium text-muted-foreground">{label}<input aria-label={`ROI ${label}`} type="number" min="0" max="100" value={roi[key]} onChange={(event) => update(key, event.target.value)} className="focus-ring mt-1.5 h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs text-foreground" /></label>)}</div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><span className="text-[10px] text-muted-foreground">Changes are not saved to INGRAV.</span><button disabled title="Saving requires a connected backend" className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground opacity-55"><Check className="h-3.5 w-3.5" />Save ROI</button></div>
      </Panel>
    </div>
  </>;
}

function Models() {
  return <>
    <PageIntro eyebrow="Detection settings" title="Models & configuration" subtitle="Inspect model options without implying an unverified registry or active configuration." action={<Pill>Registry unavailable</Pill>} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
      <Panel title="Model registry" eyebrow="Examples from supplied brief · not verified" action={<button disabled className="flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-[10px] text-muted-foreground opacity-60"><SlidersHorizontal className="h-3 w-3" />Configure</button>}>
        <div className="space-y-3">{[{ id: "vehicle_yolo26n", backend: "YOLO", icon: Cpu }, { id: "vehicle_mirage", backend: "Mirage", icon: Boxes }, { id: "vehicle_fake", backend: "Fake / test", icon: Settings2 }].map(({ id, backend, icon: ModelIcon }) => <div key={id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-muted-foreground"><ModelIcon className="h-4 w-4" /></span><div><p className="font-mono text-xs font-semibold text-foreground">{id}</p><p className="mt-1 text-[10px] text-muted-foreground">{backend} backend · version not available</p></div></div><Pill>Not verified</Pill></div>)}</div>
        <div className="mt-4 rounded-lg border border-warning/70 bg-warning/35 p-3 text-[11px] leading-5 text-warning-foreground"><AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" />Changing a model may affect live processing. Configuration is disabled until the actual registry and API are connected.</div>
      </Panel>
      <div className="space-y-5"><Panel title="Inference settings" eyebrow="Configuration unavailable"><div className="space-y-4">{[["Confidence threshold", "Not reported"], ["Vehicle classes", "Not reported"], ["Device", "Not reported"], ["Model provenance", "Not reported"]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"><span className="text-xs text-muted-foreground">{label}</span><span className="text-xs font-medium text-foreground">{value}</span></div>)}</div></Panel><Panel title="ANPR capability" eyebrow="Separate from vehicle detection" action={<Pill tone="warning">Disabled by default</Pill>}><div className="flex items-start gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-warning text-warning-foreground"><CircleAlert className="h-4 w-4" /></div><div><p className="text-xs font-semibold text-foreground">Not validated on labelled owner footage</p><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">Plate recognition is not presented as operational or accurate. No enable control is available in this preview.</p></div></div></Panel></div>
    </div>
  </>;
}

function Health() {
  const groups = [
    { title: "Application", icon: Server, rows: [["API status", "Unknown"], ["Uptime", "Not reported"], ["Version", "Not reported"]] },
    { title: "Video sources", icon: Camera, rows: [["Connection state", "Unknown"], ["Frame health", "Not reported"], ["Last source error", "Not reported"]] },
    { title: "Detection", icon: Cpu, rows: [["Selected backend", "Not reported"], ["Selected model", "Not reported"], ["Latest model run", "Not reported"]] },
    { title: "Storage & database", icon: Database, rows: [["SQLite status", "Unknown"], ["Evidence availability", "Unknown"], ["Last storage error", "Not reported"]] },
  ];
  return <>
    <PageIntro eyebrow="Reliability" title="System health & diagnostics" subtitle="Unreported values stay unknown; no green health state is assumed." action={<Pill tone="warning"><span className="status-dot" data-tone="warning" />Awaiting service</Pill>} />
    <div className="mb-5 rounded-xl border border-info/70 bg-info/45 p-4"><div className="flex items-start gap-3"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-info-foreground" /><div><p className="text-xs font-semibold text-info-foreground">Health checks have not run</p><p className="mt-1 text-[11px] leading-5 text-info-foreground/80">This project does not currently have an INGRAV service connection. Diagnostics below are intentionally marked unknown or unavailable.</p></div></div></div>
    <div className="grid gap-4 lg:grid-cols-2">{groups.map(({ title, icon: GroupIcon, rows }) => <Panel key={title} title={title} eyebrow="Service-reported state required" action={<GroupIcon className="h-4 w-4 text-muted-foreground" />}><div className="space-y-4">{rows.map(([label, value]) => <div key={label} className="flex items-center justify-between gap-4 border-b border-border/80 pb-3 last:border-0 last:pb-0"><span className="text-xs text-muted-foreground">{label}</span><Pill>{value}</Pill></div>)}</div></Panel>)}</div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2"><Panel title="Data integrity" eyebrow="Records and exports"><div className="space-y-4">{[["Detection record count", "Not reported"], ["Missing evidence checks", "Unavailable"], ["CSV export status", "Unavailable"]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"><span className="text-xs text-muted-foreground">{label}</span><span className="text-xs font-medium text-foreground">{value}</span></div>)}</div></Panel><Panel title="Recent logs" eyebrow="Structured events"><EmptyState icon={FileText} title="Logs unavailable" detail="Application log entries require an authenticated or otherwise permitted service endpoint." /></Panel></div>
  </>;
}