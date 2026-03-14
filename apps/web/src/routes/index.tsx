import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, AuthLoading } from "convex/react";
import { Header } from "@/components/Header";
import { MapView } from "@/components/MapView";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			{/*<Authenticated>*/}
			<div className="flex flex-col min-h-screen">
				<Header />
				<main className="flex-1 p-4 md:p-8 bg-background">
					<MapView />
				</main>
			</div>
			{/*</Authenticated>*/}
			{/*<Unauthenticated>
				<div className="flex items-center justify-center h-full">
					<SignInButton />
				</div>
			</Unauthenticated>*/}
			<AuthLoading>
				<div className="flex items-center justify-center h-full">
					Loading...
				</div>
			</AuthLoading>
		</>
	);
}
