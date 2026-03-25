import { render, screen, fireEvent } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { useState } from "react";
import AccountButton from "../src/components/ui/AccountButton";
import { MapView } from "../src/components/MapView";
import { ReportDetailsType, CATEGORY_SHAPES } from "@urban-fix/config";

vi.mock("react-map-gl/maplibre", () => ({
	default: ({ children, mapStyle }: any) => (
		<div data-testid="map" data-mapstyle={mapStyle}>
			{children}
		</div>
	),
	GeolocateControl: () => <div />,
	Marker: ({ children }: any) => <div data-testid="marker">{children}</div>,
}));

const reports: ReportDetailsType[] = [
	{ _id: "r1", category: "Road/Path Hazard", latitude: 51.5, longitude: -0.1 },
	{ _id: "r2", category: "Sanitation", latitude: 51.51, longitude: -0.12 },
];
vi.mock("../src/hooks/map/useNearbyReports", () => ({
	useNearbyReports: () => reports,
}));

const fakeMapState = {
	queryArea: { lat: 0, lng: 0, zoom: 10 },
	setQueryArea: vi.fn(),
	currentLocationString: "",
	setCurrentLocationString: vi.fn(),
	currentCoords: null,
	setCurrentCoords: vi.fn(),
	pinnedCoords: null,
	setPinnedCoords: vi.fn(),
	isMapReady: true,
	setIsMapReady: vi.fn(),
	reverseGeocode: vi.fn(),
};

it("switches to colourblind map style and markers update shape", () => {
	function TestComponent() {
		const [accessibility, setAccessibility] = useState<
			"standard" | "colourblind"
		>("standard");
		return (
			<>
				<AccountButton
					accessibility={accessibility}
					setAccessibility={setAccessibility}
				/>
				<MapView
					accessibility={accessibility}
					mapState={fakeMapState as any}
					onOpenReportModal={vi.fn()}
				/>
			</>
		);
	}

	render(<TestComponent />);

	fireEvent.click(screen.getByLabelText("Open account menu"));
	fireEvent.click(screen.getByText("Colour-Blind Map"));

	const map = screen.getByTestId("map");
	expect(map).toHaveAttribute("data-mapstyle", "accessible-style");

	const allMarkers = screen.getAllByTestId("marker");
	expect(allMarkers).toHaveLength(reports.length);

	allMarkers.forEach((marker, i) => {
		const report = reports[i];
		const innerDiv = marker.querySelector("div");
		expect(innerDiv?.className).toContain(CATEGORY_SHAPES[report.category]);
	});
});
