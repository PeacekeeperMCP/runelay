import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";

const APP_NAME = "runelay.app";

const exec = (file, args) =>
  new Promise((resolve, reject) => {
    execFile(file, args, { encoding: "utf8" }, (error, stdout) => (error ? reject(error) : resolve(stdout)));
  });

const detach = (run, mount) =>
  run("/usr/bin/hdiutil", ["detach", mount, "-quiet"]).catch(() =>
    run("/usr/bin/hdiutil", ["detach", mount, "-force", "-quiet"]).catch(() => {}),
  );

export const installMacUpdate = async ({ dmg, bundle, version, trash, run = exec }) => {
  const work = await mkdtemp(join(dirname(bundle), ".runelay-update-"));
  const mount = join(work, "mount");
  const staged = join(work, APP_NAME);
  const previous = join(work, "previous.app");
  try {
    await mkdir(mount);
    await run("/usr/bin/hdiutil", ["attach", dmg, "-nobrowse", "-readonly", "-noautoopen", "-mountpoint", mount]);
    try {
      await run("/usr/bin/ditto", [join(mount, APP_NAME), staged]);
    } finally {
      await detach(run, mount);
    }
    const plist = join(staged, "Contents", "Info.plist");
    const found = String(await run("/usr/bin/plutil", ["-extract", "CFBundleShortVersionString", "raw", "-o", "-", plist])).trim();
    if (found !== version) throw new Error(`The downloaded app is version ${found}, expected ${version}.`);
    await run("/usr/bin/codesign", ["--verify", "--deep", "--strict", staged]);
    await run("/usr/bin/xattr", ["-dr", "com.apple.quarantine", staged]).catch(() => {});
    await rename(bundle, previous);
    try {
      await rename(staged, bundle);
    } catch (error) {
      await rename(previous, bundle);
      throw error;
    }
    await Promise.resolve(trash(previous)).catch(() => {});
  } finally {
    await rm(work, { recursive: true, force: true });
  }
};
