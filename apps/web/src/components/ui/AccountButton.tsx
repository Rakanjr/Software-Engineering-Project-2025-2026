// ! Remove clutter from hearder.tsx

import { useClerk } from "@clerk/clerk-react";
import { useNavigate } from "@tanstack/react-router";
import {
	Eye,
	EyeOff,
	Moon,
	Sun,
	User,
	Settings,
	MessageCircleQuestion as Question,
	LogOut,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "../theme-provider";
import { RetroIconButton } from "./RetroIconButton";
import DropDown from "./dropdown";

interface AccountButtonProps {
  accessibility: "standard" | "colourblind";
  setAccessibility: (layer: "standard" | "colourblind") => void;
}

const AccountButton = ({
	accessibility,
	setAccessibility,
}: AccountButtonProps) => {
	const { theme, setTheme } = useTheme();
	const { signOut } = useClerk();
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);

	const items = [
		{ label: "My Account" },
		theme === "dark"
			? {
					label: "Light Mode",
					icon: <Sun size={20} />,
					dividerAbove: true,
				}
			: {
					label: "Dark Mode",
					icon: <Moon size={20} />,
					dividerAbove: true,
				},
		accessibility === "colourblind"
			? {
					label: "Standard Map",
					icon: <EyeOff size={20} />,
				}
			: {
					label: "Colour-Blind Map",
					icon: <Eye size={20} />,
				},
		{ label: "Settings", icon: <Settings size={20} /> },
		{ label: "Help & Support", icon: <Question size={20} /> },
		{
			label: "Logout",
			icon: <LogOut size={20} />,
			danger: true,
			dividerAbove: true,
		},
	];

	return (
		<div className="relative">
			<RetroIconButton
				onClick={() => setOpen(!open)}
				aria-label="Open account menu"
			>
				<User size={20} className="text-foreground" />
			</RetroIconButton>

			{open && (
				<DropDown
					data={items}
					onSelect={async (item) => {
						switch (item.label) {
							case "My Account":
								navigate({ to: "/myAccount" });
								break;

							case "Light Mode":
								setTheme("light");
								setAccessibility("standard");
								break;

							case "Dark Mode":
								setTheme("dark");
								setAccessibility("standard");
								break;

							case "Standard Map":
								setAccessibility("standard");
								break;

							case "Colour-Blind Map":
								setTheme("light");
								setAccessibility("colourblind");
								break;

							case "Settings":
								console.log("Opens settings");
								break;

							case "Help & Support":
								console.log("Open help");
								break;

							case "Logout":
								await signOut({ redirectUrl: "/" });
								break;

							default:
								console.warn("Unknown option:", item);
						}

						setOpen(false);
					}}
				/>
			)}
		</div>
	);
};

export default AccountButton;
