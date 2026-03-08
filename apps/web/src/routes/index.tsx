import { SignInButton, UserButton, useUser } from "@clerk/clerk-react";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-fix/backend/convex/_generated/api";
import {
	Authenticated,
	AuthLoading,
	Unauthenticated,
	useQuery,
} from "convex/react";
import { BodyText, PageTitle } from "@/components/ui/typography";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	const privateData = useQuery(api.privateData.get);
	const user = useUser();

	return (
		<>
			<Authenticated>
				<div>
					<PageTitle>Dashboard</PageTitle>
					<BodyText>Welcome {user.user?.fullName}</BodyText>
					<BodyText>privateData: {privateData?.message}</BodyText>
					<UserButton />
				</div>
			</Authenticated>
			<Unauthenticated>
				<SignInButton />
			</Unauthenticated>
			<AuthLoading>
				<div>Loading...</div>
			</AuthLoading>
		</>
	);
}
