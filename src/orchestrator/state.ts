import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { GlobalState } from "../types";

export class StateManager {
  private baseDir: string;

  constructor(baseDir: string = "jobs") {
    this.baseDir = baseDir;
  }

  private getJobPath(jobId: string): string {
    return join(this.baseDir, jobId, "state.json");
  }

  private getJobDir(jobId: string): string {
    return join(this.baseDir, jobId);
  }

  async loadState(jobId: string): Promise<GlobalState | null> {
    try {
      const data = await readFile(this.getJobPath(jobId), "utf-8");
      return JSON.parse(data) as GlobalState;
    } catch (e: any) {
      if (e.code === "ENOENT") {
        return null;
      }
      throw e;
    }
  }

  async saveState(state: GlobalState): Promise<void> {
    await mkdir(this.getJobDir(state.jobId), { recursive: true });
    await writeFile(this.getJobPath(state.jobId), JSON.stringify(state, null, 2), "utf-8");
  }

  async initJob(jobId: string, initialPayload: Partial<GlobalState>): Promise<GlobalState> {
    const existing = await this.loadState(jobId);
    if (existing) return existing;

    const state: GlobalState = {
      jobId,
      status: 'running',
      currentStepIndex: 0,
      ...initialPayload
    };
    await this.saveState(state);
    return state;
  }
}
