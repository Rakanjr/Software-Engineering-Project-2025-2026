import { createContext, useContext, useState, type ReactNode } from "react";

interface ViewModeContextType {
    viewMode: "manager" | "user";
    setViewMode: (mode: "manager" | "user") => void;
}

const ViewModeContext = createContext<ViewModeContextType | undefined>(undefined);

export function ViewModeProvider({ children }: { children: ReactNode }) {
    // Default to manager view if they have the role
    const [viewMode, setViewMode] = useState<"manager" | "user">("manager");
    
    return (
        <ViewModeContext.Provider value={{ viewMode, setViewMode }}>
            {children}
        </ViewModeContext.Provider>
    );
}

export function useViewMode() {
    const context = useContext(ViewModeContext);
    if (!context) throw new Error("useViewMode must be used within a ViewModeProvider");
    return context;
}