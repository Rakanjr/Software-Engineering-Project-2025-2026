import { useEffect } from "react";
import { api } from "@urban-fix/backend/convex/_generated/api";
import { useMutation } from "convex/react";

// for syncing the user with the backend (to stop race conditions)
export function SyncUser() {
	const storeUser = useMutation(api.users.createUser);

	useEffect(() => {
		storeUser().catch(console.error);
	}, [storeUser]);

	return null;
}
