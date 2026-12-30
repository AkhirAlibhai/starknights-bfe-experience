export interface CallSource {
	id: number;
	title: string;
	timestamp: string;
	avatar?: string;
	author?: string;
	voiced?: string;
	script?: string;
}

export interface CallCollectionConfig {
	id: string;
	name: string;
	audioRoot: string;
	defaultAvatar: string;
	defaultAuthor: string;
	defaultVoiced: string;
	calls: readonly CallSource[];
}

export interface CallDefinition {
	id: string;
	sourceId: number;
	collectionId: string;
	collectionName: string;
	avatar: string;
	title: string;
	author: string;
	voiced: string;
	timestamp: string;
	audio: string;
	script: string;
	date: string;
}
