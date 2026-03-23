import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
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
import type { useMapState } from "@/hooks/map/useMapState";
import { useNearbyReports } from "@/hooks/map/useNearbyReports";
import { MapActionButtons } from "./map/MapActionButtons";
import { MapLegend } from "./map/MapLegend";
import { MapLocateButton } from "./map/MapLocateButton";
import { MapStatusHeader } from "./map/MapStatusHeader";
import { ReportMarkers } from "./map/ReportMarkers";
import { ReportDetailsModal } from "./ReportDetailsModal";

interface MapViewProps {
	onOpenReportModal: (
		coords: { lat: number; lng: number; address?: string } | null,
		isLoading?: boolean,
	) => void;
	mapState: ReturnType<typeof useMapState>;
	accessibility: "standard" | "colourblind";
	isManagerView?: boolean;
}

export function MapView({ onOpenReportModal, mapState, isManagerView, accessibility }: MapViewProps) {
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
	} = mapState;

	const displayedReports = useNearbyReports(queryArea);

	const [activeReportId, setActiveReportId] = useState<Id<"reports"> | null>(
		null,
	);

	const activeReport = useMemo(() => {
		return displayedReports.find((r) => r._id === activeReportId) || null;
	}, [displayedReports, activeReportId]);

	const currentMapStyle = useMemo(() => {
		if (accessibility === "colourblind") return MAP_STYLES.accessible;
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
		}, [resolvedTheme, accessibility]);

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
			if (isManagerView) return;
			setActiveReportId(null);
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

			<ReportDetailsModal
				activeReport={activeReport}
				onClose={() => setActiveReportId(null)}
			/>

			<MapLocateButton
				isMapReady={isMapReady && !!currentCoords}
				onClick={handleLocateMe}
			/>

			<MapLegend />

			{!isManagerView && (
                <MapActionButtons
                    hasPinnedCoords={!!pinnedCoords}
                    onClearPin={() => setPinnedCoords(null)}
                    onCreateReport={handleCreateReport}
                />
            )}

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
					accessibility={accessibility}
                    onReportClick={(report) => {
                        if (!isManagerView) {
                            setActiveReportId(report._id as Id<"reports">);
                        }
                    }}
                />
			</MapGL>
		</div>
	);
}
