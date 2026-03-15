import { useTheme } from "next-themes";
import { useCallback, useMemo, useRef, useState } from "react";
import MapGL, { GeolocateControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { CATEGORY_ICONS, CATEGORY_TYPES } from "@urban-fix/config";
import {
	Building,
	HelpCircle,
	LocateFixed,
	Plus,
	Trash2,
	TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MAP_STYLES = {
	light: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
	dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const;

const iconMap: Record<string, React.ElementType> = {
	TriangleAlert,
	Building,
	Trash2,
	HelpCircle,
};

interface MapViewProps {
	onOpenReportModal: (coords: { lat: number; lng: number } | null) => void;
}

export function MapView({ onOpenReportModal }: MapViewProps) {
	const { resolvedTheme } = useTheme();
	const geoControlRef = useRef<maplibregl.GeolocateControl>(null);

	const [currentLocationString, setCurrentLocationString] = useState<
		string | null
	>(null);
	const [currentCoords, setCurrentCoords] = useState<{
		lat: number;
		lng: number;
	} | null>(null);
	const [isMapReady, setIsMapReady] = useState(false);

	const currentMapStyle = useMemo(() => {
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
	}, [resolvedTheme]);

	const handleMapLoad = useCallback(() => {
		if (geoControlRef.current) {
			setIsMapReady(true);
			geoControlRef.current.trigger();
		}
	}, []);

	const handleGeolocate = useCallback(async (e: GeolocationPosition) => {
		const { latitude, longitude } = e.coords;

		setCurrentCoords({ lat: latitude, lng: longitude });

		try {
			const response = await fetch(
				`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
			);
			const data = await response.json();

			const city =
				data.address.city || data.address.town || data.address.village;
			const country = data.address.country;

			if (city && country) {
				setCurrentLocationString(`${city}, ${country}`);
			}
		} catch (error) {
			console.error("Could not fetch city name:", error);
		}
	}, []);

	const handleCreateReport = useCallback(() => {
		onOpenReportModal(currentCoords);
	}, [currentCoords, onOpenReportModal]);

	return (
		<div className="relative h-full w-full">
			<button
				disabled={!isMapReady}
				onClick={() => geoControlRef.current?.trigger()}
				className={cn(
					"absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center transition-colors",
					"border-2 rounded-md border-foreground bg-background shadow-retro hover-retro-lift hover:shadow-retro-big active:translate-y-0 active:shadow-none transition-all dark:hover:bg-accent",
					isMapReady &&
						"text-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer",
					!isMapReady && "text-muted-foreground opacity-50 cursor-not-allowed",
				)}
				aria-label="Find my location"
			>
				<LocateFixed className="h-5 w-5" />
			</button>

			{currentLocationString && (
				<div className="absolute top-4 left-4 z-10 rounded-md bg-background px-3 py-2 shadow-retro border-2 border-foreground">
					<p className="text-xs font-semibold text-foreground uppercase tracking-wider">
						Location
					</p>
					<p className="text-sm font-bold text-muted-foreground">
						{currentLocationString}
					</p>
				</div>
			)}

			<div className="absolute bottom-10 left-4 z-10 rounded-md bg-background p-3 shadow-retro border-2 border-foreground flex flex-col gap-3">
				<h3 className="text-xs font-black text-foreground uppercase tracking-wider border-b-2 border-foreground pb-2">
					Issue Types
				</h3>
				<div className="flex flex-col gap-2">
					{CATEGORY_TYPES.map((category) => {
						const Icon = iconMap[CATEGORY_ICONS[category]];

						return (
							<div
								key={category}
								className="flex items-center gap-2 text-foreground"
							>
								{Icon && <Icon className="h-4 w-4" />}
								<span className="text-sm font-bold">{category}</span>
							</div>
						);
					})}
				</div>
			</div>

			<button
				onClick={handleCreateReport}
				className="absolute bottom-10 right-10 z-10 flex items-center gap-2 px-6 py-3 font-bold bg-primary text-primary-foreground rounded-md border-2 border-foreground shadow-retro hover-retro-lift hover:shadow-retro-accent active:translate-y-0 active:shadow-none transition-all hover:bg-primary-accent hover:text-primary-accent-foreground cursor-pointer"
			>
				<Plus className="h-5 w-5" />
				Create Report
			</button>

			<MapGL
				initialViewState={{
					longitude: -1.9305,
					latitude: 52.4508,
					zoom: 14,
				}}
				style={{ width: "100%", height: "100%" }}
				mapStyle={currentMapStyle}
				onLoad={handleMapLoad}
			>
				<GeolocateControl
					ref={geoControlRef}
					style={{ display: "none" }}
					onGeolocate={handleGeolocate}
				/>
			</MapGL>
		</div>
	);
}
