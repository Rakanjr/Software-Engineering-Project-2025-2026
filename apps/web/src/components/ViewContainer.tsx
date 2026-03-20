import { useState } from "react";
import { Header } from "@/components/Header";
import { ListView } from "@/components/ListView";
import { MapView } from "@/components/MapView";
import { ReportModal } from "@/components/ReportModal";
import { useMapState } from "@/hooks/map/useMapState";

export function ViewContainer() {
	const [activeView, setActiveView] = useState<"map" | "list">("map");
	const [accessibility, setAccessibility] = useState<"standard" | "colourblind">("standard");
	const mapState = useMapState();

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [reportCoords, setReportCoords] = useState<{
		lat: number;
		lng: number;
		address?: string;
	} | null>(null);
	const [isLoadingLocation, setIsLoadingLocation] = useState(false);

	const handleOpenModal = (
		coords: { lat: number; lng: number; address?: string } | null,
		isLoading?: boolean,
	) => {
		setReportCoords(coords);
		setIsLoadingLocation(isLoading ?? false);
		setIsModalOpen(true);
	};

	return (
		<div className="flex flex-col min-h-screen relative">
			<Header activeView={activeView} onViewChange={setActiveView} accessibility={accessibility} setAccessibility={setAccessibility}/>
			<main className="flex-1 bg-background">
				{activeView === "map" ? (
					<MapView onOpenReportModal={handleOpenModal} mapState={mapState} accessibility={accessibility} setAccessibility={setAccessibility} />
				) : (
					<ListView
						currentCoords={mapState.currentCoords}
						pinnedCoords={mapState.pinnedCoords}
					/>
				)}
			</main>

			{isModalOpen && (
				<ReportModal
					coords={reportCoords}
					isLoading={isLoadingLocation}
					onClose={() => {
						setIsModalOpen(false);
						setReportCoords(null);
					}}
				/>
			)}
		</div>
	);
}
