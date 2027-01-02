import type { AppDefinition } from "@/apps/app.ts";
import JordleIcon from "@/assets/jordle-icon.svg";
import Jorb from "@/assets/jorb.gif";
import { getCalls } from "@/calls/registry.ts";
// import GalleryIcon from "~icons/material-symbols/photo-library";
// import JannualIcon from "~icons/material-symbols/bar-chart-4-bars";
import PhoneIcon from "~icons/material-symbols/phone-enabled";

const callBadge = getCalls("bfe").length;

export const apps: AppDefinition[] = [
	{
		id: "calls",
		name: "Jhone",
		icon: PhoneIcon,
		backgroundColor: "limegreen",
		badge: callBadge,
		route: "/calls",
	},
	{
		id: "jorb",
		name: "Jorb",
		icon: Jorb,
		backgroundColor: "transparent",
		action: () => {
			window.open(
				"https://www.youtube.com/watch?v=sN55iC6xhxA",
				"_blank",
				"noopener,noreferrer",
			);
		},
	},
	{
		id: "jordle",
		name: "Jordle",
		icon: JordleIcon,
		backgroundColor: "transparent",
		route: "/jordle",
	},
];
