'use strict';

import {homedir} from 'os';
import Store from 'electron-store';

const {defaultInputDeviceId} = require('./constants');
const shortcutToAccelerator = require('../utils/shortcut-to-accelerator');

export const shortcuts = {
  triggerCropper: 'Toggle Kap',
  triggerScreenshot: 'Take Screenshot',
  triggerQuickRecord: 'Quick Record (Fullscreen)'
};

const shortcutSchema = {
  type: 'string',
  default: ''
};

export type ScreenshotMode = 'area' | 'fullscreen' | 'window';
export type ScreenshotFormat = 'png' | 'jpg';

interface Settings {
  kapturesDir: string;
  allowAnalytics: boolean;
  showCursor: boolean;
  highlightClicks: boolean;
  record60fps: boolean;
  loopExports: boolean;
  recordKeyboardShortcut: boolean;
  recordAudio: boolean;
  audioInputDeviceId?: string;
  cropperShortcut: {
    metaKey: boolean;
    altKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    character: string;
  };
  lossyCompression: boolean;
  enableShortcuts: boolean;
  shortcuts: {
    [key in keyof typeof shortcuts]: string
  };
  screenshotDir: string;
  captureDir: string;
  screenshotFormat: ScreenshotFormat;
  screenshotMode: ScreenshotMode;
  soundNotification: boolean;
  soundStart: string;
  soundEnd: string;
  version: string;
}

export const settings = new Store<Settings>({
  schema: {
    kapturesDir: {
      type: 'string',
      default: `${homedir()}/Movies/Kaptures`
    },
    allowAnalytics: {
      type: 'boolean',
      default: true
    },
    showCursor: {
      type: 'boolean',
      default: true
    },
    highlightClicks: {
      type: 'boolean',
      default: false
    },
    record60fps: {
      type: 'boolean',
      default: false
    },
    loopExports: {
      type: 'boolean',
      default: true
    },
    recordKeyboardShortcut: {
      type: 'boolean',
      default: true
    },
    recordAudio: {
      type: 'boolean',
      default: false
    },
    audioInputDeviceId: {
      type: [
        'string',
        'null'
      ],
      default: defaultInputDeviceId
    },
    cropperShortcut: {
      type: 'object',
      properties: {
        metaKey: {
          type: 'boolean',
          default: true
        },
        altKey: {
          type: 'boolean',
          default: false
        },
        ctrlKey: {
          type: 'boolean',
          default: false
        },
        shiftKey: {
          type: 'boolean',
          default: true
        },
        character: {
          type: 'string',
          default: '5'
        }
      }
    },
    lossyCompression: {
      type: 'boolean',
      default: false
    },
    enableShortcuts: {
      type: 'boolean',
      default: true
    },
    shortcuts: {
      type: 'object',
      // eslint-disable-next-line unicorn/no-array-reduce
      properties: Object.keys(shortcuts).reduce((acc, key) => ({...acc, [key]: shortcutSchema}), {}),
      default: {}
    },
    screenshotDir: {
      type: 'string',
      default: `${homedir()}/Desktop`
    },
    captureDir: {
      type: 'string',
      default: `${homedir()}/Desktop`
    },
    screenshotFormat: {
      type: 'string',
      enum: ['png', 'jpg'],
      default: 'png'
    },
    screenshotMode: {
      type: 'string',
      enum: ['area', 'fullscreen', 'window'],
      default: 'area'
    },
    soundNotification: {
      type: 'boolean',
      default: true
    },
    soundStart: {
      type: 'string',
      default: '/System/Library/Sounds/Tink.aiff'
    },
    soundEnd: {
      type: 'string',
      default: '/System/Library/Sounds/Bottle.aiff'
    },
    version: {
      type: 'string',
      default: ''
    }
  }
});

// TODO: Remove this when we feel like everyone has migrated
if (settings.has('recordKeyboardShortcut')) {
  settings.set('enableShortcuts', settings.get('recordKeyboardShortcut'));
  settings.delete('recordKeyboardShortcut');
}

// TODO: Remove this when we feel like everyone has migrated
if (settings.has('cropperShortcut')) {
  settings.set('shortcuts.triggerCropper', shortcutToAccelerator(settings.get('cropperShortcut')));
  settings.delete('cropperShortcut');
}

// Set default screenshot shortcut if not already configured
if (!settings.get('shortcuts.triggerScreenshot')) {
  settings.set('shortcuts.triggerScreenshot', 'Command+Shift+S');
}

// Set default quick record shortcut if not already configured
if (!settings.get('shortcuts.triggerQuickRecord')) {
  settings.set('shortcuts.triggerQuickRecord', 'Command+Shift+R');
}

settings.set('cropper' as any, {});
settings.set('actionBar' as any, {});
