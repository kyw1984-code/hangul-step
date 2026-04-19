import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';

let currentPlayer: AudioPlayer | null = null;
let initialized = false;

async function initAudio(): Promise<void> {
  if (initialized) return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    });
  } catch {
    // ignore — safe on web / unsupported platforms
  }
  initialized = true;
}

function releasePlayer(): void {
  if (currentPlayer) {
    try {
      currentPlayer.remove();
    } catch {
      // ignore
    }
    currentPlayer = null;
  }
}

export async function playPronunciation(
  hangul: string,
  audioUrl?: string | null,
  rate: number = 0.9,
): Promise<void> {
  Speech.stop();
  releasePlayer();

  if (audioUrl) {
    try {
      await initAudio();
      const player = createAudioPlayer({ uri: audioUrl });
      currentPlayer = player;
      player.play();
      return;
    } catch {
      // fall through to device TTS
    }
  }

  try {
    Speech.speak(hangul, {
      language: 'ko-KR',
      rate,
      pitch: 1.0,
    });
  } catch (err) {
    if (__DEV__) console.warn('[tts] Speech.speak failed:', err);
  }
}

export function speakKorean(text: string, rate: number = 0.9): void {
  void playPronunciation(text, null, rate);
}

export function stopSpeaking(): void {
  Speech.stop();
  releasePlayer();
}
