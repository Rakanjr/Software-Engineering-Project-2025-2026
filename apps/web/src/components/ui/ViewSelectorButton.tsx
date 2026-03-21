import React, { useState } from "react";
import { Users, ShieldCheck } from "lucide-react";
import DropDown, { type DropDownItem } from "./dropdown";
import { RetroIconButton } from "./RetroIconButton";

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
  const [selected, setSelected] = useState<DropDownItem>(items[0]);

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
            setSelected(item);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default ViewSelectorButton;