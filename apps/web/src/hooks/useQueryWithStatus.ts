import { useQueries } from "convex/react";
import type { FunctionArgs, FunctionReference } from "convex/server";
import { makeUseQueryWithStatus } from "convex-helpers/react";

const useQueryWithStatusBase = makeUseQueryWithStatus(useQueries);

export function useQueryWithStatus<Query extends FunctionReference<"query">>(
	query: Query,
	args?: FunctionArgs<Query> | "skip",
) {.
	return useQueryWithStatusBase(query, args);
}
