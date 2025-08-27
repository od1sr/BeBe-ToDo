import TaskItem from "./TaskItem.jsx";
import { STATUS_COLORS, STATUS_NAMES } from "@/config/tasks.jsx";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

export default function TaskList({ tasks, status }){
    const { setNodeRef } = useDroppable({
        id:  status, // column ID
    });

    return <div ref={setNodeRef} className={"w-full rounded-lg h-fit transition " + STATUS_COLORS[status]}>
        <div className="text-left w-full ">
            <h2 className="text-xl font-semibold mt-4 px-4">{ STATUS_NAMES[status] }</h2>
        </div>
        <div  className="flex flex-col p-4 space-y-1">
            <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>            
                { tasks.map((task) => (<TaskItem task={task} key={ task.id }/>)) }        
            </SortableContext>
        </div>
    </div>;
}