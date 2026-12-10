import { Config } from "@remotion/cli/config";

// Set REMOTION_BROWSER_EXECUTABLE to a local Chrome/Chromium build if Remotion
// cannot download its own headless shell (e.g. offline or sandboxed CI).
const browser = process.env.REMOTION_BROWSER_EXECUTABLE;
if (browser) Config.setBrowserExecutable(browser);

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
