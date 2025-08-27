import { useForm, router, Head } from '@inertiajs/react';
import { useEffect } from 'react';
import BasicLayout from '@/Layouts/Basic';
import { TitleInput, TextInput } from '@/Components/TextInput';
import TaskStatus from '@/Components/TaskStatus';
import { TrashIcon } from '@heroicons/react/24/outline';

export default function Show({task}){
    if (task.description === null)
        task.description = "";
    
    const { data, setData, put, errors, reset } = useForm({
        title: task.title,
        status: task.status,
        description: task.description
    });

    const updateTask = () => {
        console.log('first', data.status);
        put(
            route('tasks.update', task), {
                preserveScroll: true,
                async: false,
                
                onSuccess: () => {
                    router.reload({ only: ["task"] });
                    console.log('second', data.status);
                },
            }   
        );
    };

    useEffect(() => { 
        router.patch(route('tasks.update', task), {
            status: data.status,
        });
    }, [data.status]);

    return <>
        <Head title={task.title}/>

        <BasicLayout>
            <div className="bg-white overflow-hidden shadow sm:rounded-lg max-w-6xl h-3/4 w-full mx-auto sm:p-16 sm:px-32 fixed inset-0 mt-8">
                <TitleInput 
                    data={data} 
                    item={'title'} 
                    setData={setData} 
                    submit={updateTask}
                    placeholder="Введите название задачи"
                    className={"px-0"}
                />
                { errors.title && <div className="text-red-500">{ errors.title }</div> }

                <div className="flex flex-row">
                    <TaskStatus data={data} setData={setData} submit={updateTask} className="my-2"/>
                    <button 
                        onClick={() => {
                            router.delete(route('tasks.destroy', task));
                        }}
                        className="text-white bg-red-300 px-3 py-2 my-2 ml-4 rounded"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>

                <TextInput
                    data={data}
                    item={'description'}
                    setData={setData}
                    submit={updateTask}
                    placeholder="Нажмите, чтобы ввести описание задачи"
                    isDirty={data.description?.trim() !== task.description?.trim()}
                    reset={reset}
                />
                { errors.description && <div className="text-red-500">{ errors.description }</div> }
            </div>
        </BasicLayout>
    </>;
}