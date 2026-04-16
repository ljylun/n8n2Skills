import { Orchestrator } from "./orchestrator";
import { buildPipelineSkills } from "./pipeline";

const skills = buildPipelineSkills();
const orchestrator = new Orchestrator(skills);

async function main() {
  const jobId = "job-" + Date.now();
  
  // Example initial payload: Base64 of a child's drawing
  // In a real scenario, this would come from an API or file upload
  const initialPayload = {
    drawingImageBase64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", // tiny transparent png
    drawingMimeType: "image/png"
  };

  try {
    const finalState = await orchestrator.run(jobId, initialPayload);
    console.log("Process complete!", finalState.publishedLinks);
  } catch (err: any) {
    console.error("Workflow halted:", err.message);
    console.log("Run again with the same jobId to resume!");
  }
}

if (import.meta.main) {
  main();
}

export { orchestrator, skills };
