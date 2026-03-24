import React from "react";

// ! object that drops down when drop down button pressed 

type DropDownItem = {
    label: string;
    icon?: React.ReactNode;
    danger?: boolean;
    dividerAbove?: boolean;
};

type DropDownProps = {
    data?: DropDownItem[];
    onSelect?: (item: DropDownItem) => void;
    className?: string;
    itemClassName?: string;
};

const itemStyle =
  "p-3 text-foreground flex items-center gap-3 cursor-pointer rounded-md transition-colors hover:bg-muted";

// ! https://medium.com/@alexandprivate/a-button-dropdown-in-react-and-not-3fc16525da62 - code help for dropdown

const DropDown = ({ data = [], onSelect, className = "", itemClassName = "" }: DropDownProps) => (
    <div className={`shadow-xl h-auto w-56 absolute right-0 mt-2 bg-popover text-popover-foreground z-50 border-2 border-border rounded-md p-1 ${className}`}>
        <ul className="text-left">
            {data.map((item, i) => (
                <React.Fragment key={i}>
                
                {item.dividerAbove && (
                    <hr className="my-1 border-border" />
                )}

                <li 
                    className={`${itemStyle} ${item.danger ? "text-red-500" : ""} ${itemClassName}`}
                    onClick={() => onSelect?.(item)}
                >
                    {item.icon &&  (
                    <span className="flex items-center justify-center">
                        {item.icon}
                    </span>
                    )}
                    <span>{item.label}</span>
                </li> 
                
                </React.Fragment>
            ))}
        </ul>
    </div>
);

export default DropDown;