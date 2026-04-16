import { GlobalState, Skill } from "../types";
import { StateManager } from "./state";

export class Orchestrator {
  private skills: Skill[];
  private stateManager: StateManager;

  constructor(skills: Skill[], stateManager: StateManager = new StateManager()) {
    this.skills = skills;
    this.stateManager = stateManager;
  }

  async run(jobId: string, initialPayload: Partial<GlobalState> = {}): Promise<GlobalState> {
    let state = await this.stateManager.initJob(jobId, initialPayload);

    console.log(`Starting/Resuming job ${jobId} from step ${state.currentStepIndex}`);

    while (state.currentStepIndex < this.skills.length) {
      const currentSkill = this.skills[state.currentStepIndex];
      console.log(`[Step ${state.currentStepIndex + 1}/${this.skills.length}] Executing ${currentSkill.name}...`);

      try {
        const partialState = await currentSkill.execute(state);
        
        // Merge the new state
        state = { ...state, ...partialState };
        
        // Advance step
        state.currentStepIndex += 1;
        
        // Save state at this breakpoint
        await this.stateManager.saveState(state);
        console.log(`[Step ${state.currentStepIndex} completed] State saved.`);
      } catch (error: any) {
        console.error(`[Error in ${currentSkill.name}]`, error.message);
        state.status = 'failed';
        state.error = error.message;
        await this.stateManager.saveState(state);
        throw error;
      }
    }

    state.status = 'completed';
    await this.stateManager.saveState(state);
    console.log(`Job ${jobId} entirely completed!`);
    
    return state;
  }
}
