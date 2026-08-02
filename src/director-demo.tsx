import {
  Check,
  ChevronRight,
  CircleAlert,
  Eye,
  Film,
  Info,
  KeyRound,
  Lock,
  Pause,
  Play,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DIRECTOR_DURATION_MS,
  createDirectorReview,
  directorDemoPlan,
  directorProviderOptions,
  formatDirectorTime,
  formatEvidenceKind,
  formatIntent,
  formatRiskKind,
  rangesTouch,
  type DirectorProviderKind,
  type DirectorReviewItem,
  type DirectorReviewStatus,
  type DirectorSuggestion,
  type DirectorTarget,
} from "./director";

export const DIRECTOR_EVIDENCE_SELECTED_EVENT = "siaosee:director-evidence-selected";
export const DIRECTOR_ACCEPTED_EVENT = "siaosee:director-accepted";

type DirectorButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "ghost" | "danger";
};

function DirectorButton({ variant = "default", className = "", ...props }: DirectorButtonProps) {
  return <button className={`ui-button ${variant} ${className}`.trim()} {...props} />;
}

type DirectorAnalysisViewProps = {
  onBack: () => void;
  onComplete: () => void;
};

export function DirectorAnalysisView({ onBack, onComplete }: DirectorAnalysisViewProps) {
  const [providerKind, setProviderKind] = useState<DirectorProviderKind>("openAi");
  const [evidenceReady, setEvidenceReady] = useState(false);
  const [goalReady, setGoalReady] = useState(false);
  const [approvedFrames, setApprovedFrames] = useState(16);
  const [goalTitle, setGoalTitle] = useState(directorDemoPlan.goal.title);
  const [goalAudience, setGoalAudience] = useState(directorDemoPlan.goal.audience);
  const [goalSummary, setGoalSummary] = useState(directorDemoPlan.goal.summary);
  const provider = directorProviderOptions.find((item) => item.kind === providerKind) ?? directorProviderOptions[0];
  const sendsImages = providerKind === "openAi";
  const progress = goalReady ? 3 : evidenceReady ? 2 : 1;

  const chooseProvider = (kind: DirectorProviderKind) => {
    setProviderKind(kind);
    setEvidenceReady(false);
    setGoalReady(false);
    setApprovedFrames(kind === "openAi" ? 16 : 0);
  };

  const prepareEvidence = () => {
    setEvidenceReady(true);
    setApprovedFrames(sendsImages ? 16 : 0);
  };

  return (
    <section className="director-analysis workspace-stage" aria-label="AI 导演分析确认">
      <header className="director-analysis-header">
        <button className="director-back" onClick={onBack}>
          <ChevronRight size={16} className="director-back-icon" />
          返回镜头编辑
        </button>
        <div className="director-analysis-title">
          <span><Sparkles size={15} />AI 教程导演</span>
          <strong>{directorDemoPlan.target === "portrait" ? "竖版观众计划" : "横版观众计划"}</strong>
        </div>
        <span className="director-simulated-badge">赛事模拟 · 不调用模型</span>
      </header>

      <div className="analysis-steps" aria-label="分析进度">
        {["供应商", "数据确认", "教程目标", "导演计划"].map((label, index) => (
          <span key={label} data-active={index === progress} data-done={index < progress}>
            {index < progress ? <Check size={13} /> : index + 1}
            {label}
          </span>
        ))}
      </div>

      <main className="director-analysis-grid">
        <section className="analysis-card provider-card">
          <p className="section-kicker">01 · 模型供应商</p>
          <h1>选择模型能力，先看清数据边界</h1>
          <p className="analysis-lead">正式桌面版会把模型配置、协议和能力写入计划快照；赛事版只展示这段决策。</p>
          <div className="provider-tabs" role="tablist" aria-label="模型供应商">
            {directorProviderOptions.map((item) => (
              <button
                key={item.kind}
                data-active={providerKind === item.kind}
                data-tour={item.kind === "openAi" ? "analysis-provider" : undefined}
                role="tab"
                aria-selected={providerKind === item.kind}
                onClick={() => chooseProvider(item.kind)}
              >
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </button>
            ))}
          </div>
          <div className="provider-config-preview">
            <div><span>模型</span><strong>{providerKind === "openAi" ? "demo-gpt-4.1-mini" : providerKind === "deepSeek" ? "deepseek-chat" : "model-name"}</strong></div>
            <div><span>能力</span><strong>{provider.capability}</strong></div>
            <div><span>凭据</span><strong><ShieldCheck size={14} />赛事内置配置</strong></div>
          </div>
          <div className="provider-safety-note">
            <KeyRound size={15} />
            <span>正式版 API Key 只写入 Windows 凭据管理器；本赛事版不接受、不保存任何 Key。</span>
          </div>
        </section>

        <section className="analysis-card evidence-card">
          <p className="section-kicker">02 · 待分析数据</p>
          <h2>先生成本地证据，再决定交给模型什么</h2>
          <div className="analysis-range-row">
            <label>开始（秒）<input type="number" value="0" readOnly /></label>
            <span>—</span>
            <label>结束（秒）<input type="number" value="18" readOnly /></label>
          </div>
          <ul className="analysis-evidence-list">
            <li><Check size={14} />交互事件与画面变化摘要</li>
            <li><Check size={14} />Windows OCR 文本和归一化位置</li>
            <li>{sendsImages ? <Eye size={14} /> : <X size={14} />}{sendsImages ? "经确认的降采样关键帧" : "当前供应商只接收文本证据"}</li>
            <li><X size={14} />原始录屏与音频永不上传</li>
          </ul>
          <DirectorButton variant="primary" data-tour="analysis-evidence" onClick={prepareEvidence}>
            <ScanSearch size={15} />
            {evidenceReady ? "已生成本地证据" : "生成本地证据（模拟）"}
          </DirectorButton>
          {evidenceReady ? (
            <div className="evidence-summary" role="status">
              <strong>{directorDemoPlan.coverage.sampledFrames} 帧 · {directorDemoPlan.coverage.ocrWords} 个 OCR 词 · {directorDemoPlan.coverage.includedEvents} 个事件</strong>
              <small>范围 0–18 秒 · {directorDemoPlan.coverage.changedRegions} 个画面变化区域</small>
            </div>
          ) : null}
        </section>

        {evidenceReady ? (
          <section className="analysis-card frame-consent">
            <p className="section-kicker">关键帧逐张确认</p>
            <h2>{sendsImages ? "只把确认过的帧交给模型" : "当前供应商不上传图片"}</h2>
            <p>{sendsImages ? `已选择 ${approvedFrames}/16 张；点击缩略图可以模拟移除。` : "DeepSeek 模式只接收 OCR、事件与变化区域摘要。"}</p>
            {sendsImages ? (
              <div className="frame-strip" aria-label="待确认关键帧">
                {Array.from({ length: 6 }, (_, index) => {
                  const selected = index < Math.ceil(approvedFrames / 3);
                  return <button key={index} data-approved={selected} onClick={() => setApprovedFrames((current) => selected ? Math.max(0, current - 3) : Math.min(16, current + 3))}>
                    <span className={`frame-thumb frame-thumb-${index + 1}`} />
                    <small>{index * 3 + 1}s · {selected ? "上传" : "移除"}</small>
                  </button>;
                })}
              </div>
            ) : (
              <div className="text-only-seal"><ShieldCheck size={26} /><strong>0 张图片上传</strong></div>
            )}
            <DirectorButton variant="primary" data-tour="analysis-goal" onClick={() => setGoalReady(true)}>
              <Sparkles size={15} />
              {goalReady ? "已推断教程目标" : "推断教程目标（模拟）"}
            </DirectorButton>
          </section>
        ) : null}

        {goalReady ? (
          <section className="analysis-card goal-confirm">
            <p className="section-kicker">03 · 确认教程目标</p>
            <h2>模型提出方向，作者确认含义</h2>
            <label>目标名称<input value={goalTitle} onChange={(event) => setGoalTitle(event.target.value)} /></label>
            <label>目标观众<input value={goalAudience} onChange={(event) => setGoalAudience(event.target.value)} /></label>
            <label>教学摘要<textarea value={goalSummary} onChange={(event) => setGoalSummary(event.target.value)} /></label>
            <div className="goal-confidence"><span>模型置信度</span><strong>{Math.round(directorDemoPlan.goal.confidence * 100)}%</strong><small>需作者确认 · 依据来自本地事件和 OCR</small></div>
            <DirectorButton variant="primary" data-tour="analysis-plan" onClick={onComplete}>
              <ChevronRight size={15} />确认并生成导演计划
            </DirectorButton>
          </section>
        ) : null}
      </main>

      <footer className="director-analysis-footer">
        <Info size={14} />
        网络不可用或未配置模型时，可返回使用确定性镜头 V2；当前演示不会修改项目或生成媒体。
      </footer>
    </section>
  );
}

type DirectorWorkspaceViewProps = {
  onBack: () => void;
  onApplied: (count: number) => void;
};

export function DirectorWorkspaceView({ onBack, onApplied }: DirectorWorkspaceViewProps) {
  const [review, setReview] = useState(createDirectorReview);
  const [selectedId, setSelectedId] = useState(directorDemoPlan.suggestions[0].id);
  const [activeEvidenceId, setActiveEvidenceId] = useState<string | null>(null);
  const [audience, setAudience] = useState<DirectorTarget>("landscape");
  const [currentMs, setCurrentMs] = useState(700);
  const [playing, setPlaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftZoom, setDraftZoom] = useState(directorDemoPlan.suggestions[0].zoom);
  const [acknowledgedRisks, setAcknowledgedRisks] = useState<string[]>([]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setCurrentMs((value) => {
        const next = value + 80;
        if (next >= DIRECTOR_DURATION_MS) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [playing]);

  const selected = directorDemoPlan.suggestions.find((item) => item.id === selectedId) ?? directorDemoPlan.suggestions[0];
  const selectedReview = review[selected.id];
  const selectedRisks = directorDemoPlan.risks.filter((risk) => rangesTouch(risk.range, selected.range));
  const acceptedCount = Object.values(review).filter((item) => item.status === "accepted" || item.status === "modified").length;
  const pendingCount = Object.values(review).filter((item) => item.status === "pending").length;

  const selectSuggestion = (suggestion: DirectorSuggestion) => {
    setSelectedId(suggestion.id);
    setCurrentMs(suggestion.range.startMs);
    setDraftZoom(suggestion.zoom);
    setEditing(false);
  };

  const selectEvidence = (evidenceId: string) => {
    const evidence = directorDemoPlan.evidence.find((item) => item.id === evidenceId);
    if (!evidence) return;
    setActiveEvidenceId(evidenceId);
    setCurrentMs(evidence.range.startMs);
    window.dispatchEvent(new CustomEvent(DIRECTOR_EVIDENCE_SELECTED_EVENT));
  };

  const saveStatus = (status: DirectorReviewStatus, suggestionId = selected.id, modifiedZoom?: number) => {
    const current = review[suggestionId];
    if (current.locked) return;
    const next: DirectorReviewItem = { status, locked: false };
    setReview((value) => ({ ...value, [suggestionId]: modifiedZoom ? { ...next, modifiedZoom } : next }));
    const nextCount = Object.entries(review).filter(([id, item]) => {
      if (id === suggestionId) return status === "accepted" || status === "modified";
      return item.status === "accepted" || item.status === "modified";
    }).length;
    onApplied(nextCount);
    if (status === "accepted" || status === "modified") window.dispatchEvent(new CustomEvent(DIRECTOR_ACCEPTED_EVENT));
  };

  const applyAllEligible = () => {
    const nextReview = Object.fromEntries(Object.entries(review).map(([id, item]) => {
      const suggestion = directorDemoPlan.suggestions.find((candidate) => candidate.id === id);
      return [id, item.locked || !suggestion || suggestion.confidence < 0.7 ? item : { ...item, status: "accepted" as const }];
    }));
    setReview(nextReview);
    const count = Object.values(nextReview).filter((item) => item.status === "accepted" || item.status === "modified").length;
    onApplied(count);
    window.dispatchEvent(new CustomEvent(DIRECTOR_ACCEPTED_EVENT));
  };

  const toggleLock = () => {
    setReview((value) => ({ ...value, [selected.id]: { ...value[selected.id], locked: !value[selected.id].locked } }));
  };

  const toggleRisk = (riskId: string) => {
    setAcknowledgedRisks((current) => current.includes(riskId) ? current.filter((id) => id !== riskId) : [...current, riskId]);
  };

  const saveModification = () => {
    saveStatus("modified", selected.id, draftZoom);
    setEditing(false);
  };

  return (
    <section className="director-workspace workspace-stage" aria-label="AI 导演审阅">
      <header className="director-commandbar">
        <button className="director-back" data-tour="director-back" onClick={onBack}><ChevronRight size={16} className="director-back-icon" />镜头编辑</button>
        <div className="director-title">
          <span><Sparkles size={15} />AI 教程导演</span>
          <strong>{directorDemoPlan.goal.title}</strong>
          <small>{directorDemoPlan.provider.label} · {directorDemoPlan.provider.model} · 静态计划样例</small>
        </div>
        <div className="director-progress" aria-label={`已审阅 ${directorDemoPlan.suggestions.length - pendingCount} 条，共 ${directorDemoPlan.suggestions.length} 条`}>
          <span>{acceptedCount} 已采纳</span>
          <div><i style={{ transform: `scaleX(${(directorDemoPlan.suggestions.length - pendingCount) / directorDemoPlan.suggestions.length})` }} /></div>
          <span>{pendingCount} 待审</span>
        </div>
        <div className="director-command-actions">
          <div className="audience-switch" aria-label="观众视角">
            <button aria-pressed={audience === "landscape"} onClick={() => setAudience("landscape")}>16:9</button>
            <button data-tour="director-portrait" aria-pressed={audience === "portrait"} onClick={() => setAudience("portrait")}>9:16</button>
          </div>
          <DirectorButton variant="primary" onClick={applyAllEligible}>采纳可用建议</DirectorButton>
        </div>
      </header>

      {audience === "portrait" ? <div className="audience-plan-notice" role="status">已切换到竖版观众视角；焦点、可读性和风险需要单独复核。</div> : null}

      <div className="director-main">
        <aside className="director-scenes" aria-label="教学步骤">
          <div className="director-section-label"><span>场景条</span><small>{directorDemoPlan.steps.length} 个教学步骤</small></div>
          <ol>
            {directorDemoPlan.steps.map((step, index) => {
              const suggestion = directorDemoPlan.suggestions.find((item) => item.stepId === step.id);
              const status = suggestion ? review[suggestion.id] : undefined;
              return <li key={step.id}><button data-active={suggestion?.id === selectedId} data-status={status?.status ?? "pending"} onClick={() => { if (suggestion) selectSuggestion(suggestion); setCurrentMs(step.range.startMs); }}>
                <span className="scene-index">{String(index + 1).padStart(2, "0")}</span>
                <span><strong>{step.label}</strong><small>{formatIntent(step.intent)} · {formatDirectorTime(step.range.startMs)}</small></span>
                {status?.locked ? <Lock size={12} /> : <ChevronRight size={13} />}
              </button></li>;
            })}
          </ol>
          <div className="director-goal-note"><span>教程目标</span><p>{directorDemoPlan.goal.summary}</p><small>面向：{directorDemoPlan.goal.audience}</small></div>
        </aside>

        <div className="director-stage-column">
          <div className="director-stage" data-aspect={audience}>
            <div className="audience-matte" aria-hidden="true" />
            <div className="director-media-frame">
              <DirectorMockScene />
              <div className="director-focus-rect" style={rectStyle(selected.focus)}><span>{(selectedReview.modifiedZoom ?? selected.zoom).toFixed(1)}×</span></div>
              {activeEvidenceId ? (() => {
                const evidence = directorDemoPlan.evidence.find((item) => item.id === activeEvidenceId);
                return evidence?.bounds ? <div className="director-evidence-target" style={rectStyle(evidence.bounds)} aria-hidden="true" /> : null;
              })() : null}
              {activeEvidenceId ? <div className="evidence-beam" aria-hidden="true"><span /></div> : null}
            </div>
            <div className="audience-safe-area" aria-hidden="true"><span>观众可读区域</span></div>
            <div className="director-stage-meta"><span>{audience === "portrait" ? "竖版观众视角" : "横版观众视角"}</span><span>焦点 {Math.round(selected.focus.width)}% × {Math.round(selected.focus.height)}%</span></div>
          </div>
          <div className="director-playback">
            <button aria-label={playing ? "暂停导演预览" : "播放导演预览"} onClick={() => setPlaying((value) => !value)}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
            <strong>{formatDirectorTime(currentMs)}</strong>
            <input aria-label="导演预览播放头" type="range" min="0" max={DIRECTOR_DURATION_MS} step="50" value={currentMs} onChange={(event) => setCurrentMs(Number(event.target.value))} />
            <span>{formatDirectorTime(DIRECTOR_DURATION_MS)}</span>
          </div>
        </div>

        <aside className="director-review" aria-label="建议审阅">
          <div className="review-heading"><div><span className="review-type">{formatIntent(selected.intent)}</span><strong>{selected.explanation}</strong></div><span className="confidence" data-low={selected.confidence < 0.7}>{Math.round(selected.confidence * 100)}%</span></div>
          <div className="review-metrics"><span><small>时间</small>{formatDirectorTime(selected.range.startMs)}–{formatDirectorTime(selected.range.endMs)}</span><span><small>缩放</small>{(selectedReview.modifiedZoom ?? selected.zoom).toFixed(1)}×</span><span data-risk={selectedRisks.length > 0}><small>风险</small>{selectedRisks.length}</span></div>
          <section className="evidence-panel">
            <div className="director-section-label"><span>判断依据</span><small>点击定位</small></div>
            {selected.evidenceIds.map((evidenceId, index) => {
              const evidence = directorDemoPlan.evidence.find((item) => item.id === evidenceId);
              if (!evidence) return null;
              return <button key={evidence.id} data-tour={selected.id === directorDemoPlan.suggestions[0].id && index === 0 ? "director-evidence" : undefined} data-active={evidence.id === activeEvidenceId} onClick={() => selectEvidence(evidence.id)}>
                <span>{formatEvidenceKind(evidence.kind)}</span><strong>{formatDirectorTime(evidence.range.startMs)} · {evidence.label}</strong><ChevronRight size={13} />
              </button>;
            })}
          </section>
          <section className="risk-panel" aria-label="观看风险">
            <div className="director-section-label"><span>观看风险</span><small>{directorDemoPlan.risks.length} 项 · 不阻止导出</small></div>
            {directorDemoPlan.risks.map((risk) => {
              const acknowledged = acknowledgedRisks.includes(risk.id);
              return <article key={risk.id} data-touching={rangesTouch(risk.range, selected.range)} data-acknowledged={acknowledged}>
                <button className="risk-jump" onClick={() => { const suggestion = directorDemoPlan.suggestions.find((item) => rangesTouch(item.range, risk.range)); if (suggestion) selectSuggestion(suggestion); selectEvidence(risk.evidenceIds[0]); }}><span>{formatRiskKind(risk.kind)}</span><strong>{risk.explanation}</strong><small>{formatDirectorTime(risk.range.startMs)} · 建议人工确认</small></button>
                <button className="risk-ack" aria-pressed={acknowledged} onClick={() => toggleRisk(risk.id)}>{acknowledged ? "已人工确认" : "标记为已确认"}</button>
              </article>;
            })}
          </section>
          <div className="coverage-note"><span>分析覆盖</span><strong>{directorDemoPlan.coverage.sampledFrames} 帧 · {directorDemoPlan.coverage.ocrWords} 个 OCR 词 · {directorDemoPlan.coverage.includedEvents}/{directorDemoPlan.coverage.sourceEvents} 个事件</strong><small>完整分析范围 · {directorDemoPlan.provider.capability}</small></div>
          {editing ? <section className="suggestion-editor" aria-label="修改镜头建议"><label>缩放倍率 <output>{draftZoom.toFixed(1)}×</output><input type="range" min="1.05" max="2.5" step="0.05" value={draftZoom} onChange={(event) => setDraftZoom(Number(event.target.value))} /></label><div><DirectorButton onClick={saveModification}>保存修改</DirectorButton><DirectorButton variant="ghost" onClick={() => setEditing(false)}>取消</DirectorButton></div></section> : null}
          <div className="review-actions" data-status={selectedReview.status}>
            <DirectorButton variant="primary" data-tour="director-accept" disabled={selectedReview.locked} onClick={() => saveStatus("accepted")}><Check size={15} />{selectedReview.status === "accepted" ? "已采纳" : "采纳"}</DirectorButton>
            <DirectorButton disabled={selectedReview.locked} onClick={() => { setDraftZoom(selectedReview.modifiedZoom ?? selected.zoom); setEditing(true); }}>修改</DirectorButton>
            <DirectorButton variant="ghost" disabled={selectedReview.locked} onClick={() => saveStatus("rejected")}><X size={15} />拒绝</DirectorButton>
            <button className="review-lock" aria-pressed={selectedReview.locked} onClick={toggleLock}>{selectedReview.locked ? <Lock size={15} /> : <Unlock size={15} />}{selectedReview.locked ? "已锁定" : "锁定"}</button>
          </div>
          <p className="review-safety">AI 只生成建议。采纳后才转换为可撤销的作者镜头。</p>
        </aside>
      </div>

      <DirectorTimeline selectedId={selectedId} review={review} currentMs={currentMs} onSelect={selectSuggestion} onSeek={setCurrentMs} />
    </section>
  );
}

function DirectorTimeline({ selectedId, review, currentMs, onSelect, onSeek }: {
  selectedId: string;
  review: Record<string, DirectorReviewItem>;
  currentMs: number;
  onSelect: (suggestion: DirectorSuggestion) => void;
  onSeek: (value: number) => void;
}) {
  const ticks = useMemo(() => Array.from({ length: 7 }, (_, index) => DIRECTOR_DURATION_MS * index / 6), []);
  const cameraSegments = [
    { id: "auto-1", startMs: 1_150, endMs: 4_900, label: "V2" },
    { id: "auto-2", startMs: 6_050, endMs: 8_950, label: "V2" },
    { id: "manual-3", startMs: 9_300, endMs: 12_650, label: "作者" },
    { id: "auto-4", startMs: 13_500, endMs: 17_500, label: "V2" },
  ];
  return <div className="director-timeline" aria-label="导演时间线">
    <div className="director-ruler"><span />{ticks.map((tick) => <time key={tick}>{formatDirectorTime(tick)}</time>)}</div>
    <DirectorTrack label="教学步骤" className="step-track">{directorDemoPlan.steps.map((step) => <button key={step.id} style={rangeStyle(step.range)} onClick={() => onSeek(step.range.startMs)}>{step.label}</button>)}</DirectorTrack>
    <DirectorTrack label="AI 建议" className="ai-track">{directorDemoPlan.suggestions.map((suggestion) => <button key={suggestion.id} data-selected={suggestion.id === selectedId} data-status={review[suggestion.id].status} onClick={() => onSelect(suggestion)} style={rangeStyle(suggestion.range)}><span>{suggestion.zoom.toFixed(1)}×</span></button>)}</DirectorTrack>
    <DirectorTrack label="确定性镜头" className="camera-track">{cameraSegments.map((segment) => <span key={segment.id} style={rangeStyle({ startMs: segment.startMs, endMs: segment.endMs })}>{segment.label}</span>)}</DirectorTrack>
    <DirectorTrack label="交互事件" className="events-track">{directorDemoPlan.evidence.filter((item) => item.kind === "event").map((event) => <i key={event.id} style={{ left: `${event.range.startMs / DIRECTOR_DURATION_MS * 100}%`, height: `${event.id === "event-scroll" ? 62 : 88}%` }} />)}</DirectorTrack>
    <button className="director-timeline-hit" aria-label="导演时间线播放头" onClick={(event) => { const bounds = event.currentTarget.getBoundingClientRect(); onSeek(Math.round((event.clientX - bounds.left) / bounds.width * DIRECTOR_DURATION_MS)); }} />
    <div className="director-playhead" style={{ left: `calc(112px + (100% - 124px) * ${currentMs / DIRECTOR_DURATION_MS})` }} aria-hidden="true" />
  </div>;
}

function DirectorTrack({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return <div className={`director-track ${className}`}><span className="director-track-label">{label}</span><div>{children}</div></div>;
}

function rangeStyle(range: { startMs: number; endMs: number }) {
  return { left: `${range.startMs / DIRECTOR_DURATION_MS * 100}%`, width: `${Math.max(0.8, (range.endMs - range.startMs) / DIRECTOR_DURATION_MS * 100)}%` };
}

function rectStyle(rect: { x: number; y: number; width: number; height: number }) {
  return { left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.width}%`, height: `${rect.height}%` };
}

function DirectorMockScene() {
  return <div className="director-mock-scene" aria-hidden="true">
    <div className="director-mock-topbar"><span className="director-mock-logo"><Sparkles size={11} /></span><strong>SiaoCut</strong><span className="director-mock-tag">教程项目</span><i /><span className="director-mock-export">导出</span></div>
    <div className="director-mock-body">
      <aside className="director-mock-sidebar"><span className="is-active" /><span /><span /><span /></aside>
      <section className="director-mock-content">
        <div className="director-mock-heading"><strong>字幕设置</strong><span>教程片段 · 00:18</span></div>
        <div className="director-mock-video"><div className="director-mock-window"><span /><span /><span /><div><b /><b /><b /></div></div></div>
        <div className="director-mock-timeline"><i /><i /><i /><i /><i /><i /></div>
      </section>
      <aside className="director-mock-inspector"><strong>字幕设置</strong><span /><span /><span /><div><i /><i /></div></aside>
    </div>
  </div>;
}
