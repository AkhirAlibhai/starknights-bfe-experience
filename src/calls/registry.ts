import { useDateFormat } from "@vueuse/core";
import type { CallCollectionConfig, CallDefinition } from "@/calls/call";
import { callCollections } from "@/calls/collections";

export { callCollections } from "@/calls/collections";

function createCall(
	collection: CallCollectionConfig,
	source: CallCollectionConfig["calls"][number],
): CallDefinition {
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

function buildCalls(
	collections: readonly CallCollectionConfig[],
): CallDefinition[] {
	const collectionIds = new Set<string>();
	const callIds = new Set<string>();
	const result: CallDefinition[] = [];

	for (const collection of collections) {
		if (collectionIds.has(collection.id)) {
			throw new Error(`Duplicate call collection ID: ${collection.id}`);
		}
		collectionIds.add(collection.id);

		for (const source of collection.calls) {
			const id = `${collection.id}:${source.id}`;
			if (callIds.has(id)) throw new Error(`Duplicate call ID: ${id}`);
			callIds.add(id);
			result.push(createCall(collection, source));
		}
	}

	return result;
}

export const calls: readonly CallDefinition[] = buildCalls(callCollections);

export function getCalls(collectionId?: string): readonly CallDefinition[] {
	return collectionId
		? calls.filter((call) => call.collectionId === collectionId)
		: calls;
}

export function findCall(id: string): CallDefinition | undefined {
	return calls.find((call) => call.id === id);
}

export function getCallRoute(call: CallDefinition): string {
	return `/calls/${encodeURIComponent(call.id)}`;
}
