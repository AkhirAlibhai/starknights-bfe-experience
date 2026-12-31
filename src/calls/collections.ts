import type { CallCollectionConfig } from "@/calls/call";
import aliceCallData from "@/data/alice_calls.json";
import callData from "@/data/calls.json";

export const callCollections: readonly CallCollectionConfig[] = [
	{
		id: "bfe",
		name: "BFE",
		audioRoot: "https://data.starknights.app/bfe-audio-files/",
		defaultAvatar: "https://i.pravatar.cc/300?u=001",
		defaultAuthor: "",
		defaultVoiced: "",
		calls: callData,
	},
	{
		id: "alice",
		name: "Alice",
		audioRoot: "https://data.starknights.app/alice-audio-files/",
		defaultAvatar: "/avatars/alice.jpg",
		defaultAuthor: "Alice",
		defaultVoiced: "Alice",
		calls: aliceCallData,
	},
];
