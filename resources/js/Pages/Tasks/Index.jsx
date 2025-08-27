import { Head } from "@inertiajs/react";
import TaskList from "../../Components/TaskList.jsx";
import AddTaskField from "../../Components/AddTaskField.jsx";
import BasicLayout from "@/Layouts/Basic.jsx";
import { act, useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { STATUSES } from "@/config/tasks.jsx";
import { 
    closestCenter, 
    DndContext, 
    DragOverlay,
    useSensor,
    useSensors,
    PointerSensor,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import TaskItem from "@/Components/TaskItem.jsx";


export default function TasksIndex({tasks}){
    const getTaskColumns = () => Object.fromEntries(
        STATUSES.map(
            s => [s, tasks.filter(t => t.status === s).sort((t1, t2) => t1.position - t2.position)]
        )
    );
    const [taskColumns, setTaskColumns] = useState(getTaskColumns());
    const [activeTaskStart, setActiveTask] = useState(null);
    // the task that standed after the active task at the time of drag start
    const [afterActiveTask, setAfterActiveTask] = useState(null); 
    
    useEffect(() => { // disable caching (fresh data only!)
        router.reload({ only: ["tasks"] });
    }, []);

    useEffect(() => {
        setTaskColumns(getTaskColumns());
    }, [tasks]);

    const handleDragStart = ({ active }) => {
        const active_t = tasks.find(t => t.id === active.id);
        if (!active_t)
            console.log('ЧЗХ')
        setActiveTask(active_t);

        const i = taskColumns[active_t.status].findIndex(t => t.id === active.id);
        setAfterActiveTask(taskColumns[active_t.status][i + 1] ?? null);

    };

    const handleDragOver = ({ active, over }) => {
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;
        if (activeId === overId) return;

        setTaskColumns(prev => {
            // find which column active task comes from
            const sourceColumn = Object.keys(prev).find(col =>
                prev[col].some(t => t.id === activeId)
            );
            if (!sourceColumn) return prev;

            const sourceIndex = prev[sourceColumn].findIndex(t => t.id === activeId);

            // case 1: dragged over empty column (droppable id is string)
            if (typeof overId === "string") {
                const destinationColumnId = overId;
                if (sourceColumn === destinationColumnId) return prev;

                return {
                    ...prev,
                    [sourceColumn]: prev[sourceColumn].filter(t => t.id !== activeId),
                    [destinationColumnId]: [
                    ...prev[destinationColumnId],
                    { ...activeTaskStart, status: destinationColumnId },
                    ],
                };
            }

            // case 2: dragged over another task
            const destinationColumnId = Object.keys(prev).find(col =>
                prev[col].some(t => t.id === overId)
            );
            if (!destinationColumnId) return prev;

            const overIndex = prev[destinationColumnId].findIndex(t => t.id === overId);

            // same column → reorder
            if (sourceColumn === destinationColumnId) {
                return {
                    ...prev,
                    [sourceColumn]: arrayMove(
                        prev[sourceColumn],
                        sourceIndex,
                        overIndex
                    ),
                };
            }

            // cross column → remove + insert
            const newSource = [...prev[sourceColumn]];
            newSource.splice(sourceIndex, 1);

            const newDestination = [...prev[destinationColumnId]];
            // default: insert before "overIndex"
            let insertIndex = overIndex;

            const isBelowOverItem =  
                active.rect.current.translated &&
                active.rect.current.translated.top >
                over.rect.top;
            if (isBelowOverItem)
                insertIndex = overIndex + 1;

            newDestination.splice(insertIndex, 0, {
                ...activeTaskStart,
                status: destinationColumnId,
            });

            return {
                ...prev,
                [sourceColumn]: newSource,
                [destinationColumnId]: newDestination,
            };
        });
    };

    const dragEnd = (e) => {
        console.log('dragEnd');
        const {active, over} = e;
        setActiveTask(null);
        setAfterActiveTask(null);
        
        if (!activeTaskStart || !over || !active){
            console.log('Хз');
            return;
        }

        const activeId = active.id;
        const overId = over.id;

        const sourceColumnId = Object.keys(taskColumns).find(col =>
            taskColumns[col].some(t => t.id === activeId)
        );
        if (!sourceColumnId){ console.log('ЧЗХ'); return};

        const activeCurrent = taskColumns[sourceColumnId].find(t => t.id === activeId);
        const afterActiveCurrentIndex = taskColumns[activeCurrent.status].findIndex(t => t.id === activeId) + 1
        const afterActiveCurrentTask = taskColumns[activeCurrent.status][afterActiveCurrentIndex] ?? null;


        const destinationColumnId = typeof overId === "string" ? overId : Object.keys(taskColumns).find(col =>
            taskColumns[col].some(t => t.id === overId)
        );
            
        if (activeCurrent.status === destinationColumnId){
            // check if the next task is the same as before we dragged the task
            if (afterActiveCurrentTask?.id === afterActiveTask?.id && activeTaskStart.status === destinationColumnId){
                console.log('Whatever', afterActiveCurrentTask?.id, afterActiveTask?.id, activeTaskStart.status, destinationColumnId);
                return;
            }
        }

        const afterOverCurrentIndex = taskColumns[destinationColumnId].findIndex(t => t.id === overId) + 1
        const afterOverCurrentTask = taskColumns[destinationColumnId][afterOverCurrentIndex] ?? null;

        if (afterOverCurrentTask?.id === afterActiveTask?.id && activeTaskStart.status === destinationColumnId){

            console.log('Whatever 3', afterOverCurrentTask?.id, afterActiveTask?.id, activeTaskStart.status, destinationColumnId);
            return;
        }

        console.log('Всё ок');

        if (!afterOverCurrentTask && activeTaskStart.status !== destinationColumnId){
            router.patch(route('tasks.update', activeTaskStart), {
                status: destinationColumnId
            })
        } else if (afterOverCurrentTask){
            console.log('put', activeTaskStart.id, 'before', afterOverCurrentTask.id);            
            router.put(route('tasks.putBefore', {t1: activeTaskStart, t2: afterOverCurrentTask}), 
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        router.reload({ only: ["task"] });
                    },
                    onError: (errors) => {
                        console.log(errors);
                    }

            })
        } else { // move to the bottom
        
            router.patch(route('tasks.update', {task: activeTaskStart}), 
                {
                    position: Math.max(...taskColumns[destinationColumnId].map(t => t.position)) + 1
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        router.reload({ only: ["task"] });
                    },
                    onError: (errors) => {
                        console.log(errors);
                    }
            })
        }

    };

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        })
    );

    return <>
        <Head title="Список задач"/>

        <BasicLayout>
            <div className="max-w-7xl w-full mx-auto sm:px-6 lg:px-8">
                <div className="mt-8 bg-white overflow-hidden shadow sm:rounded-lg">
                    <AddTaskField/>

                    <DndContext 
                        collisionDetection={closestCenter} 
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDragEnd={dragEnd} 
                        sensors={sensors}
                    >
                            <div className="flex m-4 gap-4">
                                { STATUSES.map((status, i) => (<TaskList tasks={taskColumns[status]} status={status} key={i}/>)) }
                            </div>
                        <DragOverlay>
                            {activeTaskStart ? <TaskItem task={activeTaskStart} disableSilent/> : null}
                        </DragOverlay>
                    </DndContext>
                </div>
            </div>
        </BasicLayout>        
    </>;
}