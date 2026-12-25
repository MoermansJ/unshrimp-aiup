import { existsSync, readFileSync } from "node:fs";
import { basename, isAbsolute, join, relative } from "node:path";

export const PLACES_FILE = join(".claude", "repositories.local.json");

export function placesOf(projectDir) {
  const file = join(projectDir, PLACES_FILE);
  const places = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  return { ...places, [basename(projectDir)]: projectDir };
}

export function shorten(projectDir, path) {
  for (const folder of Object.values(placesOf(projectDir))) {
    const place = relative(folder, path);
    if (place !== "" && !place.startsWith("..") && !isAbsolute(place)) return place.replaceAll("\\", "/");
  }
  return path;
}
