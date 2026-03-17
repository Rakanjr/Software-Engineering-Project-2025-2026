import React from "react";

// ! object that drops down when drop down button pressed 
type DropDownProps = {
    data?: string[];
    onSelect?: (item: string) => void;
};

const liCls = "p-3 border text-gray-700 hover:text-white hover:bg-indigo-700"

const DropDown = ({ data = [], onSelect }: DropDownProps) => (
    <div className="shadow h-auto w-56 absolute right-0 mt-2 bg-white z-50">
        <ul className="text-center">
            {data.map((item, i) => (
               <li 
                    key={i} 
                    className={liCls}
                    onClick={() => onSelect?.(item)}
                >
                {item}
               </li> 
            ))}
        </ul>
    </div>
);

export default DropDown;