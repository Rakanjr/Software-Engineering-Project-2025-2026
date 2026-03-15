import { Loader2, MapPin } from "lucide-react";

interface LocationFieldProps {
	coords: { lat: number; lng: number; address?: string } | null;
	isLoading?: boolean;
}

export function LocationField({ coords, isLoading }: LocationFieldProps) {
	const displayText = isLoading
		? "Loading address..."
		: coords?.address ||
			(coords
				? `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`
				: "Location hasn't been chosen.");

	return (
		<div className="space-y-2">
			<label className="text-sm font-bold uppercase tracking-wider">
				Location
			</label>
			<div className="flex flex-col gap-1">
				<div className="flex items-center gap-3 p-3 rounded-md border-2 border-foreground bg-secondary/50">
					{isLoading ? (
						<Loader2 className="w-5 h-5 text-blue-600 shrink-0 animate-spin" />
					) : (
						<MapPin className="w-5 h-5 text-blue-600 shrink-0" />
					)}
					<span className="font-semibold text-sm truncate flex-1">
						{displayText}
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
