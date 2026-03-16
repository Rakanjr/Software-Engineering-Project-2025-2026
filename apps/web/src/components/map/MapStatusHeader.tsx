import { MapPin } from "lucide-react";

interface MapStatusHeaderProps {
	queryArea: { lat: number; lng: number; zoom: number } | null;
	minZoomLevel: number;
	currentLocationString: string | null;
}

export function MapStatusHeader({
	queryArea,
	minZoomLevel,
	currentLocationString,
}: MapStatusHeaderProps) {
	return (
		<>
			<div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 rounded-md bg-background/90 backdrop-blur px-4 py-2 shadow-retro border-2 border-border">
				<p className="text-sm font-bold text-foreground">
					Click anywhere on the map to pin an issue
				</p>
			</div>

			{queryArea && queryArea.zoom < minZoomLevel && (
				<div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 rounded-md bg-destructive px-4 py-2 shadow-retro text-destructive-foreground font-bold border-2 border-border text-sm">
					Zoom in to see local reports
				</div>
			)}

			{currentLocationString && (
				<div className="absolute top-4 left-4 z-10 rounded-md bg-background px-3 py-2 shadow-retro border-2 border-border">
					<div className="flex items-center gap-1.5 mb-0.5">
						<MapPin className="h-3.5 w-3.5 text-foreground" />
						<p className="text-xs font-semibold text-foreground uppercase tracking-wider">
							Location
						</p>
					</div>
					<p className="text-sm font-bold text-muted-foreground">
						{currentLocationString}
					</p>
				</div>
			)}
		</>
	);
}
