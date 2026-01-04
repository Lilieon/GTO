import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { TasksService } from '../../services/tasks';
import { Task } from '@shared/models';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit {
  taskId: string | null = null;
  isEditMode = false;
  loading = false;
  error: string | null = null;

  task = {
    title: '',
    description: '',
    due: '',
    completed: false,
    calendarId: 'default',
    caldavUid: ''
  };

  constructor(
    private tasksService: TasksService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id');
    
    if (this.taskId) {
      this.isEditMode = true;
      this.loadTask(this.taskId);
    } else {
      const today = new Date().toISOString().split('T')[0];
      this.task.due = today;
    }
  }

  loadTask(id: string): void {
    this.loading = true;
    this.tasksService.getTask(id).subscribe({
      next: (task) => {
        this.task = {
          title: task.title,
          description: task.description || '',
          due: task.due ? new Date(task.due).toISOString().split('T')[0] : '',
          completed: task.completed,
          calendarId: task.calendarId,
          caldavUid: task.caldavUid || ''
        };
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load task';
        this.loading = false;
        console.error('Error loading task:', err);
      }
    });
  }

  onSubmit(): void {
    if (!this.task.title.trim()) {
      this.error = 'Title is required';
      return;
    }

    this.loading = true;
    this.error = null;

    const taskData: any = {
      title: this.task.title.trim(),
      description: this.task.description.trim() || undefined,
      due: this.task.due ? new Date(this.task.due) : undefined,
      completed: this.task.completed,
      calendarId: this.task.calendarId,
      caldavUid: this.task.caldavUid || undefined
    };

    if (this.isEditMode && this.taskId) {
      this.tasksService.updateTask(this.taskId, taskData).subscribe({
        next: () => {
          this.router.navigate(['/tasks']);
        },
        error: (err) => {
          this.error = 'Failed to update task';
          this.loading = false;
          console.error('Error updating task:', err);
        }
      });
    } else {
      this.tasksService.createTask(taskData).subscribe({
        next: () => {
          this.router.navigate(['/tasks']);
        },
        error: (err) => {
          this.error = 'Failed to create task';
          this.loading = false;
          console.error('Error creating task:', err);
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/tasks']);
  }
}
