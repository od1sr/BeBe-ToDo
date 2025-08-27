<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Tasks/Index', [
            'tasks' => Task::select()->get(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request){
        $request->validate([
            'title' => 'required',
        ]);
        Task::create($request->all());
    }

    /**
     * Display the specified resource.
     */
    public function show(Task $task){
        return Inertia::render('Tasks/Show', [
            'task' => $task,
        ]);
    }
    
    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Task $task)
    {
        //
    }
    
    /**
     * Update the specified resource in storage.
    */
    public function update(Request $request, Task $task)
    {
        //dd($request->all());
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'string|nullable',
            'position' => 'sometimes|integer|nullable',
            'status' => 'sometimes|string'
        ]);
        
        $task->update($validated);        
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task){
        $task->delete();
        return redirect()->route('tasks.index');
    }

    public function putBefore(Task $t1, Task $t2){
        if($t1->status != $t2->status){
            $t1->update(['status'=> $t2->status]);
        }
        
        Task::where('status', $t1->status)->where('position', '>=', $t2->position)->increment('position');
        
        $t1->update(['position' => $t2->position], ['touch' => false]);

    }
}
