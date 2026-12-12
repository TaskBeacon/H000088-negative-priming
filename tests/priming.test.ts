import { expect, it } from "vitest";
import { parsePsyflowConfig, TaskSettings } from "psyflow-web";
import yaml from "../config/config.yaml?raw";
import { buildShapeDisplay, generatePrimeProbePairs, summarize } from "../src/utils";
import { subjectSeed } from "../main";

it("uses the desktop participant seed and preserves the green/red identity manipulation", async () => {
  expect(await subjectSeed("999")).toBe(92801010);
  const settings = TaskSettings.from_dict(parsePsyflowConfig(yaml).task_config);
  const pairs = generatePrimeProbePairs(42,settings.conditions,123,settings.shape_ids as string[],{different:"f",same:"j"});
  expect(pairs.filter(p=>p.prime_distractor===p.probe_target)).toHaveLength(14);
  for (const p of pairs) {
    expect(p.probe_target===p.prime_distractor).toBe(p.condition_id==="negative_priming");
    const shapes = buildShapeDisplay(settings,p,"prime");
    expect(shapes.length).toBe(p.prime_distractor ? 3 : 2);
    expect(shapes[0].type==="shape" && Number(shapes[0].size)>4).toBe(true);
  }
});

it("excludes practice, failed pairs and missing latencies", () => {
  const rows = [0.3,0.5,0.6].map((rt,i)=>({trial_id:i+1, condition:"control", trial_index:i,
    block_id:"control", condition_id:i===0?"control":"negative_priming", probe_rt:rt,
    is_practice:false,pair_correct:i!==2}));
  expect(summarize(rows).negative_priming_ms).toBeCloseTo(200);
  rows[1].is_practice=true;
  expect(summarize(rows).negative_priming_ms).toBeNull();
});
