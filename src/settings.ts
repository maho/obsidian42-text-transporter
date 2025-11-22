export interface Settings {
	blockRefAliasIndicator: string;
	bookmarks: string;
	recentFiles: Array<string>;
}

export const DEFAULT_SETTINGS: Settings = {
	blockRefAliasIndicator: "*",
	bookmarks: "",
	recentFiles: [],
};
