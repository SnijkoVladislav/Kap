import {screen, clipboard, shell} from 'electron';
import {copyFile} from 'fs/promises';
import {existsSync, mkdirSync} from 'fs';
import path from 'path';
import moment from 'moment';
import {settings} from './common/settings';
import {ensureScreenCapturePermissions} from './common/system-permissions';
import {notify} from './utils/notifications';
import {playCaptureStartSound, playCaptureEndSound} from './utils/sound';
import {setQuickRecordingTray, resetQuickRecordingTray} from './tray';

const createAperture = require('aperture');
const aperture = createAperture();

let isQuickRecording = false;

const generateVideoFilename = (): string => {
  const timestamp = moment().format('YYYY-MM-DD [at] HH.mm.ss');
  return `Recording ${timestamp}.mp4`;
};

export const startQuickRecording = async (): Promise<void> => {
  if (!ensureScreenCapturePermissions()) {
    return;
  }

  // If already recording, stop and save
  if (isQuickRecording) {
    isQuickRecording = false;

    resetQuickRecordingTray();

    try {
      const tempFilePath = await aperture.stopRecording();

      const saveDir = settings.get('captureDir') || settings.get('screenshotDir') || `${require('os').homedir()}/Desktop`;
      const filename = generateVideoFilename();
      const finalPath = path.join(saveDir as string, filename);

      // Ensure save directory exists
      if (!existsSync(saveDir as string)) {
        mkdirSync(saveDir as string, {recursive: true});
      }

      // Move from temp to save directory
      await copyFile(tempFilePath, finalPath);

      // Play end sound and copy path to clipboard
      playCaptureEndSound();
      clipboard.writeText(finalPath);

      notify({
        title: 'Recording saved',
        body: `Path copied to clipboard: ${filename}`,
        click: () => {
          shell.showItemInFolder(finalPath);
        }
      });
    } catch (error) {
      console.error('Quick record stop failed:', error);
    }

    return;
  }

  // Start fullscreen recording
  isQuickRecording = true;

  const primaryDisplay = screen.getPrimaryDisplay();
  const {width, height} = primaryDisplay.size;

  const {
    record60fps,
    showCursor,
    highlightClicks,
    recordAudio
  } = settings.store;

  const apertureOptions: any = {
    fps: record60fps ? 60 : 30,
    cropArea: {
      x: 0,
      y: 0,
      width,
      height
    },
    showCursor,
    highlightClicks,
    screenId: primaryDisplay.id
  };

  if (recordAudio) {
    const {getAudioDevices, getSelectedInputDeviceId} = require('./utils/devices');
    const audioInputDeviceId = getSelectedInputDeviceId();
    if (audioInputDeviceId) {
      apertureOptions.audioDeviceId = audioInputDeviceId;
    } else {
      const [defaultAudioDevice] = await getAudioDevices();
      apertureOptions.audioDeviceId = defaultAudioDevice?.id;
    }
  }

  try {
    await aperture.startRecording(apertureOptions);
    playCaptureStartSound();
    setQuickRecordingTray();

    notify({
      title: 'Recording started',
      body: 'Press ⌘⇧R again to stop and save'
    });
  } catch (error) {
    console.error('Quick record start failed:', error);
    isQuickRecording = false;
    resetQuickRecordingTray();
  }
};
