import { getMessage } from "@urban-fix/config";
import { type ReactMutation, useMutation } from "convex/react";
import type { FunctionReference, OptionalRestArgs } from "convex/server";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";

export const useErrorHandler = () => {
	return useCallback((error: unknown) => {
		const message = getMessage(error);

		console.error(`Error: `, message);

		toast.error("Error", {
			description: message,
		});
	}, []);
};

type VoidReactMutation<M extends FunctionReference<"mutation">> = {
	(...args: OptionalRestArgs<M>): void;
	withOptimisticUpdate: (
		update: Parameters<ReactMutation<M>["withOptimisticUpdate"]>[0],
	) => VoidReactMutation<M>;
};

export const useErrorCatchingMutation = <
	Mutation extends FunctionReference<"mutation">,
>(
	mutation: Mutation,
): VoidReactMutation<Mutation> => {
	const callback = useMutation(mutation);
	const onApiError = useErrorHandler();
	return useMemo(() => {
		const wrap = (m: ReactMutation<Mutation>): VoidReactMutation<Mutation> => {
			const invoke = (...args: OptionalRestArgs<Mutation>): void => {
				void m(...args).catch((err: unknown) => {
					onApiError(err);
				});
			};

			const withOptimisticUpdate = (
				update: Parameters<typeof m.withOptimisticUpdate>[0],
			) => wrap(m.withOptimisticUpdate(update));

			return Object.assign(invoke, { withOptimisticUpdate });
		};

		return wrap(callback);
	}, [callback, onApiError]);
};
