import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TasksService } from '../../services/tasks';
import { Task } from '@shared/models';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = false;
  error: string | null = null;
  selectedDate: string = '';

  constructor(private tasksService: TasksService) {
    this.selectedDate = this.getTodayDate();
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = null;

    if (this.selectedDate) {
      this.tasksService.getTasksByDate(this.selectedDate).subscribe({
        next: (tasks) => {
          this.tasks = tasks;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load tasks';
          this.loading = false;
          console.error('Error loading tasks:', err);
        }
      });
    } else {
      this.tasksService.getAllTasks().subscribe({
        next: (tasks) => {
          this.tasks = tasks;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load tasks';
          this.loading = false;
          console.error('Error loading tasks:', err);
        }
      });
    }
  }

  toggleTaskCompletion(task: Task): void {
    this.tasksService.updateTask(task.id, { completed: !task.completed }).subscribe({
      next: (updatedTask) => {
        const index = this.tasks.findIndex(t => t.id === task.id);
        if (index !== -1) {
          this.tasks[index] = updatedTask;
        }
      },
      error: (err) => {
        this.error = 'Failed to update task';
        console.error('Error updating task:', err);
      }
    });
  }

  deleteTask(taskId: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.tasksService.deleteTask(taskId).subscribe({
        next: () => {
          this.tasks = this.tasks.filter(t => t.id !== taskId);
        },
        error: (err) => {
          this.error = 'Failed to delete task';
          console.error('Error deleting task:', err);
        }
      });
    }
  }

  onDateChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.selectedDate = target.value;
    this.loadTasks();
  }

  clearDateFilter(): void {
    this.selectedDate = '';
    this.loadTasks();
  }

  private getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }
}
