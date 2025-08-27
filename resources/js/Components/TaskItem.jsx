import { Link } from '@inertiajs/react'; 
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function TaskItem( { task, disableSilent=false } ) {
    const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({
        id: task.id,
       
    });
    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
        opacity: isDragging ? 0.3 : 1,
        pointerEvents: isDragging ? "none" : "auto",
    };

    return <Link 
        href={ route('tasks.show', task) }
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        style={style}
        className={"flex justify-between w-full rounded-md hover:shadow-md bg-white"} 
    >
        <div 
        className="w-full px-4 py-2"
        >
            <div className="w-full">
                { task.title }
                <div className='flex flex-row justify-between'>
                    <div className="block text-sm">
                        {/* { new Date(task.created_at).toLocaleString(
                            'ru', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } */
                            "id:"+task.id
                        }
                    </div>
                    <div className="block text-sm">
                        { task.position }
                    </div>
                </div>
            </div>
        </div>
    </Link>;
}