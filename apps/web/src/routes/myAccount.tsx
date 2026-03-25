import { api } from "@urban-fix/backend/convex/_generated/api";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/myAccount")({
	component: MyAccountPage,
});

function MyAccountPage() {
	const navigate = useNavigate();
	const currentUser = useQuery(api.users.getCurrentUser);
	const updateRole = useMutation(api.users.updateRole);

	if (currentUser === undefined) {
		return (
			<div className="min-h-screen bg-background p-6 flex items-center justify-center">
				<p className="text-foreground">Loading...</p>
			</div>
		)
	}

	if (!currentUser) {
		return (
			<div className="min-h-screen bg-background p-6 flex items-center justify-center">
				<p className="text-foreground">User not found.</p>
			</div>
		)
	}

	const isManager = currentUser.role === "manager";

	return (
		<div className="min-h-screen bg-background flex justify-center p-6">
			<div className="w-full max-w-3xl space-y-6">
				<div className="flex items-center justify-center gap-4 relative">
					<button
						type="button"
						onClick={() => navigate({ to: "/" })}
						className="absolute left-0 flex items-center gap-2 rounded-md border-2 border-border bg-background px-4 py-2 font-black text-foreground shadow-retro transition-all hover:-translate-y-1 hover:shadow-retro-big"
					>
						<ArrowLeft className="h-4 w-4" />
						Back
					</button>

					<h1 className="text-3xl font-black uppercase tracking-tighter text-foreground text-center">
						My Account
					</h1>
				</div>

				<div className="rounded-xl border-2 border-border bg-background p-6 shadow-retro-big">
					<div className="flex flex-wrap items-center gap-4">
						<h2 className="text-lg font-black text-foreground">Role:</h2>

						<div className="flex items-center gap-3">
							<button
								type="button"
								onClick={async () => {
									if (!isManager) return
									await updateRole({ role: "user" });
								}}
								className={`rounded-md border-2 border-border px-4 py-2 font-black transition-all hover:-translate-y-1 hover:shadow-retro-big ${
									!isManager
										? "bg-primary text-primary-foreground shadow-retro"
										: "bg-background text-foreground"
								}`}
							>
								User
							</button>

							<button
								type="button"
								onClick={async () => {
									if (isManager) return
									await updateRole({ role: "manager" });
								}}
								className={`rounded-md border-2 border-border px-4 py-2 font-black transition-all hover:-translate-y-1 hover:shadow-retro-big ${
									isManager
										? "bg-primary text-primary-foreground shadow-retro"
										: "bg-background text-foreground"
								}`}
							>
								Manager
							</button>
						</div>
					</div>
				</div>

				<div className="rounded-xl border-2 border-border bg-background p-6 shadow-retro-big text-center">
					<h2 className="text-lg font-black text-foreground">
						Other Account Features
					</h2>
					<p className="mt-2 text-sm text-muted-foreground">To be completed.</p>
				</div>
			</div>
		</div>
	)
}
