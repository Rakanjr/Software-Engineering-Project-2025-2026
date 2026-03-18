// ! Remove clutter from hearder.tsx

import { Moon, Sun, User, Settings, MessageCircleQuestion as Question, LogOut } from "lucide-react";
import { useState } from "react";
import { useTheme } from "../theme-provider";
import { RetroIconButton } from "./RetroIconButton";
import DropDown from "./dropdown";

const AccountButton = () => {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const items = [
    {label: "My Account"},
    theme === "dark"
      ? {
          label: "Light Mode",
          icon: <Sun size={20} />,
          dividerAbove: true,
        }
      : {
          label: "Dark Mode",
          icon: <Moon size={20} />,
          dividerAbove: true,
        },
    { label: "Settings", icon: <Settings size={20} /> },
    { label: "Help & Support", icon: <Question size={20} /> },
    { label: "Logout", icon: <LogOut size={20} />, danger: true, dividerAbove: true},
  ];

  return (
    <div className="relative">
      <RetroIconButton
        onClick={() => setOpen(!open)}
        aria-label="Open account menu"
      >
        <User size={20} className="text-foreground" />
      </RetroIconButton>

      {open && (
        <DropDown
          data={items}
          onSelect={(item) => {
            switch (item.label) {
              case "Light Mode":
                setTheme("light");
                break;

              case "Dark Mode":
                setTheme("dark");
                break;

              case "Settings":
                console.log("Go to settings");
                break;

              case "Help & Support":
                console.log("Open help");
                break;

              case "Logout":
                console.log("Log out user");
                break;

              default:
                console.warn("Unknown option:", item);
            }

            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default AccountButton;