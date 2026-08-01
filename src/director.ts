export type DirectorTarget = "landscape" | "portrait";

export type DirectorProviderKind = "openAi" | "deepSeek" | "custom";

export type DirectorIntent = "introduce" | "action" | "inspect" | "result";

export type DirectorEvidenceKind = "frame" | "ocr" | "change" | "event";

export type DirectorReviewStatus = "pending" | "accepted" | "rejected" | "modified";

export type DirectorReviewItem = {
  status: DirectorReviewStatus;
  locked: boolean;
  modifiedZoom?: number;
};

export type DirectorRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type DirectorRange = {
  startMs: number;
  endMs: number;
};

export type DirectorEvidence = {
  id: string;
  kind: DirectorEvidenceKind;
  range: DirectorRange;
  label: string;
  detail: string;
  bounds?: DirectorRect;
};

export type DirectorStep = {
  id: string;
  label: string;
  intent: DirectorIntent;
  range: DirectorRange;
  evidenceIds: string[];
};

export type DirectorSuggestion = {
  id: string;
  stepId: string;
  range: DirectorRange;
  intent: DirectorIntent;
  focus: DirectorRect;
  zoom: number;
  confidence: number;
  evidenceIds: string[];
  explanation: string;
};

export type DirectorRisk = {
  id: string;
  kind: "textTooSmall" | "resultNotConfirmed" | "possiblePrivateInformation";
  range: DirectorRange;
  evidenceIds: string[];
  explanation: string;
};

export type DirectorPlan = {
  target: DirectorTarget;
  goal: {
    title: string;
    audience: string;
    summary: string;
    confidence: number;
  };
  provider: {
    kind: DirectorProviderKind;
    label: string;
    model: string;
    capability: string;
  };
  coverage: {
    sampledFrames: number;
    ocrWords: number;
    sourceEvents: number;
    includedEvents: number;
    changedRegions: number;
  };
  steps: DirectorStep[];
  suggestions: DirectorSuggestion[];
  evidence: DirectorEvidence[];
  risks: DirectorRisk[];
};

export const DIRECTOR_DURATION_MS = 18_000;

export const directorDemoPlan: DirectorPlan = {
  target: "landscape",
  goal: {
    title: "把软件教程录成清晰、可跟做的演示",
    audience: "第一次使用 SiaoSee 的产品作者",
    summary: "让观众看懂打开字幕面板、检查片段、调整画布并确认导出的完整路径。",
    confidence: 0.91,
  },
  provider: {
    kind: "openAi",
    label: "OpenAI · 赛事示例配置",
    model: "demo-gpt-4.1-mini",
    capability: "文本证据 + 已确认关键帧",
  },
  coverage: {
    sampledFrames: 16,
    ocrWords: 73,
    sourceEvents: 29,
    includedEvents: 29,
    changedRegions: 11,
  },
  evidence: [
    {
      id: "event-open",
      kind: "event",
      range: { startMs: 1_700, endMs: 2_050 },
      label: "打开字幕面板",
      detail: "交互事件 · 点击位置已归一化",
      bounds: { x: 70, y: 28, width: 18, height: 14 },
    },
    {
      id: "change-panel",
      kind: "change",
      range: { startMs: 2_050, endMs: 2_700 },
      label: "右侧面板发生变化",
      detail: "画面变化区域 · 变化分数 0.84",
      bounds: { x: 68, y: 18, width: 28, height: 64 },
    },
    {
      id: "ocr-panel",
      kind: "ocr",
      range: { startMs: 2_200, endMs: 2_650 },
      label: "字幕设置",
      detail: "OCR 文本区域 · 7 个词",
      bounds: { x: 72, y: 32, width: 18, height: 10 },
    },
    {
      id: "event-scroll",
      kind: "event",
      range: { startMs: 6_850, endMs: 7_200 },
      label: "浏览字幕片段",
      detail: "交互事件 · 滚动方向已记录",
      bounds: { x: 72, y: 61, width: 18, height: 18 },
    },
    {
      id: "event-aspect",
      kind: "event",
      range: { startMs: 10_050, endMs: 10_400 },
      label: "选择时间线片段",
      detail: "交互事件 · 点击位置已归一化",
      bounds: { x: 42, y: 69, width: 22, height: 14 },
    },
    {
      id: "frame-result",
      kind: "frame",
      range: { startMs: 15_250, endMs: 15_500 },
      label: "导出状态出现",
      detail: "采样关键帧 · 仅演示已确认帧",
      bounds: { x: 76, y: 15, width: 18, height: 12 },
    },
  ],
  steps: [
    { id: "step-1", label: "说明教程目标", intent: "introduce", range: { startMs: 0, endMs: 2_400 }, evidenceIds: ["event-open"] },
    { id: "step-2", label: "打开字幕面板", intent: "action", range: { startMs: 2_400, endMs: 5_500 }, evidenceIds: ["event-open", "change-panel", "ocr-panel"] },
    { id: "step-3", label: "检查字幕片段", intent: "inspect", range: { startMs: 5_500, endMs: 8_900 }, evidenceIds: ["event-scroll", "ocr-panel"] },
    { id: "step-4", label: "调整画布与镜头", intent: "action", range: { startMs: 8_900, endMs: 13_500 }, evidenceIds: ["event-aspect", "change-panel"] },
    { id: "step-5", label: "确认最终结果", intent: "result", range: { startMs: 13_500, endMs: DIRECTOR_DURATION_MS }, evidenceIds: ["frame-result"] },
  ],
  suggestions: [
    {
      id: "suggestion-1",
      stepId: "step-1",
      range: { startMs: 350, endMs: 2_000 },
      intent: "introduce",
      focus: { x: 8, y: 12, width: 84, height: 76 },
      zoom: 1.1,
      confidence: 0.92,
      evidenceIds: ["event-open"],
      explanation: "先保留完整界面，建立教程目标和操作上下文。",
    },
    {
      id: "suggestion-2",
      stepId: "step-2",
      range: { startMs: 2_150, endMs: 5_100 },
      intent: "action",
      focus: { x: 64, y: 12, width: 32, height: 74 },
      zoom: 1.58,
      confidence: 0.89,
      evidenceIds: ["event-open", "change-panel", "ocr-panel"],
      explanation: "点击后右侧面板发生变化，聚焦设置区能让观众跟上操作。",
    },
    {
      id: "suggestion-3",
      stepId: "step-3",
      range: { startMs: 5_700, endMs: 8_500 },
      intent: "inspect",
      focus: { x: 48, y: 36, width: 45, height: 48 },
      zoom: 1.42,
      confidence: 0.84,
      evidenceIds: ["event-scroll", "ocr-panel"],
      explanation: "滚动发生在字幕片段区，保留一点上下文比追随鼠标更易理解。",
    },
    {
      id: "suggestion-4",
      stepId: "step-4",
      range: { startMs: 9_200, endMs: 12_900 },
      intent: "action",
      focus: { x: 34, y: 48, width: 56, height: 40 },
      zoom: 1.36,
      confidence: 0.76,
      evidenceIds: ["event-aspect", "change-panel"],
      explanation: "画布和时间线同时变化，建议保留转场上下文再进入局部镜头。",
    },
    {
      id: "suggestion-5",
      stepId: "step-5",
      range: { startMs: 13_800, endMs: 17_300 },
      intent: "result",
      focus: { x: 12, y: 10, width: 78, height: 80 },
      zoom: 1.12,
      confidence: 0.88,
      evidenceIds: ["frame-result"],
      explanation: "结果出现后回到全景并延长停留，让首次观看者确认操作完成。",
    },
  ],
  risks: [
    {
      id: "risk-text-small",
      kind: "textTooSmall",
      range: { startMs: 6_100, endMs: 8_100 },
      evidenceIds: ["ocr-panel"],
      explanation: "竖版裁切下字幕设置文字可能低于建议可读尺寸。",
    },
    {
      id: "risk-result",
      kind: "resultNotConfirmed",
      range: { startMs: 15_300, endMs: 16_800 },
      evidenceIds: ["frame-result"],
      explanation: "结果状态停留时间偏短，初次观看者可能错过完成反馈。",
    },
    {
      id: "risk-private",
      kind: "possiblePrivateInformation",
      range: { startMs: 2_100, endMs: 3_000 },
      evidenceIds: ["ocr-panel"],
      explanation: "OCR 识别到设置区文字；正式成片前仍需作者确认是否包含私密信息。",
    },
  ],
};

export const directorProviderOptions: Array<{
  kind: DirectorProviderKind;
  label: string;
  detail: string;
  capability: string;
}> = [
  { kind: "openAi", label: "OpenAI", detail: "文本 + 关键帧", capability: "支持结构化输出和已确认关键帧" },
  { kind: "deepSeek", label: "DeepSeek", detail: "仅本地文本证据", capability: "不上传图片，只发送证据摘要" },
  { kind: "custom", label: "兼容端点", detail: "HTTPS / localhost", capability: "可接入 OpenAI 兼容协议" },
];

export function createDirectorReview(): Record<string, DirectorReviewItem> {
  return Object.fromEntries(
    directorDemoPlan.suggestions.map((suggestion) => [suggestion.id, { status: "pending", locked: false }]),
  );
}

export function formatDirectorTime(valueMs: number) {
  const seconds = Math.max(0, valueMs) / 1000;
  return `00:${seconds.toFixed(1).padStart(4, "0")}`;
}

export function formatIntent(intent: DirectorIntent) {
  return { introduce: "建立上下文", action: "执行操作", inspect: "查看细节", result: "确认结果" }[intent];
}

export function formatEvidenceKind(kind: DirectorEvidenceKind) {
  return { frame: "帧", ocr: "字", change: "变", event: "点" }[kind];
}

export function formatRiskKind(kind: DirectorRisk["kind"]) {
  return {
    textTooSmall: "文字过小",
    resultNotConfirmed: "结果未确认",
    possiblePrivateInformation: "疑似隐私",
  }[kind];
}

export function rangesTouch(left: DirectorRange, right: DirectorRange) {
  return left.startMs < right.endMs && right.startMs < left.endMs;
}
