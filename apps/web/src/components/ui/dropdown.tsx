import React from "react";

// ! object that drops down when drop down button pressed 

type DropDownItem = { // ! this allows the dropdown to also show an icon not just text
    label: string;
    icon?: React.ReactNode;
    danger?: boolean;
    dividerAbove?: boolean;
};

type DropDownProps = {
    data?: DropDownItem[];
    onSelect?: (item: DropDownItem) => void;
};

const liCls =
  "p-3 text-gray-700 hover:text-white hover:bg-indigo-700 flex items-center gap-3 cursor-pointer hover:bg-muted transition-colors";


// ! https://medium.com/@alexandprivate/a-button-dropdown-in-react-and-not-3fc16525da62 - code help for dropdown

const DropDown = ({ data = [], onSelect }: DropDownProps) => (
    <div className="shadow h-auto w-56 absolute right-0 mt-2 bg-white z-50 border-2 border-border rounded-md hover:bg-muted transition-colors cursor-pointer">
        <ul className="text-left">
            {data.map((item, i) => (
                <React.Fragment key={i}>
                
                {item.dividerAbove && (
                    <hr className="my-1 border-border border-1" />
                )}

                <li 
                    className={`${liCls} ${item.danger ? "text-red-500" : ""}`}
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