import type { ChimeSound } from "@/src/types/planner";

export const CHIME_OPTIONS: {
  id: ChimeSound;
  label: string;
  desc: string;
}[] = [
  { id: "soft_bell", label: "Soft bell", desc: "Pure calm sine chime" },
  { id: "glass_harp", label: "Glass harp", desc: "Airy high shimmer" },
  { id: "warm_marimba", label: "Warm marimba", desc: "Gentle wooden pluck" },
  { id: "zen_bowl", label: "Zen bowl", desc: "Deep resonant hum" },
  { id: "crisp_pulse", label: "Crisp pulse", desc: "Clean modern ping" },
];

type NoteSpec = {
  freq: number;
  delay: number;
  wave: OscillatorType;
  peak: number;
  attack: number;
  decay: number;
};

function getSoundNotes(
  sound: ChimeSound,
  event: "bell" | "focusDone" | "complete"
): NoteSpec[] {
  const boost = event === "focusDone" ? 1 : event === "complete" ? 0.92 : 0.95;

  switch (sound) {
    case "glass_harp": {
      const freqs =
        event === "focusDone"
          ? [783.99, 987.77, 1174.66, 1567.98]
          : event === "complete"
          ? [880, 1318.51]
          : [783.99, 1174.66];
      return freqs.map((freq, idx) => ({
        freq,
        delay: idx * 0.09,
        wave: "triangle",
        peak: 0.08 * boost,
        attack: 0.03,
        decay: 1.5,
      }));
    }

    case "warm_marimba": {
      const freqs =
        event === "focusDone"
          ? [440, 554.37, 659.25, 880]
          : event === "complete"
          ? [493.88, 659.25]
          : [440, 659.25];
      return freqs.map((freq, idx) => ({
        freq,
        delay: idx * 0.085,
        wave: "sine",
        peak: 0.16 * boost,
        attack: 0.008,
        decay: 0.42,
      }));
    }

    case "zen_bowl": {
      const base =
        event === "focusDone" ? [293.66, 440, 587.33] : [293.66, 440];
      return base.map((freq, idx) => ({
        freq,
        delay: idx * 0.04,
        wave: "sine",
        peak: (idx === 0 ? 0.13 : 0.06) * boost,
        attack: 0.06,
        decay: 2.3,
      }));
    }

    case "crisp_pulse": {
      const freqs =
        event === "focusDone"
          ? [698.46, 1046.5, 1396.91]
          : event === "complete"
          ? [783.99, 1046.5]
          : [698.46, 1046.5];
      return freqs.map((freq, idx) => ({
        freq,
        delay: idx * 0.07,
        wave: "sine",
        peak: 0.11 * boost,
        attack: 0.006,
        decay: 0.28,
      }));
    }

    case "soft_bell":
    default: {
      const freqs =
        event === "focusDone"
          ? [523.25, 659.25, 783.99, 1046.5]
          : event === "complete"
          ? [587.33, 880]
          : [523.25, 659.25];
      return freqs.map((freq, idx) => ({
        freq,
        delay: idx * 0.11,
        wave: "sine",
        peak: 0.11 * boost,
        attack: 0.02,
        decay: 1.35,
      }));
    }
  }
}

export function playChime(
  type: "bell" | "focusDone" | "complete" = "bell",
  sound: ChimeSound = "soft_bell"
) {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = getSoundNotes(sound, type);

    notes.forEach(({ freq, delay, wave, peak, attack, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + delay;

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0005, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + attack + decay + 0.05);
    });
  } catch {
    // Ignore audio context autoplay restrictions gracefully
  }
}

export async function triggerTaskReminder(
  title: string,
  cue?: string | null,
  sound: ChimeSound = "soft_bell"
) {
  playChime("bell", sound);
  if (
    typeof Notification !== "undefined" &&
    Notification.permission === "granted"
  ) {
    new Notification(title, {
      body: cue || "Anchored reminder from your desk.",
      icon: "/assets/aistudio/Gemini_Generated_Image_58178fc48c9b948f__1__6444ab65.jpeg",
    });
  }
}
