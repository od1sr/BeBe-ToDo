import {useForm} from '@inertiajs/react';

export default function AddTaskField(){
    const titles = ['Построить дерево', 'Посадить сына', 'Вырастить дом']

    const {data, setData, post, errors, reset} = useForm({
        title:  titles[Math.floor(Math.random() * titles.length)]
    });
    
    const addTask = (e) => {
        e.preventDefault();

        post(route('tasks.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset(); 
                setData('title', '');
            },
        });
    };

    return <div className="mx-4 items-center mt-4">
        <form onSubmit={addTask} className="">
            <input
                type="text"
                value={data.title}
                placeholder="Ну давай"
                onChange={(e) => setData('title', e.target.value)}
                className="w-full text- border-none bg-slate-100 rounded-lg"
            />
            { errors.title && <div className="text-center text-red-500 mt-2">{ errors.title }</div> }
        </form>
    </div>;
}