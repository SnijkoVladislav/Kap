import {execFile} from 'child_process';
import {existsSync} from 'fs';
import {settings} from '../common/settings';

export const playCaptureStartSound = (): void => {
  if (!settings.get('soundNotification')) {
    return;
  }

  const soundPath = settings.get('soundStart') as string;
  playSound(soundPath);
};

export const playCaptureEndSound = (): void => {
  if (!settings.get('soundNotification')) {
    return;
  }

  const soundPath = settings.get('soundEnd') as string;
  playSound(soundPath);
};

const playSound = (soundPath: string): void => {
  if (!soundPath || !existsSync(soundPath)) {
    return;
  }

  // Use afplay (macOS built-in audio player)
  execFile('/usr/bin/afplay', [soundPath], error => {
    if (error) {
      console.error('Failed to play sound:', error);
    }
  });
};
