import { type FuzzyMatch, FuzzySuggestModal } from "obsidian";
import type TextTransporterPlugin from "../main";

export interface SuggesterItem {
	display: string; // displayed to user
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	info: any; // supplmental info for the callback
	isRecent?: boolean;
}

/* USAGE: 
    let x = new GenericFuzzySuggester(this);
    let data = new Array<SuggesterItem>(); 
    for (let index = 0; index < 10000; index++) 
        data.push( { display: 'display me ' + index, info: 'info ' + index } );
    x.setSuggesterData(data);
    const result = x.display( (i: SuggesterItem, evt: MouseEvent | KeyboardEvent  )=>{ });
*/

export class GenericFuzzySuggester extends FuzzySuggestModal<SuggesterItem> {
	data: SuggesterItem[];
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	callbackFunction: any;
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	itemsProvider: any;

	constructor(plugin: TextTransporterPlugin) {
		super(plugin.app);
		this.scope.register(["Shift"], "Enter", (evt) => this.enterTrigger(evt));
		this.scope.register(["Ctrl"], "Enter", (evt) => this.enterTrigger(evt));
	}

	setSuggesterData(suggesterData: Array<SuggesterItem>): void {
		this.data = suggesterData;
	}

	setItemsProvider(provider: () => SuggesterItem[]): void {
		this.itemsProvider = provider;
	}

	async display(
		callBack: (item: SuggesterItem, evt: MouseEvent | KeyboardEvent) => void,
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	): Promise<any> {
		this.callbackFunction = callBack;
		this.open();
	}

	getItems(): SuggesterItem[] {
		if (this.itemsProvider) {
			return this.itemsProvider();
		}
		return this.data;
	}

	getItemText(item: SuggesterItem): string {
		return item.display;
	}

	onChooseItem(): void {
		return;
	} // required by TS, but not using

	renderSuggestion(item: FuzzyMatch<SuggesterItem>, el: HTMLElement): void {
		const div = el.createEl("div");
		div.setAttribute("data-suggestion-id", item.item.display);
		// Check if it's a recent file and add a specific class or visual indicator
		if (item.item.isRecent) {
			div.setText(`Recent file: ${item.item.display}`);
			div.addClass("recent-file-match");
			div.style.fontWeight = "bold"; // Make recent files stand out
		} else {
			div.setText(item.item.display);
		}
	}

	getSuggestions(query: string): FuzzyMatch<SuggesterItem>[] {
		const suggestions = super.getSuggestions(query);
		
		// Sort suggestions to prioritize "Recent file:" matches
		return suggestions.sort((a, b) => {
			const aIsRecent = a.item.isRecent;
			const bIsRecent = b.item.isRecent;
			
			if (aIsRecent && !bIsRecent) return -1;
			if (!aIsRecent && bIsRecent) return 1;
			// Fallback to default score sorting
			return b.score - a.score;
		});
	}

	enterTrigger(evt: KeyboardEvent): void {
		const selectedItem = document.querySelector(".suggestion-item.is-selected");
		if (selectedItem) {
			const selectedId = selectedItem
				.querySelector("div")
				?.getAttribute("data-suggestion-id");
			if (selectedId) {
				const item = this.data.find((i) => i.display === selectedId);
				if (item) {
					this.invokeCallback(item, evt);
					this.close();
				}
			}
		}
	}

	onChooseSuggestion(
		item: FuzzyMatch<SuggesterItem>,
		evt: MouseEvent | KeyboardEvent,
	): void {
		this.invokeCallback(item.item, evt);
	}

	invokeCallback(item: SuggesterItem, evt: MouseEvent | KeyboardEvent): void {
		this.callbackFunction(item, evt);
	}
}
