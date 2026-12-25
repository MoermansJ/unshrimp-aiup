import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FEATURE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class Record {
  constructor(projectDir, feature) {
    if (!FEATURE.test(feature)) throw new Error(`"${feature}" is not a feature name in kebab-case.`);
    this.folder = join(projectDir, "stages");
    this.path = join(this.folder, `${feature}.json`);
    this.data = existsSync(this.path) ? JSON.parse(readFileSync(this.path, "utf8")) : { feature, stages: [] };
  }

  static withOngoingStage(projectDir) {
    const folder = join(projectDir, "stages");
    const names = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".json")) : [];
    const open = names.map((name) => new Record(projectDir, name.slice(0, -5))).filter((record) => record.ongoing);
    if (open.length !== 1) {
      throw new Error(open.length === 0 ? "No stage is ongoing. Start one first." : "Several features have an ongoing stage. Add --feature.");
    }
    return open[0];
  }

  get ongoing() {
    return this.data.stages.find(({ status }) => status === "ongoing");
  }

  add(stage) {
    this.data.stages.push(stage);
  }

  save() {
    mkdirSync(this.folder, { recursive: true });
    const unfinished = `${this.path}.new`;
    writeFileSync(unfinished, `${JSON.stringify(this.data, null, 2)}\n`);
    renameSync(unfinished, this.path);
  }
}
