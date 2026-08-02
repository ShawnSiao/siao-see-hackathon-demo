import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.setItem("siaosee-hackathon-tour-v3", "complete");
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

  it("opens one unified guide that introduces all four product modules", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    expect(
      await screen.findByRole("dialog", { name: "一条导览看懂 SiaoSee" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("四个产品模块")).toHaveTextContent("01项目02录制03编辑04导演");
    expect(screen.getByRole("dialog")).toHaveTextContent("产品亮点");
    expect(screen.getByRole("dialog")).not.toHaveTextContent("赛事评审");
    expect(screen.getByRole("dialog")).not.toHaveTextContent("选择路线");
    expect(screen.queryByRole("button", { name: /原有功能导览/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /AI 导演创新导览/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByRole("dialog", { name: "项目：从一个真实教程开始" })).toBeInTheDocument();
  });

  it("guides reviewers through recording, editing, AI Director, and export in one path", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    await user.click(await screen.findByRole("button", { name: "下一步" }));
    expect(screen.getByRole("dialog", { name: "项目：从一个真实教程开始" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /从模拟录制开始/ }));
    expect(screen.getByRole("dialog", { name: "录制：先选择要记录的目标" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "开始模拟录制" }));

    expect(screen.getByRole("dialog", { name: "录制：画面和交互事件同步记录" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "停止录制" }));

    expect(screen.getByRole("dialog", { name: "编辑：镜头跟着每一次点击自动变化" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "播放预览" }));
    expect(screen.getByRole("dialog", { name: "编辑：对比原始画面和自动镜头" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "原始画面" }));
    expect(screen.getByRole("dialog", { name: "编辑：同一份录制可以生成不同镜头语言" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "强调" }));

    expect(screen.getByRole("dialog", { name: "编辑：每个镜头都有可解释的来源依据" })).toBeInTheDocument();
    await user.click(document.querySelector<HTMLElement>('[data-tour="camera-source"]')!);
    expect(screen.getByRole("dialog", { name: "编辑：自动结果仍由作者掌控" })).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new CustomEvent("siaosee:camera-edited"));
    });
    expect(
      await screen.findByRole("dialog", { name: "编辑：一份素材适配横屏和竖屏" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "9:16" }));

    expect(screen.getByRole("dialog", { name: "编辑：事件轨、画布和点击高亮都能独立调整" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /隐藏事件|显示事件/ }));

    expect(screen.getByRole("dialog", { name: "AI 导演：让模型理解这段教程" })).toBeInTheDocument();
    expect(screen.getByText("创新亮点")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "AI 导演审阅" }));

    expect(screen.getByRole("dialog", { name: "AI 导演：先选择模型能力和数据边界" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /OpenAI/ }));
    expect(screen.getByRole("dialog", { name: "AI 导演：先生成可解释的本地证据" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /生成本地证据/ }));
    expect(screen.getByRole("dialog", { name: "AI 导演：模型提出目标，作者确认含义" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /推断教程目标/ }));
    expect(screen.getByRole("dialog", { name: "AI 导演：把理解变成可审阅的导演计划" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /确认并生成导演计划/ }));

    expect(screen.getByRole("dialog", { name: "AI 导演：点击依据，回到原片验证判断" })).toBeInTheDocument();
    await user.click(document.querySelector<HTMLElement>('[data-tour="director-evidence"]')!);
    expect(screen.getByRole("dialog", { name: "AI 导演：采纳后才成为作者镜头" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "采纳" }));
    expect(screen.getByRole("dialog", { name: "AI 导演：重新审阅竖版观众视角" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "9:16" }));
    expect(screen.getByRole("dialog", { name: "导演：回到编辑，保留作者决定" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "镜头编辑" }));

    expect(screen.getByRole("dialog", { name: "导出：把审阅后的版本交给成片设置" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "导出成片" }));
    expect(screen.getByRole("dialog", { name: "导出：完成一次可验证的结果闭环" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "开始模拟导出" }));

    expect(screen.getByRole("dialog", { name: "SiaoSee 产品导览完成" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "继续自由体验" }));
    expect(window.localStorage.getItem("siaosee-hackathon-tour-v3")).toBe("complete");
  });

  it("can close and reopen the unified guide from the top bar", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    render(<App />);

    expect(
      await screen.findByRole("dialog", { name: "一条导览看懂 SiaoSee" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "关闭功能导览" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "功能导览" }));
    expect(screen.getByRole("dialog", { name: "一条导览看懂 SiaoSee" })).toBeInTheDocument();
  });
});
