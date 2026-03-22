import {execFile} from 'child_process';
import {promisify} from 'util';
import {existsSync} from 'fs';
import path from 'path';
import {shell, clipboard} from 'electron';
import moment from 'moment';
import {settings, ScreenshotMode, ScreenshotFormat} from './common/settings';
import {ensureScreenCapturePermissions} from './common/system-permissions';
import {notify} from './utils/notifications';
import {playCaptureStartSound, playCaptureEndSound} from './utils/sound';
import {windowManager} from './windows/manager';

const execFileAsync = promisify(execFile);

const generateFilename = (format: ScreenshotFormat): string => {
  const timestamp = moment().format('YYYY-MM-DD [at] HH.mm.ss');
  return `Screenshot ${timestamp}.${format}`;
};

const captureScreenshot = async (mode?: ScreenshotMode): Promise<void> => {
  if (!ensureScreenCapturePermissions()) {
    return;
  }

  const screenshotMode = mode ?? settings.get('screenshotMode') as ScreenshotMode;
  const format = settings.get('screenshotFormat') as ScreenshotFormat;
  const saveDir = (settings.get('captureDir') || settings.get('screenshotDir')) as string;
  const filename = generateFilename(format);
  const filePath = path.join(saveDir, filename);

  // Close cropper if open so it doesn't appear in the screenshot
  if (windowManager.cropper?.isOpen()) {
    windowManager.cropper.close();
  }

  const args: string[] = ['-x']; // -x disables the default macOS screenshot sound

  switch (screenshotMode) {
    case 'area':
      // Interactive area selection
      args.push('-i');
      break;
    case 'fullscreen':
      // Capture the main display
      break;
    case 'window':
      // Interactive window selection
      args.push('-iW');
      break;
    default:
      break;
  }

  if (format === 'jpg') {
    args.push('-t', 'jpg');
  } else {
    args.push('-t', 'png');
  }

  args.push(filePath);

  try {
    playCaptureStartSound();
    await execFileAsync('/usr/sbin/screencapture', args);

    // Check if the file was actually created (user may have cancelled area/window selection)
    if (!existsSync(filePath)) {
      return;
    }

    // Play end sound and copy file path to clipboard
    playCaptureEndSound();
    clipboard.writeText(filePath);

    notify({
      title: 'Screenshot saved',
      body: `Path copied to clipboard: ${filename}`,
      click: () => {
        shell.showItemInFolder(filePath);
      }
    });
  } catch (error) {
    console.error('Screenshot capture failed:', error);
  }
};

export const takeScreenshot = (mode?: ScreenshotMode) => captureScreenshot(mode);

export {startQuickRecording} from './quick-record';
