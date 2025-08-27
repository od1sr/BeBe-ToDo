import { STATUSES, STATUS_NAMES, TOGGLE_STATUS_COLLORS } from "@/config/tasks";
import { Listbox, ListboxOption } from "@headlessui/react";

export default function TaskStatus({ data, setData, submit, className }){
    const bgColor = TOGGLE_STATUS_COLLORS[data.status];

    return <div 
        className={ "text-md text-white rounded w-32 " + bgColor + " " + className ?? "" }
    >
        <select
            value={data.status}
            onChange={(e) => {
                setData('status', e.target.value);
            }}
            className="cursor-pointer w-full bg-inherit border-none px-2 focus:border-none focus:ring-0 rounded"            
        >
            { STATUSES.map((status) => (
                <option
                    key={status}
                    value={status}
                    className="cursor-pointer"
                >
                    { STATUS_NAMES[status] }
                </option>
            )) }
        </select>
    </div>;
}