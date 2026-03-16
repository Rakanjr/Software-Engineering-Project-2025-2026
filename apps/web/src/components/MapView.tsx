import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MapGL, {
	GeolocateControl,
	type MapLayerMouseEvent,
	Marker,
	type ViewStateChangeEvent,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { api } from "@urban-fix/backend/convex/_generated/api";
import {
	CATEGORY_ICONS,
	CATEGORY_TYPES,
	type ReportWithLocationType,
} from "@urban-fix/config";
import { useQuery } from "convex/react";
import {
	Building,
	HelpCircle,
	LocateFixed,
	MapPin,
	Plus,
	Trash2,
	TriangleAlert,
	X,
} from "lucide-react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { cn } from "@/lib/utils";
import { SecondaryButton } from "./ui/SecondaryButton";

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
	onOpenReportModal: (
		coords: { lat: number; lng: number; address?: string } | null,
		isLoading?: boolean,
	) => void;
}

export function MapView({ onOpenReportModal }: MapViewProps) {
	const { resolvedTheme } = useTheme();
	const geoControlRef = useRef<maplibregl.GeolocateControl>(null);

	// zoom 12 is roughly neighborhood-level (~10km radius). anything lower is city/country level.
	const MIN_ZOOM_LEVEL = 12;

	const [queryArea, setQueryArea] = useState<{
		lat: number;
		lng: number;
		zoom: number;
	} | null>(null);

	const [currentLocationString, setCurrentLocationString] = useState<
		string | null
	>(null);
	const [currentCoords, setCurrentCoords] = useState<{
		lat: number;
		lng: number;
	} | null>(null);

	const [pinnedCoords, setPinnedCoords] = useState<{
		lat: number;
		lng: number;
	} | null>(null);

	const [isMapReady, setIsMapReady] = useState(false);

	const rawNearbyReports = useQuery(
		api.reports.getNearbyReports,
		queryArea && queryArea.zoom >= MIN_ZOOM_LEVEL
			? {
					userLat: queryArea.lat,
					userLng: queryArea.lng,
					zoom: queryArea.zoom,
				}
			: "skip",
	);

	const [displayedReports, setDisplayedReports] = useState<
		ReportWithLocationType[]
	>([]);

	// this fixes the report flashing problem, it retains passed reports until a new one is recived, never setting the reports to undefined.
	useEffect(() => {
		if (rawNearbyReports !== undefined) {
			setDisplayedReports(rawNearbyReports);
		}
	}, [rawNearbyReports]);

	const currentMapStyle = useMemo(() => {
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
	}, [resolvedTheme]);

	const handleMapMoveEnd = useCallback((e: ViewStateChangeEvent) => {
		setQueryArea({
			lat: e.viewState.latitude,
			lng: e.viewState.longitude,
			zoom: e.viewState.zoom,
		});
	}, []);

	const handleMapLoad = useCallback(() => {
		if (geoControlRef.current) {
			setIsMapReady(true);
			geoControlRef.current.trigger();
		}
	}, []);

	const handleGeolocate = useCallback(async (e: GeolocationPosition) => {
		const { latitude, longitude } = e.coords;
		setPinnedCoords(null);
		setCurrentCoords({ lat: latitude, lng: longitude });

		try {
			const response = await fetch(
				`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
			);
			const data = await response.json();

			const road = data.address.road || data.address.street;
			const city =
				data.address.city || data.address.town || data.address.village;

			if (road && city) {
				setCurrentLocationString(`${road}, ${city}`);
			}
		} catch (error) {
			console.error("Could not fetch city name:", error);
		}
	}, []);

	const handleMapClick = useCallback((e: MapLayerMouseEvent) => {
		setPinnedCoords({
			lat: e.lngLat.lat,
			lng: e.lngLat.lng,
		});
	}, []);

	const handleCreateReport = useCallback(async () => {
		const coords = pinnedCoords || currentCoords;

		if (!coords) {
			onOpenReportModal(null, false);
			return;
		}

		if (!pinnedCoords && currentCoords && currentLocationString) {
			onOpenReportModal(
				{ ...currentCoords, address: currentLocationString },
				false,
			);
			return;
		}

		onOpenReportModal({ ...coords, address: undefined }, true);

		try {
			const response = await fetch(
				`https://nominatim.openstreetmap.org/reverse?lat=${coords.lat}&lon=${coords.lng}&format=json`,
			);
			const data = await response.json();

			const road = data.address.road || data.address.street;
			const city =
				data.address.city || data.address.town || data.address.village;
			const address = road && city ? `${road}, ${city}` : undefined;

			onOpenReportModal({ ...coords, address }, false);
		} catch (error) {
			console.error("Could not fetch address:", error);
			onOpenReportModal({ ...coords, address: undefined }, false);
		} finally {
		}
	}, [pinnedCoords, currentCoords, currentLocationString, onOpenReportModal]);

	const handleLocateMe = () => {
		geoControlRef.current?.trigger();
	};

	return (
		<div className="relative h-full w-full">
			<div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 rounded-md bg-background/90 backdrop-blur px-4 py-2 shadow-retro border-2 border-border">
				<p className="text-sm font-bold text-foreground">
					Click anywhere on the map to pin an issue
				</p>
			</div>

			{queryArea && queryArea.zoom < MIN_ZOOM_LEVEL && (
				<div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 rounded-md bg-destructive px-4 py-2 shadow-retro text-destructive-foreground font-bold border-2 border-border text-sm">
					Zoom in to see local reports
				</div>
			)}

			<button
				disabled={!isMapReady}
				onClick={handleLocateMe}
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

			<div className="absolute bottom-10 left-4 z-10 rounded-md bg-background p-3 shadow-retro border-2 border-border flex flex-col gap-3">
				<h3 className="text-xs font-black text-foreground uppercase tracking-wider border-b-2 border-border pb-2">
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

			<div className="absolute bottom-10 right-6 z-10 flex gap-4">
				{/* Only show this button if the user has manually dropped a pin */}
				{pinnedCoords && (
					<SecondaryButton
						onClick={() => setPinnedCoords(null)}
						className="flex items-center gap-2 shadow-retro border-border transition-all hover:-translate-y-1 hover:shadow-retro-big active:translate-y-0 active:shadow-none dark:hover:bg-accent"
					>
						<X className="h-5 w-5" />
						Clear Pin
					</SecondaryButton>
				)}

				<PrimaryButton onClick={handleCreateReport}>
					<Plus className="h-5 w-5" />
					Create Report
				</PrimaryButton>
			</div>

			<MapGL
				initialViewState={{
					longitude: -1.9305,
					latitude: 52.4508,
					zoom: 14,
				}}
				style={{ width: "100%", height: "100%" }}
				mapStyle={currentMapStyle}
				onLoad={(e) => {
					handleMapLoad();
					setQueryArea({
						lat: e.target.getCenter().lat,
						lng: e.target.getCenter().lng,
						zoom: e.target.getZoom(),
					});
				}}
				onMoveEnd={handleMapMoveEnd}
				onClick={handleMapClick}
			>
				<GeolocateControl
					ref={geoControlRef}
					style={{ display: "none" }}
					onGeolocate={handleGeolocate}
					onError={() => {}}
				/>

				{pinnedCoords && (
					<Marker
						latitude={pinnedCoords.lat}
						longitude={pinnedCoords.lng}
						anchor="bottom"
					>
						<MapPin className="h-10 w-10 fill-primary stroke-foreground stroke-2" />
					</Marker>
				)}
				{displayedReports?.map((report) => {
					const iconName = CATEGORY_ICONS[report.category];
					const IconComponent = iconMap[iconName] || MapPin;

					return (
						<Marker
							key={report._id}
							latitude={report.latitude}
							longitude={report.longitude}
							anchor="bottom"
							onClick={(e) => {
								e.originalEvent.stopPropagation();
								console.log("Clicked report:", report.title);
							}}
						>
							<div className="relative cursor-pointer group after:absolute after:-inset-4 after:content-['']">
								<div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border bg-background shadow-retro transition-transform group-hover:-translate-y-1 group-hover:bg-accent group-hover:shadow-retro-big">
									<IconComponent className="h-5 w-5 text-foreground group-hover:text-accent-foreground" />
								</div>
							</div>
						</Marker>
					);
				})}
			</MapGL>
		</div>
	);
}
