<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Task extends Model
{
    /** @use HasFactory<\Database\Factories\TaskFactory> */
    use HasFactory;

    protected $fillable = ['title', 'status', 'description', 'position'];

    protected static function booted(){

        static::creating(function (Task $task) {
            $status = $task->status;
            if(is_null($task->status))
                $status = 'todo';
            
            $max = Task::where('status', $status)->max('position');
            $task->position = is_null($max) ? 0 : $max + 1;
        });

        static::updating(function (Task $task) {
            if ($task->isDirty('status') && !$task->isDirty('position')) {
                $max = Task::where('status', $task->status)->max('position');
                $task->position = is_null($max) ? 0 : $max + 1;
            }else if($task->isDirty('position') ){
                if(!Task::where('status', $task->status)->where('position', $task->position)->exists())
                    return;

                $previousPosition = $task->getOriginal('position');
                $shiftVector = $task->position - $previousPosition > 0 ? 1 : -1;

                $start = min($previousPosition, $task->position);
                $end = max($previousPosition, $task->position);
                
                Task::where('status', $task->status)
                    ->whereBetween('position', [$start, $end])
                    ->update(
                        ['position' => DB::raw('position - ' . $shiftVector)]
                );
            }
        });
    }


    
}
