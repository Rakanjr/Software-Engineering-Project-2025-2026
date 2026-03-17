import { useTheme } from "next-themes";
import { useCallback, useMemo, useRef, useState } from "react";
import MapGL, {
	GeolocateControl,
	type MapLayerMouseEvent,
	Marker,
	type ViewStateChangeEvent,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { MAP_STYLES, MIN_ZOOM_LEVEL } from "@urban-fix/config";
import { MapPin } from "lucide-react";
import { useMapState } from "@/hooks/map/useMapState";
import { useNearbyReports } from "@/hooks/map/useNearbyReports";
import { MapActionButtons } from "./map/MapActionButtons";
import { MapLegend } from "./map/MapLegend";
import { MapLocateButton } from "./map/MapLocateButton";
import { MapStatusHeader } from "./map/MapStatusHeader";
import { ReportMarkers } from "./map/ReportMarkers";

interface MapViewProps {
	onOpenReportModal: (
		coords: { lat: number; lng: number; address?: string } | null,
		isLoading?: boolean,
	) => void;
}

export function MapView({ onOpenReportModal }: MapViewProps) {
	const { resolvedTheme } = useTheme();
	const geoControlRef = useRef<maplibregl.GeolocateControl>(null);

	const {
		queryArea,
		setQueryArea,
		currentLocationString,
		setCurrentLocationString,
		currentCoords,
		setCurrentCoords,
		pinnedCoords,
		setPinnedCoords,
		isMapReady,
		setIsMapReady,
		reverseGeocode,
	} = useMapState();

	const displayedReports = useNearbyReports(queryArea);

	const[activeReport, setActiveReport] = useState< 
		(import("@urban-fix/config").ReportWithLocationType | null)
	>(null);


	const currentMapStyle = useMemo(() => {
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
	}, [resolvedTheme]);

	const handleMapMoveEnd = useCallback(
		(e: ViewStateChangeEvent) => {
			setQueryArea({
				lat: e.viewState.latitude,
				lng: e.viewState.longitude,
				zoom: e.viewState.zoom,
			});
		},
		[setQueryArea],
	);

	const handleMapLoad = useCallback(() => {
		if (geoControlRef.current) {
			setIsMapReady(true);
			geoControlRef.current.trigger();
		}
	}, [setIsMapReady]);

	const handleGeolocate = useCallback(
		async (e: GeolocationPosition) => {
			const { latitude, longitude } = e.coords;
			setPinnedCoords(null);
			setCurrentCoords({ lat: latitude, lng: longitude });

			const address = await reverseGeocode(latitude, longitude);
			if (address) {
				setCurrentLocationString(address);
			}
		},
		[
			setPinnedCoords,
			setCurrentCoords,
			reverseGeocode,
			setCurrentLocationString,
		],
	);

	const handleMapClick = useCallback(
		(e: MapLayerMouseEvent) => {
			setActiveReport(null);
			setPinnedCoords({
				lat: e.lngLat.lat,
				lng: e.lngLat.lng,
			});
		},
		[setPinnedCoords],
	);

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
			const address = await reverseGeocode(coords.lat, coords.lng);
			onOpenReportModal({ ...coords, address }, false);
		} catch (error) {
			console.error("Could not fetch address:", error);
			onOpenReportModal({ ...coords, address: undefined }, false);
		}
	}, [
		pinnedCoords,
		currentCoords,
		currentLocationString,
		onOpenReportModal,
		reverseGeocode,
	]);

	const handleLocateMe = () => {
		geoControlRef.current?.trigger();
	};

	return (
		<div className="relative h-full w-full">
			<MapStatusHeader
				queryArea={queryArea}
				minZoomLevel={MIN_ZOOM_LEVEL}
				currentLocationString={currentLocationString}
			/>

			{activeReport && (
				<div className="absolute inset-0 z-20 flex items-center justify-center bg-background/60 p-4 backdrop-blur-sm">
					<div className="w-full max-w-3xl rounded-xl border-2 border-border bg-background shadow-retro-big">
						<div className="flex items-center justify-between border-b-2 border-border px-6 py-5">
							<h2 className="text-2xl font-black text-foreground">
								{activeReport.title}
							</h2>
							<button
								type="button"
								onClick={() => setActiveReport(null)}
								className="rounded-md border-2 border-border bg-background px-3 py-2 text-foreground shadow-retro transition-all hover:-translate-y-1 hover:shadow-retro-big"
								aria-label="Close report details"
							>
								×
							</button>
						</div>

						<div className="p-6">
							<p className="text-sm text-muted-foreground">
								Report details will go here next.
							</p>
						</div>
					</div>
				</div>
			)}

			<MapLocateButton
				isMapReady={isMapReady && !!currentCoords}
				onClick={handleLocateMe}
			/>

			<MapLegend />

			<MapActionButtons
				hasPinnedCoords={!!pinnedCoords}
				onClearPin={() => setPinnedCoords(null)}
				onCreateReport={handleCreateReport}
			/>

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

				<ReportMarkers 
				reports={displayedReports}
				onReportClick={setActiveReport} 
				/>
			</MapGL>
		</div>
	);
}
