import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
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
});
