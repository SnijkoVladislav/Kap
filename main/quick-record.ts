import {screen} from 'electron';
import {startRecording, stopRecording} from './aperture';
import {ensureScreenCapturePermissions} from './common/system-permissions';

let isQuickRecording = false;

export const startQuickRecording = async (): Promise<void> => {
  if (!ensureScreenCapturePermissions()) {
    return;
  }

  // If already recording, stop it
  if (isQuickRecording) {
    isQuickRecording = false;
    await stopRecording();
    return;
  }

  isQuickRecording = true;

  const primaryDisplay = screen.getPrimaryDisplay();
  const {width, height} = primaryDisplay.size;

  await startRecording({
    cropperBounds: {
      x: 0,
      y: 0,
      width,
      height
    },
    screenBounds: {
      x: 0,
      y: 0,
      width,
      height
    },
    displayId: primaryDisplay.id
  });
};
