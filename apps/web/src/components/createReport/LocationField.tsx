import { MapPin } from "lucide-react";

interface LocationFieldProps {
	coords: { lat: number; lng: number } | null;
}

export function LocationField({ coords }: LocationFieldProps) {
	return (
		<div className="space-y-2">
			<label className="text-sm font-bold uppercase tracking-wider">
				Location
			</label>
			<div className="flex flex-col gap-1">
				<div className="flex items-center gap-3 p-3 rounded-md border-2 border-foreground bg-secondary/50">
					<MapPin className="w-5 h-5 text-blue-600 shrink-0" />
					<span className="font-semibold text-sm truncate flex-1">
						{coords ? "Current Location" : "Location not captured"}
					</span>
				</div>
				<span className="text-xs text-muted-foreground font-semibold">
					{coords
						? "Location automatically captured"
						: "Please pinpoint the issue on the map"}
				</span>
			</div>
		</div>
	);
}
