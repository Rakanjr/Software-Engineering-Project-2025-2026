import {
	Bell,
	List,
	Map as MapIcon,
	Moon,
	Sun,
	User,
	Settings,
	MessageCircleQuestion as Question,
	LogOut,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "./theme-provider";
import { RetroIconButton } from "./ui/RetroIconButton";
import DropDown from "./ui/dropdown";
import AccountButton from "./ui/AccountButton";
import { BodyText, PageTitle } from "./ui/Typography";
import ViewSelectorButton from "./ui/ViewSelectorButton";

interface HeaderProps {
	activeView: "map" | "list";
	onViewChange: (view: "map" | "list") => void;
}

export function Header({ activeView, onViewChange }: HeaderProps) {
	const [view, setView] = useState<"map" | "list">("map");
	const [showNotifications, setShowNotifications] = useState(false);

	return (
		<header className="flex flex-col sm:flex-row items-center justify-between p-4 border-b-3 border-border bg-background gap-4">
			<div className="flex flex-col w-full sm:w-auto">
				<PageTitle className="tracking-tight text-foreground">
					UrbanFix
				</PageTitle>
				<BodyText className="text-muted-foreground">
					Report and track infrastructure issues
				</BodyText>
			</div>

			<div className="flex items-center gap-4 ml-auto">
				<div className="flex rounded-md border-2 border-border overflow-hidden shadow-retro bg-background">
					<button
						onClick={() => onViewChange("map")}
						className={`flex items-center gap-2 px-5 py-2 font-medium transition-colors ${
							activeView === "map"
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "text-foreground hover:bg-muted"
						}`}
					>
						<MapIcon size={18} />
						Map
					</button>
					<div className="w-0.5 bg-foreground" />
					<button
						onClick={() => onViewChange("list")}
						className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${
							activeView === "list"
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "text-foreground hover:bg-muted"
						}`}
					>
						<List size={18} />
						List
					</button>
				</div>

				<div className="relative">
					<button
						onClick={() => setShowNotifications((prev) => !prev)}
						className="relative cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center p-2"
					>
						<Bell size={24} className="text-foreground" />
						<div className="absolute top-1 right-1 w-4 h-4 bg-destructive rounded-full flex items-center justify-center text-xs font-bold text-destructive-foreground border-2 border-background">
							2
						</div>
					</button>

					{showNotifications && (
						<div className="absolute right-0 mt-2 w-80 bg-background border-2 border-border rounded-lg shadow-retro z-50 p-4">
							<p className="font-semibold text-foreground">Notifications</p>
							<p className="text-sm text-muted-foreground mt-2">
								To be implemented
							</p>
						</div>
					)}
				</div>

				{/* ! changing dark theme button to a drop down for user settings */}
				<ViewSelectorButton />
				<AccountButton />
			</div>
		</header>
	);
}
