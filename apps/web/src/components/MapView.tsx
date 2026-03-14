import { LocateFixed } from "lucide-react";

export function MapView() {
	return (
		<div className="w-full h-full border-2 border-foreground rounded-lg shadow-retro-big bg-accent/20 flex items-center justify-center p-4 relative overflow-hidden">
			<div className="z-10 bg-background border-2 border-foreground shadow-retro-big p-6 rounded-xl flex flex-col items-center max-w-sm text-center">
				<div className="w-16 h-16 border-2 border-foreground rounded-full flex items-center justify-center mb-4 bg-blue-100 dark:bg-blue-900 shadow-retro">
					<LocateFixed />
				</div>
				<h3 className="text-xl font-bold mb-2">Map View</h3>
				<p className="text-muted-foreground text-sm">
					Infrastructure issues will appear here on the map /testing.  
				</p>
			</div>
		</div>
	);
}
