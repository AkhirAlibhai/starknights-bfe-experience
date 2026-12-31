import { reactive } from "vue";
import type { CallDefinition } from "@/calls/call";

export interface CallAudioState {
	currentTime: number;
	duration: number;
	playing: boolean;
	error?: string;
}

export function useCallAudio() {
	const audioRefs = reactive<Record<string, HTMLAudioElement>>({});
	const audioStates = reactive<Record<string, CallAudioState>>({});
	let lastPlayed: string | undefined;

	function initialize(call: CallDefinition) {
		if (audioRefs[call.id]) return;
		const audio = new Audio(call.audio);
		audioRefs[call.id] = audio;
		audioStates[call.id] = { currentTime: 0, duration: 0, playing: false };
		audio.addEventListener("loadedmetadata", () => {
			audioStates[call.id].duration = audio.duration;
		});
		audio.addEventListener("timeupdate", () => {
			audioStates[call.id].currentTime = audio.currentTime;
		});
		audio.addEventListener("play", () => {
			audioStates[call.id].playing = true;
			if (lastPlayed && lastPlayed !== call.id) pause(lastPlayed);
			lastPlayed = call.id;
		});
		audio.addEventListener("pause", () => {
			audioStates[call.id].playing = false;
		});
	}

	function pause(id: string) {
		audioRefs[id]?.pause();
	}
	function toggle(id: string) {
		const audio = audioRefs[id];
		if (!audio) return;
		if (audio.paused) {
			audioStates[id].error = undefined;
			void audio.play().catch(() => {
				audioStates[id].playing = false;
				audioStates[id].error = "Audio could not be played.";
			});
		} else {
			audio.pause();
		}
	}
	function seek(id: string, time: number) {
		if (audioRefs[id]) audioRefs[id].currentTime = time;
	}
	function stop(id: string) {
		const audio = audioRefs[id];
		if (audio) {
			audio.pause();
			audio.currentTime = 0;
		}
	}
	function dispose() {
		for (const audio of Object.values(audioRefs)) audio.pause();
	}

	return {
		audioRefs,
		audioStates,
		initialize,
		pause,
		toggle,
		seek,
		stop,
		dispose,
	};
}
