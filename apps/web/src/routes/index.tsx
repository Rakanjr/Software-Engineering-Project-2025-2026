import { SignInButton } from "@clerk/clerk-react";
import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { MapView } from "@/components/MapView";
import { ReportModal } from "@/components/ReportModal";
import { SyncUser } from "@/components/SyncUser";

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
		<>
			<Authenticated>
				<SyncUser />
				<div className="flex flex-col min-h-screen relative">
					<Header />
					<main className="flex-1 bg-background">
						<MapView onOpenReportModal={handleOpenModal} />
					</main>

					{isModalOpen && (
						<ReportModal
							coords={reportCoords}
							onClose={() => {
								setIsModalOpen(false);
								setReportCoords(null);
							}}
						/>
					)}
				</div>
			</Authenticated>

			<Unauthenticated>
				<div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
					<h1 className="text-4xl font-black uppercase tracking-tighter mb-4">
						Welcome to Urban Fix!
					</h1>
					<p className="mb-8 font-bold text-muted-foreground">
						Please Sign in to use the app.
					</p>
					<div className="px-8 py-4 border-4 border-foreground shadow-retro-big bg-primary text-primary-foreground font-black uppercase hover-retro-lift hover:shadow-retro-big transition-all cursor-pointer dark:hover:bg-accent dark:hover:text-accent-foreground">
						<SignInButton mode="modal" />
					</div>
				</div>
			</Unauthenticated>

			<AuthLoading>
				<div className="flex items-center justify-center min-h-screen bg-background">
					<div className="animate-bounce font-black text-2xl uppercase">
						Loading Urban Fix...
					</div>
				</div>
			</AuthLoading>
		</>
	);
}
