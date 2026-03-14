import { useTheme } from "next-themes";
import { useCallback, useMemo, useRef, useState } from "react";
import MapGL, { GeolocateControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

const MAP_STYLES = {
	light: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
	dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const;

export function MapView() {
	const { resolvedTheme } = useTheme();
	const geoControlRef = useRef<maplibregl.GeolocateControl>(null);

	const [currentLocationString, setCurrentLocationString] = useState<
		string | null
	>(null);

	const currentMapStyle = useMemo(() => {
		return resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;
	}, [resolvedTheme]);

	const handleMapLoad = useCallback(() => {
		if (geoControlRef.current) {
			geoControlRef.current.trigger();
		}
	}, []);

	// this function runs ONLY when location is successfully found (it's passed as a param in the GeolocateControl component)
	const handleGeolocate = useCallback(async (e: GeolocationPosition) => {
		const { latitude, longitude } = e.coords;

		try {
			const response = await fetch(
				`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
			);
			const data = await response.json();

			// the nominatim api can return city, town, or village depending on the area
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

	return (
		<div className="relative h-full w-full">
			{currentLocationString && (
				<div className="absolute top-4 left-4 z-10 rounded-lg bg-background px-3 py-2 shadow-retro border-2 border-foreground">
					<p className="text-xs font-semibold text-foreground uppercase tracking-wider">
						Location
					</p>
					<p className="text-sm font-bold text-muted-foreground">
						{currentLocationString}
					</p>
				</div>
			)}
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
					position="top-right"
					onGeolocate={handleGeolocate}
				/>
			</MapGL>
		</div>
	);
}
