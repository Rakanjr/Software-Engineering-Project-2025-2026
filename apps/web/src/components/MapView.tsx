import { useTheme } from "next-themes";
import { useCallback, useMemo, useRef } from "react"; // Removed useEffect, added useCallback
import MapGL, { GeolocateControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

const MAP_STYLES = {
	light: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
	dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const;

export function MapView() {
	const { resolvedTheme } = useTheme();
	const geoControlRef = useRef<maplibregl.GeolocateControl>(null);

	const currentMapStyle = useMemo(() => {
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
	}, [resolvedTheme]);

	const handleMapLoad = useCallback(() => {
		if (geoControlRef.current) {
			geoControlRef.current.trigger();
		}
	}, []);

	return (
		<div className="relative isolate flex h-full w-full items-center justify-center overflow-hidden">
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
				<GeolocateControl ref={geoControlRef} position="top-right" />
			</MapGL>
		</div>
	);
}
