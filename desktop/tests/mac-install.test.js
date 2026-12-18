import { expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { installMacUpdate } from "../mac-install.js";

const setup = () => {
  const dir = mkdtempSync(join(tmpdir(), "mac-install-"));
  const bundle = join(dir, "runelay.app");
  mkdirSync(bundle);
  writeFileSync(join(bundle, "marker"), "old");
  return { dir, bundle };
};

const fakeRun = (version) => {
  const calls = [];
  const run = async (file, args) => {
    calls.push([file.split("/").pop(), args[0]]);
    if (file.endsWith("ditto")) {
      mkdirSync(args[1]);
      writeFileSync(join(args[1], "marker"), "new");
    }
    if (file.endsWith("plutil")) return `${version}\n`;
    return "";
  };
  return { run, calls };
};

test("swaps the app, trashes the old one and cleans up", async () => {
  const { dir, bundle } = setup();
  const { run, calls } = fakeRun("1.3.2");
  const trashed = [];
  await installMacUpdate({ dmg: "/x.dmg", bundle, version: "1.3.2", run, trash: (path) => trashed.push(readFileSync(join(path, "marker"), "utf8")) });
  expect(readFileSync(join(bundle, "marker"), "utf8")).toBe("new");
  expect(trashed).toEqual(["old"]);
  expect(readdirSync(dir)).toEqual(["runelay.app"]);
  expect(calls.map(([file]) => file)).toEqual(["hdiutil", "ditto", "hdiutil", "plutil", "codesign", "xattr"]);
});

test("keeps the old app when the downloaded version is wrong", async () => {
  const { dir, bundle } = setup();
  const { run } = fakeRun("1.3.1");
  await expect(installMacUpdate({ dmg: "/x.dmg", bundle, version: "1.3.2", run, trash: () => {} })).rejects.toThrow("1.3.1");
  expect(readFileSync(join(bundle, "marker"), "utf8")).toBe("old");
  expect(readdirSync(dir)).toEqual(["runelay.app"]);
});

test("keeps the old app when the copy fails", async () => {
  const { bundle } = setup();
  const run = async (file) => {
    if (file.endsWith("ditto")) throw new Error("no space");
    return "";
  };
  await expect(installMacUpdate({ dmg: "/x.dmg", bundle, version: "1.3.2", run, trash: () => {} })).rejects.toThrow("no space");
  expect(existsSync(join(bundle, "marker"))).toBe(true);
});
