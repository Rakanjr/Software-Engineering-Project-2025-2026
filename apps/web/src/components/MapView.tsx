import { useTheme } from "next-themes";
import { useMemo } from "react";
import MapGL, { GeolocateControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

const MAP_STYLES = {
	light: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
	dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const;

export function MapView() {
	const { resolvedTheme } = useTheme();

	const currentMapStyle = useMemo(() => {
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
	}, [resolvedTheme]);

	return (
		<div className="relative isolate flex h-full w-full items-center justify-center overflow-hidden">
			<MapGL
				initialViewState={{
					longitude: -74.006,
					latitude: 40.7128,
					zoom: 12,
				}}
				style={{ width: "100%", height: "100%" }}
				mapStyle={currentMapStyle}
			>
				<GeolocateControl position="top-right" />
			</MapGL>
		</div>
	);
}
