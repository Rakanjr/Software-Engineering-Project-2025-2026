import { GeolocateControl } from "react-map-gl/maplibre";
import MapGL from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

export function MapView() {
	return (
		<div className="w-full h-full border-2 border-foreground rounded-lg shadow-retro-big bg-accent/20 flex items-center justify-center relative overflow-hidden isolate">
			<MapGL
				initialViewState={{
					longitude: -74.006,
					latitude: 40.7128,
					zoom: 12,
				}}
				style={{ width: "100%", height: "100%" }}
				mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
			>
				<GeolocateControl position="top-right" />
			</MapGL>
		</div>
	);
}
