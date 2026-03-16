import { LocateFixed } from "lucide-react";
import { cn } from "@/lib/utils";

interface MapLocateButtonProps {
	isMapReady: boolean;
	onClick: () => void;
}

export function MapLocateButton({ isMapReady, onClick }: MapLocateButtonProps) {
	return (
		<button
			disabled={!isMapReady}
			onClick={onClick}
			className={cn(
				"absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center transition-colors",
				"border-2 rounded-md border-border bg-background shadow-retro hover-retro-lift hover:shadow-retro-big active:translate-y-0 active:shadow-none transition-all dark:hover:bg-accent",
				isMapReady &&
					"text-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer",
				!isMapReady && "text-muted-foreground opacity-50 cursor-not-allowed",
			)}
			aria-label="Find my location"
		>
			<LocateFixed className="h-5 w-5" />
		</button>
	);
}
