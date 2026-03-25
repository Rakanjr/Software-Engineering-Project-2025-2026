import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { ViewModeProvider, useViewMode } from "@/hooks/useViewMode";

describe("useViewMode Hook", () => {
    it("should default to the manager view", () => {
        const { result } = renderHook(() => useViewMode(), {
            wrapper: ViewModeProvider,
        });

        expect(result.current.viewMode).toBe("manager");
    });

    it("should successfully toggle to the user view", () => {
        const { result } = renderHook(() => useViewMode(), {
            wrapper: ViewModeProvider,
        });

        act(() => {
            result.current.setViewMode("user");
        });

        expect(result.current.viewMode).toBe("user");
    });
});