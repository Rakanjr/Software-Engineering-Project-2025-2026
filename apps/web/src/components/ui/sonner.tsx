import {
	CircleCheckIcon,
	InfoIcon,
	Loader2Icon,
	OctagonXIcon,
	TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTheme } from "../theme-provider";

const Toaster = ({ ...props }: ToasterProps) => {
	const { theme = "system" } = useTheme();

	return (
		<Sonner
			theme={theme as ToasterProps["theme"]}
			className="toaster group"
			icons={{
				success: <CircleCheckIcon className="size-5" />,
				info: <InfoIcon className="size-5" />,
				warning: <TriangleAlertIcon className="size-5" />,
				error: <OctagonXIcon className="size-5" />,
				loading: <Loader2Icon className="size-5 animate-spin" />,
			}}
			toastOptions={{
				classNames: {
					toast:
						"group toast font-sans border-2 border-foreground bg-background text-foreground shadow-retro-big rounded-xl p-4 flex gap-3 items-center",
					description: "text-muted-foreground font-medium",
					actionButton:
						"bg-primary text-primary-foreground border-2 border-foreground hover-retro-lift shadow-retro px-4 py-2 font-bold",
					cancelButton:
						"bg-muted text-foreground border-2 border-foreground hover-retro-lift shadow-retro px-4 py-2 font-bold",
					error:
						"!bg-destructive/85 !text-destructive-foreground !border-foreground",
					success:
						"!bg-green-500/85 !text-white !border-foreground dark:!bg-green-600/85",
					warning:
						"!bg-yellow-400/85 !text-yellow-950 !border-foreground dark:!bg-yellow-500/85",
					info: "!bg-blue-500/85 !text-white !border-foreground dark:!bg-blue-600/85",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
