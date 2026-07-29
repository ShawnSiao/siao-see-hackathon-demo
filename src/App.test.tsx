import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.setItem("siaosee-hackathon-tour-v1", "complete");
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

  it("runs the interactive onboarding through the product workflow", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    expect(await screen.findByRole("dialog", { name: "1 分钟了解 SiaoSee" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "开始引导" }));

    expect(screen.getByRole("heading", { name: "开始一次模拟录制" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /从模拟录制开始/ }));
    await user.click(screen.getByRole("button", { name: "开始模拟录制" }));
    await user.click(screen.getByRole("button", { name: "停止录制" }));

    expect(screen.getByRole("heading", { name: "查看自动镜头结果" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByRole("heading", { name: "理解事件时间线" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "下一步" }));

    await user.click(screen.getByRole("button", { name: "导出成片" }));
    await user.click(screen.getByRole("button", { name: "开始模拟导出" }));

    expect(screen.getByRole("dialog", { name: "已走完整个流程" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "完成并自由体验" }));
    expect(window.localStorage.getItem("siaosee-hackathon-tour-v1")).toBe("complete");
  });

  it("can close and reopen the onboarding from the top bar", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    expect(await screen.findByRole("dialog", { name: "1 分钟了解 SiaoSee" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "关闭新手引导" }));
    expect(screen.queryByRole("dialog", { name: "1 分钟了解 SiaoSee" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "新手引导" }));
    expect(screen.getByRole("dialog", { name: "1 分钟了解 SiaoSee" })).toBeInTheDocument();
  });

  it("returns to the previous product stage from the guide", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    await user.click(await screen.findByRole("button", { name: "开始引导" }));
    await user.click(screen.getByRole("button", { name: /从模拟录制开始/ }));
    expect(screen.getByRole("dialog", { name: "确认录制选项" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByRole("dialog", { name: "开始一次模拟录制" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "让录屏理解每一次点击" })).toBeInTheDocument();
  });
});
