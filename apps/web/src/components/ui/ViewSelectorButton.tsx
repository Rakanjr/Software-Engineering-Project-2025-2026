import React, { useState } from "react";
import { Users, ShieldCheck } from "lucide-react";
import DropDown, { type DropDownItem } from "./dropdown";
import { RetroIconButton } from "./RetroIconButton";
import { useViewMode } from "@/hooks/useViewMode";
import { useQuery } from "convex/react";
import { api } from "@urban-fix/backend/convex/_generated/api";

const items: DropDownItem[] = [
  {
    label: "User View",
    icon: <Users size={20} />,
  },
  {
    label: "Management",
    icon: <ShieldCheck size={20} />,
  },
];

const ViewSelectorButton = () => {
  const [open, setOpen] = useState(false);
  
  const { viewMode, setViewMode } = useViewMode();
  const currentUser = useQuery(api.users.getCurrentUser);

  if (currentUser?.role !== "manager") return null;

  const selected = viewMode === "manager" ? items[1] : items[0];

  return (
    <div className="relative">
      <RetroIconButton onClick={() => setOpen(!open)}>
        {selected.icon}
        {selected.label}
      </RetroIconButton>

      {open && (
        <DropDown
          data={items}
          onSelect={(item) => {
            setViewMode(item.label === "Management" ? "manager" : "user");
            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default ViewSelectorButton;