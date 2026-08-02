import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.setItem("siaosee-hackathon-tour-v2", "complete");
  });

  it("opens the deterministic camera editor from the project screen", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "让录屏理解每一次点击" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /直接体验自动镜头/ }));

    expect(screen.getByRole("region", { name: "画面编辑" })).toBeInTheDocument();
    expect(screen.getByText(/确定性镜头 V2/)).toBeInTheDocument();
  });

  it("switches the editor canvas to portrait", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /直接体验自动镜头/ }));
    await user.click(screen.getByRole("button", { name: "9:16" }));

    expect(screen.getByRole("button", { name: "9:16" })).toHaveAttribute("aria-pressed", "true");
  });

  it("completes the simulated recording flow and opens export", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /从模拟录制开始/ }));
    expect(screen.getByRole("heading", { name: "选择需要记录的画面" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "开始模拟录制" }));
    expect(screen.getByRole("region", { name: "正在模拟录制" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "停止录制" }));
    await user.click(screen.getByRole("button", { name: "导出成片" }));

    expect(screen.getByRole("heading", { name: "生成录屏成片" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "开始模拟导出" })).toBeEnabled();
  });

  it("guides first-time visitors through the differentiating camera features", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    expect(
      await screen.findByRole("dialog", { name: "先看 SiaoSee 有什么不同" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /核心亮点导览/ }));

    expect(screen.getByRole("region", { name: "画面编辑" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "播放自动镜头" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "播放预览" }));

    expect(screen.getByRole("dialog", { name: "对比原始画面" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "原始画面" }));
    expect(screen.getByRole("button", { name: "原始画面" })).toHaveAttribute("aria-pressed", "true");

    expect(screen.getByRole("dialog", { name: "切换镜头风格" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "强调" }));

    expect(screen.getByRole("dialog", { name: "查看镜头依据" })).toBeInTheDocument();
    const firstCamera = document.querySelector<HTMLElement>('[data-tour="camera-source"]');
    expect(firstCamera).not.toBeNull();
    await user.click(firstCamera!);

    expect(screen.getByRole("dialog", { name: "人工修正自动结果" })).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new CustomEvent("siaosee:camera-edited"));
    });

    expect(
      await screen.findByRole("dialog", { name: "改成竖屏成片" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "9:16" }));

    expect(
      await screen.findByRole("dialog", { name: "让 AI 理解这段教程" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "AI 导演审阅" }));

    expect(screen.getByRole("dialog", { name: "选择模型能力" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /OpenAI/ }));

    expect(screen.getByRole("dialog", { name: "只提交可解释证据" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /生成本地证据/ }));

    expect(screen.getByRole("dialog", { name: "确认教程目标" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /推断教程目标/ }));

    expect(screen.getByRole("dialog", { name: "生成导演计划" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /确认并生成导演计划/ }));

    expect(screen.getByRole("dialog", { name: "点击依据，回到原片" })).toBeInTheDocument();
    await user.click(document.querySelector<HTMLElement>('[data-tour="director-evidence"]')!);

    expect(screen.getByRole("dialog", { name: "采纳后才成为作者镜头" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "采纳" }));

    expect(screen.getByRole("dialog", { name: "分别检查横版和竖版" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "9:16" }));

    expect(screen.getByRole("dialog", { name: "AI 导演创新已体验" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "继续自由体验" }));
    expect(window.localStorage.getItem("siaosee-hackathon-tour-v2")).toBe("complete");
  });

  it("keeps the original feature tour as its own route", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    await user.click(await screen.findByRole("button", { name: /原有功能导览/ }));
    expect(screen.getByRole("dialog", { name: "播放自动镜头" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "播放预览" }));
    await user.click(screen.getByRole("button", { name: "原始画面" }));
    await user.click(screen.getByRole("button", { name: "强调" }));
    await user.click(document.querySelector<HTMLElement>('[data-tour="camera-source"]')!);
    act(() => {
      window.dispatchEvent(new CustomEvent("siaosee:camera-edited"));
    });
    expect(
      await screen.findByRole("dialog", { name: "改成竖屏成片" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "9:16" }));

    expect(screen.getByRole("dialog", { name: "原有核心功能已体验" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "再看 AI 导演创新" }));
    expect(screen.getByRole("dialog", { name: "让 AI 理解这段教程" })).toBeInTheDocument();
  });

  it("exposes the new AI Director guide as a separate highlight route", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    await user.click(await screen.findByRole("button", { name: /AI 导演创新导览/ }));
    expect(screen.getByRole("dialog", { name: "让 AI 理解这段教程" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "画面编辑" })).toBeInTheDocument();
  });

  it("keeps the complete recording workflow as a separate guide route", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    await user.click(
      await screen.findByRole("button", { name: /完整操作流程/ }),
    );
    expect(screen.getByRole("dialog", { name: "进入模拟录制" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /从模拟录制开始/ }));
    await user.click(screen.getByRole("button", { name: "开始模拟录制" }));
    await user.click(screen.getByRole("button", { name: "停止录制" }));
    await user.click(screen.getByRole("button", { name: "导出成片" }));
    await user.click(screen.getByRole("button", { name: "开始模拟导出" }));

    expect(screen.getByRole("dialog", { name: "完整流程已走完" })).toBeInTheDocument();
  });

  it("can close and reopen the feature guide from the top bar", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    expect(
      await screen.findByRole("dialog", { name: "先看 SiaoSee 有什么不同" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "关闭功能导览" }));
    expect(
      screen.queryByRole("dialog", { name: "先看 SiaoSee 有什么不同" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "功能导览" }));
    expect(
      screen.getByRole("dialog", { name: "先看 SiaoSee 有什么不同" }),
    ).toBeInTheDocument();
  });
});
