"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useFocusStore } from "@/lib/store";

const sounds = ["Rain", "Forest", "Cafe", "River", "Wind", "White noise"] as const;
type AmbientSound = (typeof sounds)[number];

type AudioLayer = {
  source?: AudioBufferSourceNode;
  oscillator?: OscillatorNode;
  filter?: BiquadFilterNode;
  gain: GainNode;
};

type AudioGraph = {
  context: AudioContext;
  master: GainNode;
  layers: AudioLayer[];
};

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  return new AudioContextConstructor();
}

function makeNoiseBuffer(context: AudioContext) {
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  return buffer;
}

function connectNoiseLayer(context: AudioContext, destination: AudioNode, options: { gain: number; filterType?: BiquadFilterType; frequency?: number; q?: number }) {
  const source = context.createBufferSource();
  source.buffer = makeNoiseBuffer(context);
  source.loop = true;

  const gain = context.createGain();
  gain.gain.value = options.gain;

  if (options.filterType) {
    const filter = context.createBiquadFilter();
    filter.type = options.filterType;
    filter.frequency.value = options.frequency ?? 900;
    filter.Q.value = options.q ?? 0.7;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start();
    return { source, filter, gain };
  }

  source.connect(gain);
  gain.connect(destination);
  source.start();
  return { source, gain };
}

function connectToneLayer(context: AudioContext, destination: AudioNode, options: { frequency: number; gain: number; type?: OscillatorType }) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = options.type ?? "sine";
  oscillator.frequency.value = options.frequency;
  gain.gain.value = options.gain;
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start();
  return { oscillator, gain };
}

function createGraph(sound: AmbientSound, volume: number): AudioGraph {
  const context = getAudioContext();
  const master = context.createGain();
  master.gain.value = volume / 100;
  master.connect(context.destination);

  const layers: AudioLayer[] = [];
  if (sound === "Rain") {
    layers.push(connectNoiseLayer(context, master, { gain: 0.62, filterType: "bandpass", frequency: 1350, q: 0.9 }));
    layers.push(connectNoiseLayer(context, master, { gain: 0.18, filterType: "lowpass", frequency: 420 }));
  }
  if (sound === "Forest") {
    layers.push(connectNoiseLayer(context, master, { gain: 0.18, filterType: "highpass", frequency: 1800 }));
    layers.push(connectToneLayer(context, master, { frequency: 528, gain: 0.018, type: "sine" }));
    layers.push(connectToneLayer(context, master, { frequency: 880, gain: 0.012, type: "triangle" }));
  }
  if (sound === "Cafe") {
    layers.push(connectNoiseLayer(context, master, { gain: 0.18, filterType: "lowpass", frequency: 760 }));
    layers.push(connectToneLayer(context, master, { frequency: 110, gain: 0.018, type: "sine" }));
    layers.push(connectNoiseLayer(context, master, { gain: 0.05, filterType: "bandpass", frequency: 2600, q: 6 }));
  }
  if (sound === "River") {
    layers.push(connectNoiseLayer(context, master, { gain: 0.5, filterType: "lowpass", frequency: 980 }));
    layers.push(connectNoiseLayer(context, master, { gain: 0.17, filterType: "bandpass", frequency: 2300, q: 1.8 }));
  }
  if (sound === "Wind") {
    layers.push(connectNoiseLayer(context, master, { gain: 0.38, filterType: "bandpass", frequency: 540, q: 0.55 }));
    layers.push(connectNoiseLayer(context, master, { gain: 0.16, filterType: "highpass", frequency: 1300 }));
  }
  if (sound === "White noise") {
    layers.push(connectNoiseLayer(context, master, { gain: 0.42 }));
  }

  return { context, master, layers };
}

function stopGraph(graph: AudioGraph | null) {
  if (!graph) return;
  graph.layers.forEach((layer) => {
    layer.source?.stop();
    layer.oscillator?.stop();
    layer.source?.disconnect();
    layer.oscillator?.disconnect();
    layer.filter?.disconnect();
    layer.gain.disconnect();
  });
  graph.master.disconnect();
  void graph.context.close();
}

export function AmbientSoundControl() {
  const settingsVolume = useFocusStore((state) => state.settings.soundVolume);
  const updateSettings = useFocusStore((state) => state.updateSettings);
  const [sound, setSound] = useState<AmbientSound>("Rain");
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(settingsVolume);
  const [audioError, setAudioError] = useState("");
  const graphRef = useRef<AudioGraph | null>(null);

  const stopSound = useCallback(() => {
    stopGraph(graphRef.current);
    graphRef.current = null;
    setSoundOn(false);
  }, []);

  const startSound = useCallback(async (nextSound = sound) => {
    setAudioError("");
    try {
      stopGraph(graphRef.current);
      const graph = createGraph(nextSound, volume);
      graphRef.current = graph;
      setSoundOn(true);
      if (graph.context.state === "suspended") {
        await graph.context.resume();
      }
    } catch {
      setSoundOn(false);
      setAudioError("Audio could not start in this browser.");
    }
  }, [sound, volume]);

  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.master.gain.setTargetAtTime(volume / 100, graphRef.current.context.currentTime, 0.04);
    }
  }, [volume]);

  useEffect(() => {
    return () => stopGraph(graphRef.current);
  }, []);

  return (
    <div className="mt-6 rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-white/10">
      <div className="flex flex-wrap items-center gap-3">
        <button className="secondary-button px-4" onClick={soundOn ? stopSound : () => void startSound()} aria-label={soundOn ? "Mute ambient sound" : "Play ambient sound"}>
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <select
          className="calm-field max-w-44"
          value={sound}
          onChange={(event) => {
            const nextSound = event.target.value as AmbientSound;
            setSound(nextSound);
            if (soundOn) void startSound(nextSound);
          }}
          aria-label="Ambient sound"
        >
          {sounds.map((item) => <option key={item}>{item}</option>)}
        </select>
        <input
          aria-label="Sound volume"
          className="accent-moss"
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(event) => {
            const nextVolume = Number(event.target.value);
            setVolume(nextVolume);
            updateSettings({ soundVolume: nextVolume });
          }}
        />
        <span className="text-sm font-medium text-ink/60 dark:text-mist/60">{soundOn ? `${sound} at ${volume}%` : "Sound muted"}</span>
      </div>
      {audioError && <p className="mt-3 text-sm font-medium text-[#9b4d3d]">{audioError}</p>}
    </div>
  );
}
