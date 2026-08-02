import {
  Aperture,
  Check,
  CircleAlert,
  CircleHelp,
  CircleDot,
  Code2,
  ExternalLink,
  FolderOpen,
  Frame,
  Highlighter,
  Info,
  Keyboard,
  Mic,
  Monitor,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Square,
  StopCircle,
  Trash2,
  Volume2,
  WandSparkles,
  X,
  XCircle,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type PropsWithChildren,
} from "react";
import {
  buildCameraSegments,
  cameraAt,
  clamp,
  type CameraPreset,
  type CameraSegment,
  type InteractionEvent,
} from "./camera";
import {
  DIRECTOR_ACCEPTED_EVENT,
  DIRECTOR_EVIDENCE_SELECTED_EVENT,
  DirectorAnalysisView,
  DirectorWorkspaceView,
} from "./director-demo";

type Stage =
  | "project"
  | "recordingSetup"
  | "recordingActive"
  | "editor"
  | "directorAnalysis"
  | "director"
  | "export";
type TargetKind = "window" | "monitor";
type CanvasAspect = "16:9" | "9:16";
type CanvasBackground = "graphite" | "gradient" | "grid";

const DURATION_MS = 18_000;
const TOUR_STORAGE_KEY = "siaosee-hackathon-tour-v3";
const CAMERA_SELECTED_EVENT = "siaosee:camera-selected";
const CAMERA_EDITED_EVENT = "siaosee:camera-edited";

type TourAdvance = "click" | "camera-selected" | "camera-edited" | "director-accepted" | "director-evidence";
type TourModule = "总览" | "项目" | "录制" | "编辑" | "AI 导演" | "导出";
type TourBadge = "导览说明" | "产品亮点" | "核心功能" | "创新亮点" | "流程闭环";

type TourStep = {
  module: TourModule;
  badge?: TourBadge;
  stage: Stage;
  target?: string;
  title: string;
  description: string;
  instruction?: string;
  kind: "action" | "info" | "complete";
  advanceOn?: TourAdvance;
};

const PRODUCT_TOUR_STEPS: TourStep[] = [
  {
    module: "总览",
    badge: "导览说明",
    kind: "info",
    stage: "project",
    title: "一条导览看懂 SiaoSee",
    description:
      "接下来从一个教程项目开始，依次体验录制、编辑、AI 导演和导出。带有「产品亮点」或「创新亮点」标记的步骤，会展示 SiaoSee 如何把一次录制变成清晰、可复用的教程。",
    instruction: "点击「下一步」开始",
  },
  {
    module: "项目",
    badge: "核心功能",
    kind: "action",
    stage: "project",
    target: "project-start",
    title: "项目：从一个真实教程开始",
    description:
      "SiaoSee 以项目为单位保存一次教程创作。这里预置了 SiaoCut 示例，可以直接进入完整工作流，不需要准备素材或申请权限。",
    instruction: "点击「从模拟录制开始」",
  },
  {
    module: "录制",
    badge: "核心功能",
    kind: "action",
    stage: "recordingSetup",
    target: "record-start",
    title: "录制：先选择要记录的目标",
    description:
      "正式版可以选择窗口或显示器，并决定是否记录系统声音和鼠标事件。鼠标事件不是装饰，它们会成为后续自动镜头的依据。",
    instruction: "点击「开始模拟录制」",
  },
  {
    module: "录制",
    badge: "产品亮点",
    kind: "action",
    stage: "recordingActive",
    target: "record-stop",
    title: "录制：画面和交互事件同步记录",
    description:
      "SiaoSee 把画面、点击、滚动和时间放在同一条记录里。停止后，这些事件会转成可解释的镜头候选，而不是只得到一段难以剪辑的长视频。",
    instruction: "点击红色「停止录制」",
  },
  {
    module: "编辑",
    badge: "产品亮点",
    kind: "action",
    stage: "editor",
    target: "preview-play",
    title: "编辑：镜头跟着每一次点击自动变化",
    description:
      "预览会根据点击与滚动的位置自动缩放并移动焦点。先播放示例，直接查看镜头效果。",
    instruction: "点击播放按钮",
  },
  {
    module: "编辑",
    badge: "核心功能",
    kind: "action",
    stage: "editor",
    target: "preview-original",
    title: "编辑：对比原始画面和自动镜头",
    description:
      "原始录屏保持固定视角。切换后可以直接比较自动镜头为软件演示增加了什么。",
    instruction: "点击「原始画面」",
  },
  {
    module: "编辑",
    badge: "产品亮点",
    kind: "action",
    stage: "editor",
    target: "preset-emphasis",
    title: "编辑：同一份录制可以生成不同镜头语言",
    description:
      "「克制」「标准」「强调」使用不同的本地确定性参数。同一组事件可以快速得到不同的镜头语言。",
    instruction: "点击「强调」",
  },
  {
    module: "编辑",
    badge: "创新亮点",
    kind: "action",
    stage: "editor",
    target: "camera-source",
    title: "编辑：每个镜头都有可解释的来源依据",
    description:
      "每个镜头片段都保留来源事件。选中片段后，对应的点击或滚动事件会同步高亮。",
    instruction: "点击第一个镜头片段",
    advanceOn: "camera-selected",
  },
  {
    module: "编辑",
    badge: "核心功能",
    kind: "action",
    stage: "editor",
    target: "camera-source",
    title: "编辑：自动结果仍由作者掌控",
    description:
      "自动生成不是最终限制。片段可以移动，左右把手可以调整镜头持续时间。",
    instruction: "拖动片段或右侧把手，释放后继续",
    advanceOn: "camera-edited",
  },
  {
    module: "编辑",
    badge: "产品亮点",
    kind: "action",
    stage: "editor",
    target: "canvas-portrait",
    title: "编辑：一份素材适配横屏和竖屏",
    description:
      "同一份录制和镜头编辑可以切换为竖屏画布，用于短视频发布；焦点和可读区域会随画布一起检查。",
    instruction: "点击「9:16」",
  },
  {
    module: "编辑",
    badge: "核心功能",
    kind: "action",
    stage: "editor",
    target: "events-toggle",
    title: "编辑：事件轨、画布和点击高亮都能独立调整",
    description:
      "除了镜头片段，作者还可以显示或隐藏事件轨，调整背景、阴影和点击高亮，让教程画面保持清晰。",
    instruction: "点击「隐藏事件」或「显示事件」",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "editor",
    target: "director-open",
    title: "AI 导演：让模型理解这段教程",
    description:
      "AI 导演不是聊天窗口：它会从录制里的交互、画面变化和 OCR 整理出教程目标与镜头计划，再交给作者审阅。",
    instruction: "点击「AI 导演审阅」",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "directorAnalysis",
    target: "analysis-provider",
    title: "AI 导演：先选择模型能力和数据边界",
    description:
      "供应商决定是否使用关键帧。正式版会保存协议和能力快照；当前体验使用内置配置，不连接网络，也不需要 API Key。",
    instruction: "点击「OpenAI」配置卡",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "directorAnalysis",
    target: "analysis-evidence",
    title: "AI 导演：先生成可解释的本地证据",
    description:
      "先在本机整理交互事件、画面变化和 OCR 摘要，再决定哪些经确认的关键帧交给模型；原始录屏和音频永不上传。",
    instruction: "点击「生成本地证据（模拟）」",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "directorAnalysis",
    target: "analysis-goal",
    title: "AI 导演：模型提出目标，作者确认含义",
    description:
      "模型先提出目标名称、目标观众和教学摘要，作者确认后才会生成导演计划；AI 不会擅自修改项目。",
    instruction: "点击「推断教程目标（模拟）」",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "directorAnalysis",
    target: "analysis-plan",
    title: "AI 导演：把理解变成可审阅的导演计划",
    description:
      "计划会把教程拆成步骤，给出焦点、缩放倍率、观看风险和每条建议的证据来源。",
    instruction: "点击「确认并生成导演计划」",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "director",
    target: "director-evidence",
    title: "AI 导演：点击依据，回到原片验证判断",
    description:
      "每条 AI 判断都可以跳回具体时间、交互事件或 OCR 区域。证据光束会把说明、画面和时间线对齐。",
    instruction: "点击第一条「判断依据」",
    advanceOn: "director-evidence",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "director",
    target: "director-accept",
    title: "AI 导演：采纳后才成为作者镜头",
    description:
      "AI 只能提出建议。采纳、修改、拒绝和锁定都由作者决定，采纳后的镜头才进入可撤销的作者编辑。",
    instruction: "点击「采纳」",
    advanceOn: "director-accepted",
  },
  {
    module: "AI 导演",
    badge: "创新亮点",
    kind: "action",
    stage: "director",
    target: "director-portrait",
    title: "AI 导演：重新审阅竖版观众视角",
    description:
      "9:16 不是把横版简单缩小：焦点、文字可读性和观看风险都需要重新审阅。",
    instruction: "点击「9:16」",
  },
  {
    module: "AI 导演",
    badge: "核心功能",
    kind: "action",
    stage: "director",
    target: "director-back",
    title: "导演：回到编辑，保留作者决定",
    description:
      "导演计划不会替代编辑器。完成审阅后回到镜头编辑，确认自动镜头、AI 建议和作者修改在同一份版本里。",
    instruction: "点击「镜头编辑」",
  },
  {
    module: "导出",
    badge: "流程闭环",
    kind: "action",
    stage: "editor",
    target: "export-open",
    title: "导出：把审阅后的版本交给成片设置",
    description:
      "当前镜头、画布、点击高亮和已采纳的 AI 建议一起进入导出设置。",
    instruction: "点击「导出成片」",
  },
  {
    module: "导出",
    badge: "流程闭环",
    kind: "action",
    stage: "export",
    target: "export-start",
    title: "导出：完成一次可验证的结果闭环",
    description:
      "这里会展示导出进度、画布和结果结构；正式桌面版会在本机生成 MP4，不覆盖原始媒体。",
    instruction: "点击「开始模拟导出」",
  },
  {
    module: "导出",
    badge: "流程闭环",
    kind: "complete",
    stage: "export",
    title: "SiaoSee 产品导览完成",
    description:
      "一条路径已经走完：项目承载教程，录制采集交互，编辑器生成并修正自动镜头，AI 导演从证据提出可审阅计划，作者确认后再导出成片。",
  },
];

const DEMO_EVENTS: InteractionEvent[] = [
  { id: "event-1", timeMs: 1_900, x: 28, y: 30, kind: "click", label: "选择教程项目" },
  { id: "event-2", timeMs: 4_300, x: 72, y: 38, kind: "click", label: "打开字幕面板" },
  { id: "event-3", timeMs: 7_200, x: 74, y: 65, kind: "scroll", label: "浏览字幕片段" },
  { id: "event-4", timeMs: 10_400, x: 47, y: 72, kind: "click", label: "选择时间线片段" },
  { id: "event-5", timeMs: 13_700, x: 83, y: 28, kind: "click", label: "确认导出设置" },
  { id: "event-6", timeMs: 16_100, x: 55, y: 52, kind: "scroll", label: "检查最终画面" },
];

export function App() {
  const [stage, setStage] = useState<Stage>("project");
  const [projectOpen, setProjectOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourSession, setTourSession] = useState(0);
  const [directorAppliedCount, setDirectorAppliedCount] = useState(0);

  useEffect(() => {
    try {
      setTourOpen(window.localStorage.getItem(TOUR_STORAGE_KEY) !== "complete");
    } catch {
      setTourOpen(true);
    }
  }, []);

  const openProject = (next: Stage = "recordingSetup") => {
    setProjectOpen(true);
    setStage(next);
  };

  const startTour = () => {
    setStage("project");
    setProjectOpen(false);
    setSettingsOpen(false);
    setDirectorAppliedCount(0);
    setTourSession((value) => value + 1);
    setTourOpen(true);
  };

  const closeTour = () => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "complete");
    } catch {
      // The guide still closes when storage is unavailable.
    }
    setTourOpen(false);
  };

  const changeTourStage = useCallback((nextStage: Stage) => {
    setStage(nextStage);
    setProjectOpen(nextStage !== "project");
  }, []);

  return (
    <main className="app-shell">
      <Topbar onSettings={() => setSettingsOpen(true)} onTourStart={startTour} />
      <Rail stage={stage} projectOpen={projectOpen} onNavigate={setStage} />
      <div className="workspace-content">
        <DemoBoundary />
        {stage === "project" ? (
          <ProjectView projectOpen={projectOpen} onOpen={openProject} />
        ) : null}
        {stage === "recordingSetup" ? (
          <RecordingSetupView onStart={() => setStage("recordingActive")} />
        ) : null}
        {stage === "recordingActive" ? (
          <RecordingActiveView
            onCancel={() => setStage("recordingSetup")}
            onStop={() => setStage("editor")}
          />
        ) : null}
        {stage === "editor" ? (
          <EditorView
            onExport={() => setStage("export")}
            onDirector={() => setStage("directorAnalysis")}
          />
        ) : null}
        {stage === "directorAnalysis" ? (
          <DirectorAnalysisView
            onBack={() => setStage("editor")}
            onComplete={() => setStage("director")}
          />
        ) : null}
        {stage === "director" ? (
          <DirectorWorkspaceView
            onBack={() => setStage("editor")}
            onApplied={setDirectorAppliedCount}
          />
        ) : null}
        {stage === "export" ? <ExportView onBack={() => setStage("editor")} directorAppliedCount={directorAppliedCount} /> : null}
      </div>
      {settingsOpen ? <SettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
      {tourOpen ? (
        <OnboardingTour
          key={tourSession}
          onClose={closeTour}
          onStageChange={changeTourStage}
        />
      ) : null}
    </main>
  );
}

function Topbar({
  onSettings,
  onTourStart,
}: {
  onSettings: () => void;
  onTourStart: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand-lockup" aria-label="SiaoSee">
        <span className="brand-mark">
          <Aperture size={18} aria-hidden="true" />
        </span>
        <span>SiaoSee</span>
        <span className="product-stage">HACKATHON DEMO</span>
      </div>
      <div className="topbar-actions">
        <Button variant="ghost" aria-label="功能导览" onClick={onTourStart}>
          <CircleHelp size={16} aria-hidden="true" />
          <span className="tour-launch-label">功能导览</span>
        </Button>
        <a
          className="ui-button github-link"
          aria-label="打开赛事版源代码"
          href="https://github.com/ShawnSiao/siao-see-hackathon-demo"
          target="_blank"
          rel="noreferrer"
        >
          <Code2 size={16} aria-hidden="true" />
          <span>源代码</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
        <Button variant="ghost" aria-label="体验版说明" onClick={onSettings}>
          <Settings2 size={17} />
        </Button>
      </div>
    </header>
  );
}

function Rail({
  stage,
  projectOpen,
  onNavigate,
}: {
  stage: Stage;
  projectOpen: boolean;
  onNavigate: (stage: Stage) => void;
}) {
  return (
    <aside className="rail" aria-label="主要导航">
      <button
        className={`rail-button ${stage === "project" ? "is-active" : ""}`}
        onClick={() => onNavigate("project")}
      >
        <FolderOpen size={18} />
        <span>项目</span>
      </button>
      <button
        className={`rail-button ${
          stage === "recordingSetup" || stage === "recordingActive" ? "is-active" : ""
        }`}
        disabled={!projectOpen}
        onClick={() => onNavigate("recordingSetup")}
      >
        <CircleDot size={18} />
        <span>录制</span>
      </button>
      <button
        className={`rail-button ${stage === "editor" || stage === "export" ? "is-active" : ""}`}
        disabled={!projectOpen}
        onClick={() => onNavigate("editor")}
      >
        <Frame size={18} />
        <span>编辑</span>
      </button>
      <button
        className={`rail-button ${stage === "directorAnalysis" || stage === "director" ? "is-active" : ""}`}
        disabled={!projectOpen}
        onClick={() => onNavigate("directorAnalysis")}
      >
        <Sparkles size={18} />
        <span>导演</span>
      </button>
    </aside>
  );
}

function DemoBoundary() {
  return (
    <div className="demo-boundary" role="note">
      <Info size={14} aria-hidden="true" />
      浏览器赛事体验版 · 内置录制与 AI 导演示例，不执行真实录制、模型调用或上传
    </div>
  );
}

function ProjectView({
  projectOpen,
  onOpen,
}: {
  projectOpen: boolean;
  onOpen: (stage?: Stage) => void;
}) {
  return (
    <section className="project-view view-page workspace-stage" aria-labelledby="project-title">
      <div className="welcome-copy project-hero">
        <div className="viewfinder" aria-hidden="true">
          <Aperture size={34} />
        </div>
        <p className="eyebrow">LOCAL SMART RECORDER</p>
        <h1 id="project-title">让录屏理解每一次点击</h1>
        <p>
          SiaoSee 记录画面与交互事件，用确定性规则生成自动镜头；可选的 AI 导演再从本地证据理解教程目标，
          让作者审阅每一条镜头建议。赛事体验版在浏览器中复现这段工作流程。
        </p>
        <div className="welcome-actions">
          <Button
            variant="primary"
            data-tour="project-start"
            onClick={() => onOpen("recordingSetup")}
          >
            <CircleDot size={17} />
            从模拟录制开始
          </Button>
          <Button onClick={() => onOpen("editor")}>
            <WandSparkles size={17} />
            直接体验自动镜头
          </Button>
        </div>
        <div className="product-facts" aria-label="产品特点">
          <span><Check size={14} />默认离线</span>
          <span><Check size={14} />AI 建议可审阅</span>
          <span><Check size={14} />原始媒体不覆盖</span>
        </div>
      </div>

      <div className="project-actions-stack">
        <section className="project-card ui-panel" aria-labelledby="demo-project-title">
          <div className="recent-projects-heading">
            <div>
              <p className="section-kicker">赛事示例</p>
              <h2 id="demo-project-title">中文软件教程</h2>
            </div>
            <StatusBadge tone={projectOpen ? "success" : "info"}>
              {projectOpen ? "项目已打开" : "内置项目"}
            </StatusBadge>
          </div>
          <div className="project-preview-card" aria-hidden="true">
            <MockSoftwareScene compact />
          </div>
          <dl className="project-metadata">
            <div><dt>时长</dt><dd>00:18</dd></div>
            <div><dt>事件</dt><dd>6 个</dd></div>
            <div><dt>镜头</dt><dd>自动 + AI 审阅</dd></div>
            <div><dt>输出</dt><dd>16:9 / 9:16</dd></div>
          </dl>
          <Button variant="primary" onClick={() => onOpen("editor")}>
            <Sparkles size={16} />
            打开示例项目
          </Button>
          <div className="privacy-note">
            <Check size={15} />
            示例素材和操作数据随网页一同提供，不读取本机文件
          </div>
        </section>

        <section className="recent-projects ui-panel" aria-labelledby="why-title">
          <p className="section-kicker">工作方式</p>
          <h2 id="why-title">让每一次点击成为可审阅的镜头依据</h2>
          <ol className="workflow-list">
            <li><span>01</span><div><strong>记录</strong><small>画面、点击与滚动使用同一时间基准</small></div></li>
            <li><span>02</span><div><strong>生成</strong><small>确定性算法计算镜头位置和持续时间</small></div></li>
            <li><span>03</span><div><strong>理解</strong><small>本地证据交给模型推断教程目标与观看风险</small></div></li>
            <li><span>04</span><div><strong>审阅</strong><small>作者逐条采纳、修改、拒绝或锁定镜头建议</small></div></li>
          </ol>
        </section>
      </div>
    </section>
  );
}

function RecordingSetupView({ onStart }: { onStart: () => void }) {
  const [targetKind, setTargetKind] = useState<TargetKind>("window");
  const [targetId, setTargetId] = useState("window-siaocut");
  const [systemAudio, setSystemAudio] = useState(true);
  const [microphone, setMicrophone] = useState(false);

  const targets =
    targetKind === "window"
      ? [
          { id: "window-siaocut", label: "SiaoCut — 教程项目", detail: "siao-cut.exe · 1440 × 940" },
          { id: "window-browser", label: "产品后台 — 浏览器", detail: "browser.exe · 1440 × 940" },
        ]
      : [{ id: "monitor-primary", label: "显示器 1（主显示器）", detail: "DISPLAY1 · 1920 × 1080 · 60 Hz" }];

  useEffect(() => {
    setTargetId(targetKind === "window" ? "window-siaocut" : "monitor-primary");
  }, [targetKind]);

  return (
    <section className="recording-setup view-page workspace-stage" aria-labelledby="recording-title">
      <header className="page-heading stage-heading is-active">
        <div>
          <p className="section-kicker">录制设置</p>
          <h1 id="recording-title">选择需要记录的画面</h1>
        </div>
        <StatusBadge tone="success">隐私保护已启用</StatusBadge>
      </header>

      <div className="target-grid" role="radiogroup" aria-label="录制目标">
        <button
          className="target-card"
          data-selected={targetKind === "window"}
          role="radio"
          aria-checked={targetKind === "window"}
          onClick={() => setTargetKind("window")}
        >
          <span className="target-visual window-target"><Square size={42} /></span>
          <strong>单个窗口</strong>
          <span>固定记录所选窗口，切换应用不会改变画面</span>
        </button>
        <button
          className="target-card"
          data-selected={targetKind === "monitor"}
          role="radio"
          aria-checked={targetKind === "monitor"}
          onClick={() => setTargetKind("monitor")}
        >
          <span className="target-visual"><Monitor size={42} /></span>
          <strong>整个显示器</strong>
          <span>记录整个显示器，适合跨应用软件教程</span>
        </button>
      </div>

      <section className="target-picker ui-panel" aria-label="具体录制目标">
        <div className="target-picker-heading">
          <div>
            <p className="panel-title">{targetKind === "window" ? "具体窗口" : "具体显示器"}</p>
            <strong>{targetKind === "window" ? "选择将被记录的窗口" : "选择将被记录的显示器"}</strong>
          </div>
          <Button variant="ghost" aria-label="刷新目标列表">
            <RotateCcw size={15} />
            刷新
          </Button>
        </div>
        <div className="target-option-list">
          {targets.map((target) => (
            <button
              key={target.id}
              className="target-option"
              data-selected={targetId === target.id}
              onClick={() => setTargetId(target.id)}
            >
              {targetKind === "window" ? <Square size={17} /> : <Monitor size={17} />}
              <span><strong>{target.label}</strong><small>{target.detail}</small></span>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <div className="preview-warning recording-preview-warning">
        <CircleAlert size={16} />
        <span>
          <strong>这是模拟录制。</strong>
          浏览器不会请求屏幕、麦克风或文件权限；停止后将使用内置事件数据打开编辑器。
        </span>
      </div>

      <section className="recording-options ui-panel" aria-label="录制选项">
        <ToggleRow
          icon={<Volume2 size={17} />}
          title="系统声音"
          description="模拟记录应用播放的声音"
          checked={systemAudio}
          onChange={() => setSystemAudio((value) => !value)}
        />
        <ToggleRow
          icon={<Mic size={17} />}
          title="麦克风"
          description="赛事示例不读取真实麦克风"
          checked={microphone}
          onChange={() => setMicrophone((value) => !value)}
        />
        <ToggleRow
          icon={<MousePointer2 size={17} />}
          title="鼠标事件"
          description="点击与滚动用于生成自动镜头"
          checked
          readOnly
        />
      </section>

      <div className="page-actions recording-start-actions">
        <span className="selected-target-summary">
          将模拟录制：<strong>{targets.find((target) => target.id === targetId)?.label}</strong>
        </span>
        <Button variant="primary" data-tour="record-start" onClick={onStart}>
          <CircleDot size={16} />
          开始模拟录制
        </Button>
      </div>
    </section>
  );
}

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
  readOnly = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange?: () => void;
  readOnly?: boolean;
}) {
  return (
    <div className="toggle-row">
      <span className="option-icon">{icon}</span>
      <span><strong>{title}</strong><small>{description}</small></span>
      <button
        className="switch"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        data-checked={checked}
        onClick={onChange}
        disabled={readOnly}
      >
        <span />
      </button>
    </div>
  );
}

function RecordingActiveView({ onStop, onCancel }: { onStop: () => void; onCancel: () => void }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((value) => Math.min(value + 1, 59));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const minutes = Math.floor(elapsedSeconds / 60).toString().padStart(2, "0");
  const seconds = (elapsedSeconds % 60).toString().padStart(2, "0");

  return (
    <section className="recording-active workspace-stage" aria-label="正在模拟录制">
      <div className="capture-outline">
        <span><Monitor size={22} />正在模拟录制</span>
        <strong className="active-target-name">SiaoCut — 教程项目</strong>
        <small>移动鼠标并观察控制条。停止后，内置操作事件将生成可编辑的自动镜头。</small>
      </div>
      <div className="floating-recorder" role="toolbar" aria-label="录制控制条">
        <span className="recording-dot" />
        <strong className="recording-time">{minutes}:{seconds}</strong>
        <span className="toolbar-separator" />
        <span className="recording-target-compact"><Frame size={14} />SiaoCut — 教程项目</span>
        <span className="toolbar-separator" />
        <AudioMeter paused={paused} elapsed={elapsedSeconds} />
        <button aria-label={paused ? "继续录制" : "暂停录制"} onClick={() => setPaused((value) => !value)}>
          {paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
        <button
          className="stop-button"
          data-tour="record-stop"
          aria-label="停止录制"
          onClick={onStop}
        >
          <StopCircle size={19} />
        </button>
        <button aria-label="取消录制" onClick={onCancel}>
          <XCircle size={18} />
        </button>
      </div>
      {paused ? <div className="paused-badge"><Pause size={15} />录制已暂停</div> : null}
    </section>
  );
}

function AudioMeter({ paused, elapsed }: { paused: boolean; elapsed: number }) {
  const active = paused ? 0 : (elapsed % 5) + 1;
  return (
    <span
      className="audio-meter"
      role="meter"
      aria-label={paused ? "模拟音频已暂停" : "模拟音频电平"}
      aria-valuemin={0}
      aria-valuemax={5}
      aria-valuenow={active}
      data-paused={paused}
    >
      {[1, 2, 3, 4, 5].map((level) => <i key={level} data-active={level <= active} />)}
    </span>
  );
}

function EditorView({ onExport, onDirector }: { onExport: () => void; onDirector: () => void }) {
  const [preset, setPreset] = useState<CameraPreset>("standard");
  const [segments, setSegments] = useState<CameraSegment[]>(() =>
    buildCameraSegments(DEMO_EVENTS, DURATION_MS, "standard"),
  );
  const [selectedId, setSelectedId] = useState<string | null>(segments[0]?.id ?? null);
  const [currentMs, setCurrentMs] = useState(1_600);
  const [playing, setPlaying] = useState(false);
  const [aspect, setAspect] = useState<CanvasAspect>("16:9");
  const [background, setBackground] = useState<CanvasBackground>("gradient");
  const [shadow, setShadow] = useState(true);
  const [clickHighlight, setClickHighlight] = useState(true);
  const [eventsVisible, setEventsVisible] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setCurrentMs((value) => {
        const next = value + 50;
        if (next >= DURATION_MS) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 50);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.code === "Space") {
        event.preventDefault();
        setPlaying((value) => !value);
      } else if (event.key === "ArrowLeft") {
        setCurrentMs((value) => clamp(value - 300, 0, DURATION_MS));
      } else if (event.key === "ArrowRight") {
        setCurrentMs((value) => clamp(value + 300, 0, DURATION_MS));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const activeCamera = cameraEnabled ? cameraAt(segments, currentMs) : null;
  const activeEvent = DEMO_EVENTS.find((event) => Math.abs(event.timeMs - currentMs) < 280) ?? null;
  const selected = segments.find((segment) => segment.id === selectedId) ?? null;
  const selectedSourceEvents = useMemo(
    () => DEMO_EVENTS.filter((event) => selected?.sourceEventIds.includes(event.id)),
    [selected],
  );

  const applyPreset = (nextPreset: CameraPreset) => {
    const nextSegments = buildCameraSegments(DEMO_EVENTS, DURATION_MS, nextPreset);
    setPreset(nextPreset);
    setSegments(nextSegments);
    setSelectedId(nextSegments[0]?.id ?? null);
    setCameraEnabled(true);
    if (nextSegments[0]) setCurrentMs(nextSegments[0].startMs + 320);
  };

  const updateSelected = (patch: Partial<CameraSegment>) => {
    if (!selectedId) return;
    setSegments((current) =>
      current.map((segment) => segment.id === selectedId ? { ...segment, ...patch } : segment),
    );
  };

  const removeSelected = () => {
    if (!selectedId) return;
    setSegments((current) => current.filter((segment) => segment.id !== selectedId));
    setSelectedId(null);
  };

  return (
    <section className="editor-view workspace-stage" aria-label="画面编辑">
      <header className="editor-commandbar">
        <div>
          <p className="section-kicker">画面编辑 · revision 1</p>
          <strong>中文软件教程</strong>
        </div>
        <div className="command-actions">
          <details className="shortcut-help">
            <summary><Keyboard size={16} />快捷键</summary>
            <div><kbd>Space</kbd> 播放/暂停<br /><kbd>←</kbd><kbd>→</kbd> 移动播放头</div>
          </details>
          <Button data-tour="events-toggle" onClick={() => setEventsVisible((value) => !value)}>
            <MousePointer2 size={15} />
            {eventsVisible ? "隐藏事件" : "显示事件"}
          </Button>
          <Button data-tour="director-open" onClick={onDirector}>
            <Sparkles size={15} />AI 导演审阅
          </Button>
          <Button variant="primary" data-tour="export-open" onClick={onExport}>导出成片</Button>
        </div>
      </header>

      <div className="editor-main">
        <aside className="scene-list ui-panel">
          <div className="panel-heading">
            <p className="panel-title">镜头</p>
            <button
              onClick={() => applyPreset(preset)}
              aria-label="重新生成自动镜头"
              title="重新生成自动镜头"
            >
              <RotateCcw size={14} />
            </button>
          </div>
          {segments.map((segment, index) => (
            <button
              key={segment.id}
              data-selected={segment.id === selectedId}
              onClick={() => {
                setSelectedId(segment.id);
                setCurrentMs(segment.startMs);
              }}
            >
              <span>{index + 1}</span>
              <span>
                <strong>自动缩放</strong>
                <small>{formatTime(segment.startMs)}–{formatTime(segment.endMs)}</small>
              </span>
            </button>
          ))}
          {segments.length === 0 ? <p className="empty-hint">当前没有缩放镜头。</p> : null}
          <p className="algorithm-badge">确定性镜头 V2 · {presetLabel(preset)}</p>
          <div className="event-source-note">
            <Sparkles size={15} />
            <span><strong>{DEMO_EVENTS.length} 个交互事件</strong><small>输入固定，结果可重复</small></span>
          </div>
        </aside>

        <div className="preview-stack">
          <div className="preview-stage" data-aspect={aspect} data-background={background}>
            <div className="preview-background" aria-hidden="true" />
            <div
              className="preview-media"
              data-aspect={aspect}
              data-shadow={shadow}
              data-camera-mode={cameraEnabled ? "automatic" : "original"}
            >
              <div
                className="preview-media-transform"
                style={{
                  transform: activeCamera ? `scale(${activeCamera.scale})` : "scale(1)",
                  transformOrigin: activeCamera ? `${activeCamera.x}% ${activeCamera.y}%` : "50% 50%",
                }}
              >
                <MockSoftwareScene />
              </div>
              {eventsVisible && activeEvent && clickHighlight ? (
                <span
                  className="click-wave"
                  style={{ left: `${activeEvent.x}%`, top: `${activeEvent.y}%` }}
                  aria-label={`当前事件：${activeEvent.label}`}
                />
              ) : null}
              {activeCamera ? (
                <span className="camera-indicator">
                  {activeCamera.scale.toFixed(2)}× · {activeCamera.sourceEventIds.length} 个事件
                </span>
              ) : cameraEnabled ? (
                <span className="camera-indicator">自动镜头 · 当前为全景</span>
              ) : (
                <span className="camera-indicator is-original">原始画面 · 1.00×</span>
              )}
            </div>
          </div>
          <div className="playback-bar">
            <button
              data-tour="preview-play"
              aria-label={playing ? "暂停预览" : "播放预览"}
              onClick={() => setPlaying((value) => !value)}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <span>{formatTime(currentMs)}</span>
            <input
              aria-label="预览播放头"
              type="range"
              min="0"
              max={DURATION_MS}
              step="50"
              value={currentMs}
              onChange={(event) => setCurrentMs(Number(event.target.value))}
            />
            <span>{formatTime(DURATION_MS)}</span>
            <div className="preview-mode-toggle" aria-label="画面对比">
              <button
                data-tour="preview-original"
                aria-pressed={!cameraEnabled}
                data-selected={!cameraEnabled}
                onClick={() => setCameraEnabled(false)}
              >
                原始画面
              </button>
              <button
                aria-pressed={cameraEnabled}
                data-selected={cameraEnabled}
                onClick={() => setCameraEnabled(true)}
              >
                自动镜头
              </button>
            </div>
          </div>
          <div className="mobile-feature-dock" aria-label="移动端镜头控制">
            <span>镜头</span>
            <button
              data-tour="preset-emphasis"
              aria-label="亮点导览：切换到强调镜头"
              data-selected={preset === "emphasis"}
              onClick={() => applyPreset("emphasis")}
            >
              强调
            </button>
            <span>画布</span>
            <button
              data-tour="canvas-portrait"
              aria-label="亮点导览：切换到 9:16"
              aria-pressed={aspect === "9:16"}
              data-selected={aspect === "9:16"}
              onClick={() => setAspect("9:16")}
            >
              9:16
            </button>
          </div>
        </div>

        <aside className="inspector ui-panel">
          <p className="panel-title">镜头预设</p>
          <div className="segmented three" aria-label="确定性镜头预设">
            {(["restrained", "standard", "emphasis"] as CameraPreset[]).map((value) => (
              <button
                key={value}
                data-tour={value === "emphasis" ? "preset-emphasis" : undefined}
                data-selected={preset === value}
                onClick={() => applyPreset(value)}
              >
                {presetLabel(value)}
              </button>
            ))}
          </div>
          <p className="empty-hint">预设只改变本地确定性参数，不调用 AI 模型。</p>

          <hr />
          <p className="panel-title">画布</p>
          <div className="segmented">
            <button aria-pressed={aspect === "16:9"} data-selected={aspect === "16:9"} onClick={() => setAspect("16:9")}>16:9</button>
            <button
              data-tour="canvas-portrait"
              aria-pressed={aspect === "9:16"}
              data-selected={aspect === "9:16"}
              onClick={() => setAspect("9:16")}
            >
              9:16
            </button>
          </div>
          <label>
            背景
            <select value={background} onChange={(event) => setBackground(event.target.value as CanvasBackground)}>
              <option value="graphite">纯色 · 石墨灰</option>
              <option value="gradient">渐变 · 青蓝</option>
              <option value="grid">纹理 · 网格</option>
            </select>
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={shadow} onChange={(event) => setShadow(event.target.checked)} />
            阴影
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={clickHighlight} onChange={(event) => setClickHighlight(event.target.checked)} />
            点击高亮
          </label>

          <hr />
          {selected ? (
            <div className="selected-properties">
              <p><WandSparkles size={15} />自动镜头</p>
              <div className="selected-source">
                <span>镜头依据</span>
                <strong>
                  {selectedSourceEvents.map((event) => event.label).join("、") || "人工镜头"}
                </strong>
              </div>
              <label>
                开始（秒）
                <input
                  type="number"
                  min="0"
                  max={DURATION_MS / 1000}
                  step="0.1"
                  value={(selected.startMs / 1000).toFixed(1)}
                  onChange={(event) => updateSelected({ startMs: clamp(Number(event.target.value) * 1000, 0, selected.endMs - 500) })}
                />
              </label>
              <label>
                结束（秒）
                <input
                  type="number"
                  min="0"
                  max={DURATION_MS / 1000}
                  step="0.1"
                  value={(selected.endMs / 1000).toFixed(1)}
                  onChange={(event) => updateSelected({ endMs: clamp(Number(event.target.value) * 1000, selected.startMs + 500, DURATION_MS) })}
                />
              </label>
              <label>
                缩放倍率
                <input
                  type="number"
                  min="1.05"
                  max="2.5"
                  step="0.05"
                  value={selected.scale.toFixed(2)}
                  onChange={(event) => updateSelected({ scale: clamp(Number(event.target.value), 1.05, 2.5) })}
                />
              </label>
              <Button variant="danger" onClick={removeSelected}>
                <Trash2 size={15} />删除镜头
              </Button>
            </div>
          ) : (
            <p className="empty-hint">选择镜头以调整时间与倍率。</p>
          )}
        </aside>
      </div>

      <Timeline
        events={eventsVisible ? DEMO_EVENTS : []}
        segments={segments}
        selectedId={selectedId}
        currentMs={currentMs}
        onSeek={setCurrentMs}
        onSelect={setSelectedId}
        onChange={setSegments}
        selectedSourceEventIds={selected?.sourceEventIds ?? []}
        selectedSourceLabel={selectedSourceEvents.map((event) => event.label).join("、")}
      />
    </section>
  );
}

function Timeline({
  events,
  segments,
  selectedId,
  currentMs,
  onSeek,
  onSelect,
  onChange,
  selectedSourceEventIds,
  selectedSourceLabel,
}: {
  events: InteractionEvent[];
  segments: CameraSegment[];
  selectedId: string | null;
  currentMs: number;
  onSeek: (value: number) => void;
  onSelect: (id: string) => void;
  onChange: (segments: CameraSegment[]) => void;
  selectedSourceEventIds: string[];
  selectedSourceLabel: string;
}) {
  const laneRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    mode: "move" | "start" | "end";
    pointerId: number;
    startX: number;
    original: CameraSegment;
    hasMoved: boolean;
  } | null>(null);

  const beginDrag = (
    event: React.PointerEvent,
    segment: CameraSegment,
    mode: "move" | "start" | "end",
  ) => {
    event.preventDefault();
    event.stopPropagation();
    onSelect(segment.id);
    if (mode === "move") onSeek(segment.startMs);
    if (segment.id === segments[0]?.id) {
      window.dispatchEvent(new CustomEvent(CAMERA_SELECTED_EVENT));
    }
    dragRef.current = {
      id: segment.id,
      mode,
      pointerId: event.pointerId,
      startX: event.clientX,
      original: { ...segment, sourceEventIds: [...segment.sourceEventIds] },
      hasMoved: false,
    };
    if (typeof laneRef.current?.setPointerCapture === "function") {
      laneRef.current.setPointerCapture(event.pointerId);
    }
  };

  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const lane = laneRef.current;
    if (!drag || !lane) return;
    const delta = ((event.clientX - drag.startX) / lane.getBoundingClientRect().width) * DURATION_MS;
    const original = drag.original;
    if (Math.abs(delta) >= 80) drag.hasMoved = true;

    onChange(
      segments.map((segment) => {
        if (segment.id !== drag.id) return segment;
        if (drag.mode === "move") {
          const length = original.endMs - original.startMs;
          const startMs = clamp(original.startMs + delta, 0, DURATION_MS - length);
          return { ...segment, startMs, endMs: startMs + length };
        }
        if (drag.mode === "start") {
          return { ...segment, startMs: clamp(original.startMs + delta, 0, original.endMs - 500) };
        }
        return { ...segment, endMs: clamp(original.endMs + delta, original.startMs + 500, DURATION_MS) };
      }),
    );
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const completedEdit = dragRef.current?.hasMoved ?? false;
    if (
      dragRef.current &&
      typeof laneRef.current?.hasPointerCapture === "function" &&
      laneRef.current.hasPointerCapture(event.pointerId)
    ) {
      laneRef.current.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    if (completedEdit) window.dispatchEvent(new CustomEvent(CAMERA_EDITED_EVENT));
  };

  return (
    <div className="timeline-scroll">
      <div className="timeline" aria-label="示例录制时间线">
        <div className="timeline-tools">
          <span><Sparkles size={15} />事件驱动镜头</span>
          <small>
            {selectedSourceLabel
              ? `当前镜头来自「${selectedSourceLabel}」`
              : "拖动镜头片段或左右把手进行修正"}
          </small>
        </div>
        <div className="timeline-ruler">
          {[0, 3000, 6000, 9000, 12000, 15000, 18000].map((value) => <span key={value}>{formatTime(value)}</span>)}
        </div>
        <div className="video-track">
          <span className="track-label">事件</span>
          <button
            className="event-density"
            aria-label="操作事件与播放头"
            onClick={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              onSeek(((event.clientX - bounds.left) / bounds.width) * DURATION_MS);
            }}
          >
            {events.map((item) => (
              <span
                key={item.id}
                className={`event-bar event-${item.kind}`}
                data-source-selected={selectedSourceEventIds.includes(item.id)}
                style={{ left: `${item.timeMs / DURATION_MS * 100}%` }}
                title={`${formatTime(item.timeMs)} ${item.label}`}
              />
            ))}
          </button>
        </div>
        <div className="zoom-track">
          <span className="track-label">镜头</span>
          <div
            ref={laneRef}
            className="clip-lane"
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                const bounds = event.currentTarget.getBoundingClientRect();
                onSeek(((event.clientX - bounds.left) / bounds.width) * DURATION_MS);
              }
            }}
          >
            {segments.map((segment, index) => (
              <div
                key={segment.id}
                data-tour={index === 0 ? "camera-source" : undefined}
                className="camera-clip"
                data-selected={segment.id === selectedId}
                role="button"
                tabIndex={0}
                aria-label={`${segment.scale.toFixed(1)} 倍缩放镜头，可移动或拉伸`}
                style={{
                  left: `${segment.startMs / DURATION_MS * 100}%`,
                  width: `${(segment.endMs - segment.startMs) / DURATION_MS * 100}%`,
                }}
                onPointerDown={(event) => beginDrag(event, segment, "move")}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(segment.id);
                  onSeek(segment.startMs);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                  event.preventDefault();
                  const delta = event.key === "ArrowLeft" ? -200 : 200;
                  const length = segment.endMs - segment.startMs;
                  const startMs = clamp(segment.startMs + delta, 0, DURATION_MS - length);
                  onChange(segments.map((value) => value.id === segment.id ? { ...value, startMs, endMs: startMs + length } : value));
                }}
              >
                <span className="camera-resize-handle start" onPointerDown={(event) => beginDrag(event, segment, "start")} />
                <span>{segment.scale.toFixed(1)}×</span>
                <span className="camera-resize-handle end" onPointerDown={(event) => beginDrag(event, segment, "end")} />
              </div>
            ))}
            <span className="timeline-playhead" style={{ left: `${currentMs / DURATION_MS * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ExportView({ onBack, directorAppliedCount = 0 }: { onBack: () => void; directorAppliedCount?: number }) {
  const [aspect, setAspect] = useState<CanvasAspect>("16:9");
  const [progress, setProgress] = useState(0);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!exporting) return;
    const timer = window.setInterval(() => {
      setProgress((value) => {
        const next = Math.min(100, value + 8);
        if (next === 100) setExporting(false);
        return next;
      });
    }, 160);
    return () => window.clearInterval(timer);
  }, [exporting]);

  const startExport = () => {
    setProgress(0);
    setExporting(true);
  };

  return (
    <section className="export-view view-page workspace-stage" aria-labelledby="export-title">
      <header className="page-heading stage-heading is-active">
        <div><p className="section-kicker">本地导出</p><h1 id="export-title">生成录屏成片</h1></div>
        <StatusBadge tone={progress === 100 ? "success" : exporting ? "warning" : "info"}>
          {progress === 100 ? "模拟校验通过" : exporting ? "正在模拟导出" : "等待开始"}
        </StatusBadge>
      </header>

      <div className="export-grid">
        <div className="export-preview ui-panel">
          <div className="export-frame" data-aspect={aspect}><Aperture size={42} /><span>{aspect}</span></div>
          <div>
            <strong>中文软件教程</strong>
            <p>自动镜头、独立光标和画布包装将使用同一编辑版本。</p>
          </div>
          {progress === 100 ? (
            <dl className="export-result-summary">
              <div><dt>格式</dt><dd>MP4 · H.264</dd></div>
              <div><dt>画布</dt><dd>{aspect === "16:9" ? "1920 × 1080" : "1080 × 1920"}</dd></div>
              <div><dt>时长</dt><dd>00:18</dd></div>
              <div><dt>状态</dt><dd>模拟完成</dd></div>
            </dl>
          ) : null}
        </div>

        <div className="export-settings ui-panel">
          <p className="panel-title">导出设置</p>
          <div className="segmented">
            <button aria-pressed={aspect === "16:9"} data-selected={aspect === "16:9"} onClick={() => setAspect("16:9")} disabled={exporting}>16:9</button>
            <button aria-pressed={aspect === "9:16"} data-selected={aspect === "9:16"} onClick={() => setAspect("9:16")} disabled={exporting}>9:16</button>
          </div>
          <label>文件名<input value="中文软件教程.mp4" readOnly /></label>
          <div className="resolved-export-path">
            <span>赛事体验版结果</span>
            <code>浏览器不写入本地文件</code>
          </div>

          <div className="director-export-note">
            <Sparkles size={15} />
            <span><strong>AI 导演审阅</strong><small>{directorAppliedCount > 0 ? `已采纳 ${directorAppliedCount} 条镜头建议；观看风险仍由作者确认。` : "可先返回编辑，打开 AI 导演审阅后再导出。"}</small></span>
          </div>

          {exporting || progress > 0 ? (
            <div className="export-progress">
              <progress aria-label="模拟导出进度" max="100" value={progress}>{progress}%</progress>
              <p>{progress === 100 ? "模拟成片已完成并通过结构校验。" : `正在生成画面 · ${progress}%`}</p>
            </div>
          ) : null}

          {progress === 100 ? (
            <div className="export-complete"><Check size={18} />模拟成片已完成。</div>
          ) : null}

          <div className="export-actions">
            <Button
              variant="primary"
              data-tour="export-start"
              disabled={exporting}
              onClick={startExport}
            >
              {progress === 100 ? <RotateCcw size={15} /> : <Play size={15} />}
              {progress === 100 ? "再次模拟导出" : "开始模拟导出"}
            </Button>
            <Button disabled={exporting} onClick={onBack}>返回编辑</Button>
          </div>

          <div className="preview-warning">
            <CircleAlert size={16} />
            完整 Windows 版本使用本机 FFmpeg 输出真实 MP4；赛事版只演示状态与交互。
          </div>
        </div>
      </div>
    </section>
  );
}

function MockSoftwareScene({ compact = false }: { compact?: boolean }) {
  return (
    <div className="mock-app" data-compact={compact}>
      <div className="mock-topbar">
        <span className="mock-logo"><Aperture size={12} /></span>
        <strong>SiaoCut</strong>
        <span className="mock-badge">教程项目</span>
        <i />
        <span className="mock-action">导出</span>
      </div>
      <div className="mock-body">
        <aside className="mock-sidebar">
          <span className="is-active" />
          <span />
          <span />
          <span />
        </aside>
        <section className="mock-content">
          <div className="mock-heading"><span /><span /></div>
          <div className="mock-video">
            <div className="mock-window">
              <span /><span /><span />
              <div className="mock-window-copy"><b /><b /><b /></div>
            </div>
          </div>
          <div className="mock-timeline">
            <i /><i /><i /><i /><i /><i />
          </div>
        </section>
        <aside className="mock-inspector">
          <strong />
          <span /><span /><span />
          <div><i /><i /></div>
        </aside>
      </div>
    </div>
  );
}

type TourTargetRect = {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
};

type TourCardSize = {
  width: number;
  height: number;
};

function OnboardingTour({
  onClose,
  onStageChange,
}: {
  onClose: () => void;
  onStageChange: (stage: Stage) => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TourTargetRect | null>(null);
  const [cardSize, setCardSize] = useState<TourCardSize>({ width: 360, height: 260 });
  const cardRef = useRef<HTMLElement | null>(null);
  const steps = PRODUCT_TOUR_STEPS;
  const step = steps[stepIndex];
  const isComplete = step?.kind === "complete";
  const isInfo = step?.kind === "info";

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  useLayoutEffect(() => {
    if (!step?.target) {
      setTargetRect(null);
      return;
    }

    let frame = 0;
    let target: HTMLElement | null = null;
    let previousDescription: string | null = null;
    let hasRequestedScroll = false;
    let resizeObserver: ResizeObserver | null = null;

    const findVisibleTarget = () => {
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>(`[data-tour="${step.target}"]`),
      );
      return candidates.find((candidate) => {
        const rect = candidate.getBoundingClientRect();
        const style = window.getComputedStyle(candidate);
        return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
      }) ?? candidates[0] ?? null;
    };

    const measure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const nextTarget = findVisibleTarget();
        if (!nextTarget) {
          setTargetRect(null);
          return;
        }

        if (target !== nextTarget) {
          resizeObserver?.disconnect();
          target = nextTarget;
          resizeObserver?.observe(target);
          previousDescription = target.getAttribute("aria-describedby");
          target.setAttribute(
            "aria-describedby",
            [previousDescription, "tour-description"].filter(Boolean).join(" "),
          );
        }

        if (!hasRequestedScroll) {
          hasRequestedScroll = true;
          if (typeof target.scrollIntoView === "function") {
            const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
            const isMobile = window.innerWidth <= 760;
            // Centering a target on a small viewport can place it under the
            // taller tour card. Keep an already-visible control in place on
            // mobile; desktop retains the existing centered presentation.
            target.scrollIntoView({
              block: isMobile ? "nearest" : "center",
              inline: "center",
              behavior: reduceMotion || isMobile ? "auto" : "smooth",
            });
          }
          if (step.kind === "action") {
            window.setTimeout(() => target?.focus({ preventScroll: true }), 0);
          }
        }

        if (window.innerWidth <= 760) {
          const cardHeight = cardRef.current?.getBoundingClientRect().height ?? cardSize.height;
          const sheetTop = Math.max(16, window.innerHeight - cardHeight - 80);
          const sheetBottom = sheetTop - 16;
          const topSheetBottom = 68 + cardHeight;
          const topSheetTop = topSheetBottom + 16;
          const railHeight = document.querySelector<HTMLElement>(".rail")?.getBoundingClientRect().height ?? 0;
          const viewportTop = 64;
          const viewportBottom = window.innerHeight - Math.max(8, railHeight + 8);
          const rect = target.getBoundingClientRect();
          const isAlreadySafe =
            rect.top >= viewportTop &&
            rect.bottom <= viewportBottom &&
            (rect.bottom <= sheetBottom || rect.top >= topSheetTop);

          if (!isAlreadySafe) {
            const scrollMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const currentScroll = window.scrollY;
            const minDelta = -currentScroll;
            const maxDelta = Math.max(minDelta, scrollMax - currentScroll);
            const candidates = [
              rect.bottom - Math.min(viewportBottom, sheetBottom),
              rect.top - Math.max(viewportTop, topSheetTop),
            ].map((delta) => clamp(delta, minDelta, maxDelta));
            const score = (delta: number) => {
              const nextTop = rect.top - delta;
              const nextBottom = rect.bottom - delta;
              const viewportOverflow =
                Math.max(0, viewportTop - nextTop) + Math.max(0, nextBottom - viewportBottom);
              const topOverlap = Math.max(0, Math.min(nextBottom, topSheetBottom) - Math.max(nextTop, 68));
              const bottomOverlap = Math.max(0, Math.min(nextBottom, window.innerHeight) - Math.max(nextTop, sheetTop));
              return viewportOverflow * 1000 + Math.min(topOverlap, bottomOverlap) * 10 + Math.abs(delta) * 0.01;
            };
            const nudge = candidates.sort((a, b) => score(a) - score(b))[0];
            if (typeof nudge === "number" && Math.abs(nudge) > 1) {
              window.scrollBy({ top: nudge, behavior: "auto" });
            }
          }
        }

        const rect = target.getBoundingClientRect();
        setTargetRect({
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        });
      });
    };

    resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    const observer = new MutationObserver(measure);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", measure);
    document.addEventListener("scroll", measure, true);
    measure();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("scroll", measure, true);
      if (target?.isConnected) {
        if (previousDescription) target.setAttribute("aria-describedby", previousDescription);
        else target.removeAttribute("aria-describedby");
      }
    };
  }, [cardSize.height, step?.kind, step?.target, stepIndex]);

  useEffect(() => {
    if (!step?.target || step.kind !== "action") return;

    if (step.advanceOn && step.advanceOn !== "click") {
      const eventName = {
        "camera-selected": CAMERA_SELECTED_EVENT,
        "camera-edited": CAMERA_EDITED_EVENT,
        "director-evidence": DIRECTOR_EVIDENCE_SELECTED_EVENT,
        "director-accepted": DIRECTOR_ACCEPTED_EVENT,
      }[step.advanceOn];
      const advanceAfterInteraction = () => {
        window.setTimeout(() => moveToStep(stepIndex + 1), 0);
      };
      window.addEventListener(eventName, advanceAfterInteraction);
      return () => window.removeEventListener(eventName, advanceAfterInteraction);
    }

    const advanceOnTargetClick = (event: MouseEvent) => {
      const clicked = event.target instanceof Element
        ? event.target.closest(`[data-tour="${step.target}"]`)
        : null;
      if (!clicked) return;
      window.setTimeout(() => moveToStep(stepIndex + 1), 0);
    };

    document.addEventListener("click", advanceOnTargetClick, true);
    return () => document.removeEventListener("click", advanceOnTargetClick, true);
  });

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const measureCard = () => {
      const rect = card.getBoundingClientRect();
      const next = {
        width: rect.width || Math.min(360, window.innerWidth - 24),
        height: rect.height || 260,
      };
      setCardSize((current) =>
        Math.abs(current.width - next.width) < 1 && Math.abs(current.height - next.height) < 1
          ? current
          : next,
      );
    };

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measureCard);
    resizeObserver?.observe(card);
    window.addEventListener("resize", measureCard);
    measureCard();
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measureCard);
    };
  }, [stepIndex]);

  const moveToStep = (nextIndex: number) => {
    const boundedIndex = clamp(nextIndex, 0, steps.length - 1);
    onStageChange(steps[boundedIndex].stage);
    setStepIndex(boundedIndex);
  };

  const goBack = () => {
    if (stepIndex === 0) return;
    moveToStep(stepIndex - 1);
  };

  const cardPosition = targetRect ? getTourCardPosition(targetRect, cardSize) : null;
  const spotlight = targetRect ? getTourSpotlight(targetRect) : null;
  const isCentered = isComplete || !spotlight;
  const stepCount = steps.filter((item) => item.kind !== "complete").length;

  return (
    <div
      className="tour-layer"
      aria-live="polite"
      data-interactive-target={Boolean(step?.advanceOn && step.advanceOn !== "click")}
    >
      {isCentered ? <div className="tour-welcome-backdrop" /> : null}
      {spotlight ? (
        <>
          <div
            className="tour-shield"
            style={{ top: 0, right: 0, left: 0, height: spotlight.top }}
            aria-hidden="true"
          />
          <div
            className="tour-shield"
            style={{
              top: spotlight.top,
              left: 0,
              width: spotlight.left,
              height: spotlight.height,
            }}
            aria-hidden="true"
          />
          <div
            className="tour-shield"
            style={{
              top: spotlight.top,
              right: 0,
              left: spotlight.left + spotlight.width,
              height: spotlight.height,
            }}
            aria-hidden="true"
          />
          <div
            className="tour-shield"
            style={{ top: spotlight.top + spotlight.height, right: 0, bottom: 0, left: 0 }}
            aria-hidden="true"
          />
        </>
      ) : null}
      {spotlight ? <div className="tour-spotlight" style={spotlight} aria-hidden="true" /> : null}
      <section
        ref={cardRef}
        className={`tour-card ${isCentered ? "is-centered" : ""}`}
        style={cardPosition ? { top: cardPosition.top, left: cardPosition.left } : undefined}
        role="dialog"
        aria-modal={isCentered}
        aria-labelledby="tour-title"
        data-placement={cardPosition?.placement}
        tabIndex={-1}
      >
        <header className="tour-card-header">
          <span className="tour-progress">
            {isComplete
              ? "导览完成"
              : `${step?.module ?? "产品导览"} ${stepIndex + 1} / ${stepCount}`}
          </span>
          <button className="tour-close" aria-label="关闭功能导览" onClick={onClose}>
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        <>
          <div className="tour-card-body">
            <span className="tour-icon" aria-hidden="true">
              {isComplete ? <Check size={19} /> : step?.module === "AI 导演" ? <Sparkles size={19} /> : <CircleHelp size={19} />}
            </span>
            <div>
              <div className="tour-step-meta">
                <span>{step?.module}</span>
                {step?.badge ? <strong data-badge={step.badge}>{step.badge}</strong> : null}
              </div>
              <h2 id="tour-title">{step?.title}</h2>
              <p id="tour-description">{step?.description}</p>
            </div>
          </div>

          {step?.module === "总览" ? (
            <div className="tour-module-map" aria-label="四个产品模块">
              {(["项目", "录制", "编辑", "导演"] as const).map((module, index) => (
                <span key={module}><b>0{index + 1}</b>{module}</span>
              ))}
            </div>
          ) : null}

          {step?.instruction ? (
            <div className="tour-instruction">
              <MousePointer2 size={15} aria-hidden="true" />
              <span>{step.instruction}</span>
            </div>
          ) : null}

          {isComplete ? (
            <div className="tour-actions">
              <Button variant="primary" autoFocus onClick={onClose}>继续自由体验</Button>
            </div>
          ) : null}

          {isInfo ? (
            <div className="tour-actions">
              {stepIndex > 0 ? <Button variant="ghost" onClick={goBack}>上一步</Button> : null}
              <Button variant="primary" autoFocus onClick={() => moveToStep(stepIndex + 1)}>下一步</Button>
            </div>
          ) : null}

          {step?.kind === "action" ? (
            <div className="tour-actions tour-actions-secondary">
              {stepIndex > 0 ? <Button variant="ghost" onClick={goBack}>上一步</Button> : null}
            </div>
          ) : null}

          {!isComplete ? <button className="tour-skip" onClick={onClose}>关闭导览</button> : null}
        </>
      </section>
    </div>
  );
}

function getTourSpotlight(rect: TourTargetRect) {
  const padding = 7;
  const top = clamp(rect.top - padding, 6, window.innerHeight - 6);
  const left = clamp(rect.left - padding, 6, window.innerWidth - 6);
  const right = clamp(rect.right + padding, left, window.innerWidth - 6);
  const bottom = clamp(rect.bottom + padding, top, window.innerHeight - 6);
  return {
    top,
    left,
    width: right - left,
    height: bottom - top,
  };
}

function getTourCardPosition(rect: TourTargetRect, cardSize: TourCardSize) {
  const margin = 16;
  const gap = 16;
  const cardWidth = Math.min(cardSize.width, window.innerWidth - margin * 2);
  const cardHeight = Math.min(cardSize.height, window.innerHeight - margin * 2);
  const left = clamp(
    rect.left + rect.width / 2 - cardWidth / 2,
    margin,
    window.innerWidth - cardWidth - margin,
  );

  if (window.innerWidth <= 760) {
    const bottomTop = Math.max(margin, window.innerHeight - cardHeight - 80);
    if (rect.bottom + gap <= bottomTop) {
      return { top: bottomTop, left: 12, placement: "bottom-sheet" };
    }
    return { top: 68, left: 12, placement: "top-sheet" };
  }

  if (rect.bottom + gap + cardHeight <= window.innerHeight - margin) {
    return { top: rect.bottom + gap, left, placement: "bottom" };
  }

  const rightLeft = rect.right + gap;
  if (rightLeft + cardWidth <= window.innerWidth - margin) {
    return {
      top: clamp(rect.top + rect.height / 2 - cardHeight / 2, margin, window.innerHeight - cardHeight - margin),
      left: rightLeft,
      placement: "right",
    };
  }

  const leftLeft = rect.left - gap - cardWidth;
  if (leftLeft >= margin) {
    return {
      top: clamp(rect.top + rect.height / 2 - cardHeight / 2, margin, window.innerHeight - cardHeight - margin),
      left: leftLeft,
      placement: "left",
    };
  }

  return {
    top: Math.max(margin, rect.top - gap - cardHeight),
    left,
    placement: "top",
  };
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="settings-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="settings-dialog-heading">
          <div><p className="section-kicker">赛事体验版</p><h2 id="settings-dialog-title">运行边界</h2></div>
          <button className="dialog-close" aria-label="关闭说明" autoFocus onClick={onClose}><X size={17} /></button>
        </div>
        <p className="settings-description">
          本页面使用内置示例素材和确定性事件数据。页面不会请求屏幕、摄像头、麦克风或文件权限，
          不上传媒体，也不记录访问数据。
        </p>
        <div className="boundary-list">
          <div><Check size={16} /><span><strong>可以体验</strong><small>项目、录制状态、自动镜头、AI 导演证据与审阅、时间线、画布和模拟导出</small></span></div>
          <div><CircleAlert size={16} /><span><strong>不在浏览器执行</strong><small>Windows 录制、真实音频、模型调用、API Key 保存、FFmpeg 渲染和 SiaoCut 交接</small></span></div>
        </div>
        <a
          className="ui-button"
          href="https://github.com/ShawnSiao/siao-see-hackathon-demo"
          target="_blank"
          rel="noreferrer"
        >
          <Code2 size={16} />核对公开实现<ExternalLink size={13} />
        </a>
      </section>
    </div>
  );
}

function Button({
  variant = "default",
  className = "",
  children,
  ...props
}: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "ghost" | "danger";
}>) {
  return (
    <button className={`ui-button ${variant} ${className}`.trim()} data-variant={variant} {...props}>
      {children}
    </button>
  );
}

function StatusBadge({
  tone,
  children,
}: PropsWithChildren<{ tone: "success" | "warning" | "danger" | "info" }>) {
  return <span className="ui-status" data-tone={tone}>{children}</span>;
}

function presetLabel(preset: CameraPreset): string {
  return preset === "restrained" ? "克制" : preset === "emphasis" ? "强调" : "标准";
}

function formatTime(milliseconds: number): string {
  const seconds = Math.max(0, milliseconds) / 1000;
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds - minutes * 60;
  return `${minutes.toString().padStart(2, "0")}:${remaining.toFixed(1).padStart(4, "0")}`;
}
