import { useDateFormat } from "@vueuse/core";
import type { CallCollectionConfig, CallDefinition } from "@/calls/call";
import callData from "@/data/calls.json";
import aliceCallData from "@/data/alice_calls.json";

const BFE_AUDIO_ROOT = "https://data.starknights.app/bfe-audio-files/";
const ALICE_AUDIO_ROOT = "https://data.starknights.app/alice-audio-files/";

export const callCollections: CallCollectionConfig[] = [
	{
		id: "bfe",
		name: "BFE",
		audioRoot: BFE_AUDIO_ROOT,
		defaultAvatar: "https://i.pravatar.cc/300?u=001",
		defaultAuthor: "",
		defaultVoiced: "",
		calls: callData,
	},
	{
		id: "alice",
		name: "Alice",
		audioRoot: ALICE_AUDIO_ROOT,
		defaultAvatar: "/avatars/alice.jpg",
		defaultAuthor: "Alice",
		defaultVoiced: "Alice",
		calls: aliceCallData,
	},
];

function createCall(collection: CallCollectionConfig, source: CallCollectionConfig["calls"][number]): CallDefinition {
	const filename = `${source.id} - ${source.title}.mp3`;
	return {
		id: `${collection.id}:${source.id}`,
		sourceId: source.id,
		collectionId: collection.id,
		collectionName: collection.name,
		avatar: source.avatar ?? collection.defaultAvatar,
		title: source.title,
		author: source.author ?? collection.defaultAuthor,
		voiced: source.voiced ?? collection.defaultVoiced,
		timestamp: source.timestamp,
		audio: collection.audioRoot + encodeURIComponent(filename),
		script: source.script ?? "",
		date: useDateFormat(source.timestamp, "MMM D, YYYY, HH:mm").value,
	};
}

export const calls: CallDefinition[] = callCollections.flatMap((collection) =>
	collection.calls.map((source) => createCall(collection, source)),
);

export function getCalls(collectionId?: string): CallDefinition[] {
	return collectionId ? calls.filter((call) => call.collectionId === collectionId) : calls;
}

export function findCall(id: string): CallDefinition | undefined {
	return calls.find((call) => call.id === id);
}

export function getCallRoute(call: CallDefinition): string {
	return `/calls/${encodeURIComponent(call.id)}`;
}
