import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { MapView } from "@/components/MapView";
import { ReportModal } from "@/components/ReportModal";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [reportCoords, setReportCoords] = useState<{
		lat: number;
		lng: number;
	} | null>(null);

	const handleOpenModal = (coords: { lat: number; lng: number } | null) => {
		setReportCoords(coords);
		setIsModalOpen(true);
	};

	return (
		<div className="flex flex-col min-h-screen relative">
			<Header />
			<main className="flex-1 bg-background">
				<MapView onOpenReportModal={handleOpenModal} />
			</main>

			{isModalOpen && (
				<ReportModal
					coords={reportCoords}
					onClose={() => setIsModalOpen(false)}
				/>
			)}
		</div>
	);
}
