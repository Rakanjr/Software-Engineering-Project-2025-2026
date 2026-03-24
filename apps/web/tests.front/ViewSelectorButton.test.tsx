import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ViewSelectorButton from "@/components/ui/ViewSelectorButton";
import { ViewModeProvider } from "@/hooks/useViewMode";

vi.mock("convex/react", () => ({
    useQuery: vi.fn(() => ({ role: "manager" })),
}));

describe("ViewSelectorButton Component", () => {
    it("renders the button if the user is a manager", () => {
        render(
            <ViewModeProvider>
                <ViewSelectorButton />
            </ViewModeProvider>
        );

        expect(screen.getByText("Management")).toBeDefined();
    });
});