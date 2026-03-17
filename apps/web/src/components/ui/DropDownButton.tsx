import React, { useState } from 'React';
import DropDown from './dropdown';
import { Button } from './button';

const DropDownButton = () => {
    const [open, setOpen] = useState(false);
    const data = ["Colour theme", "Settings", "Help & Support", "Logout"];

    return (
        <div className = "relative inline-black">
            <Button onClick = {() => setOpen(!open)}>
                My Account
            </Button>

            {open && <DropDown data={data} />}
        </div>
    );
};

export default DropDownButton;