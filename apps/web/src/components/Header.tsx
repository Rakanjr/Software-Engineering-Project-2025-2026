import { Bell, List, Map as MapIcon, Moon, Sun, User, Settings, MessageCircleQuestion as Question,LogOut} from "lucide-react";
import { useState } from "react";
import { useTheme } from "./theme-provider";
import { BodyText, PageTitle } from "./ui/Typography";
import { RetroIconButton } from "./ui/RetroIconButton";
import DropDown from "./ui/dropdown";

export function Header() {
	const { theme, setTheme } = useTheme();
	const [view, setView] = useState<"map" | "list">("map");
	const [open, setOpen] = useState(false);
	const items = [
		theme === "dark"
		? {
			label: "Light Mode",
			icon: <Sun size ={20}/>
		}
		: {
			label: "Dark Mode",
			icon: <Moon size={20}/>
		},
		{label: "Settings", icon:<Settings size={20}/>},
		{label: "Help & Support", icon:<Question size ={20}/>},
		{label: "Logout", icon:<LogOut size={20}/>}
				];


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
						onClick={() => setView("map")}
						className={`flex items-center gap-2 px-5 py-2 font-medium transition-colors ${
							view === "map"
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "text-foreground hover:bg-muted"
						}`}
					>
						<MapIcon size={18} />
						Map
					</button>
					<div className="w-0.5 bg-foreground" />
					<button
						onClick={() => setView("list")}
						className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${
							view === "list"
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "text-foreground hover:bg-muted"
						}`}
					>
						<List size={18} />
						List
					</button>
				</div>

				<div className="relative cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center p-2">
					<Bell size={24} className="text-foreground" />
					<div className="absolute top-1 right-1 w-4 h-4 bg-destructive rounded-full flex items-center justify-center text-xs font-bold text-destructive-foreground border-2 border-background">
						1
					</div>
				</div>

{/* ! changing dark theme button to a drop down for user settings */}


				<div className="relative">
					<RetroIconButton
						onClick={() => setOpen(!open)}
						aria-label="Open settings"
					>
						<User size ={20} className="text-foreground" />
					</RetroIconButton>
					

					{open && (
						<DropDown
							data={items}
							onSelect={(item) => {
							switch (item.label) {
								case "Light Mode":
								setTheme("light");
								break;

								case "Dark Mode":
								setTheme("dark");
								break;

								case "Settings":
								console.log("Go to settings");
								break;

								case "Help & Support":
								console.log("Open help");
								break;

								default:
								console.warn("Unknown option:", item);
							}

							setOpen(false);
							}}
						/>
						)}
					</div>


			</div>
		</header>
	);
}
