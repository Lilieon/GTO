import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { TaskListComponent } from './task-list.component';
import { TasksService } from '../../services/tasks';
import { Task } from '@shared/models';

describe('TaskListComponent', () => {
  let component: TaskListComponent;
  let fixture: ComponentFixture<TaskListComponent>;
  let tasksService: jasmine.SpyObj<TasksService>;

  const mockTasks: Task[] = [
    {
      id: '1',
      title: 'Task 1',
      description: 'Description 1',
      completed: false,
      calendarId: 'cal-1',
      due: new Date('2026-01-04')
    },
    {
      id: '2',
      title: 'Task 2',
      completed: true,
      calendarId: 'cal-1'
    }
  ];

  beforeEach(async () => {
    const tasksServiceSpy = jasmine.createSpyObj('TasksService', [
      'getAllTasks',
      'getTasksByDate',
      'updateTask',
      'deleteTask'
    ]);

    await TestBed.configureTestingModule({
      imports: [
        TaskListComponent,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [
        { provide: TasksService, useValue: tasksServiceSpy }
      ]
    }).compileComponents();

    tasksService = TestBed.inject(TasksService) as jasmine.SpyObj<TasksService>;
    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tasks by date on init', () => {
    tasksService.getTasksByDate.and.returnValue(of(mockTasks));
    
    fixture.detectChanges();

    expect(tasksService.getTasksByDate).toHaveBeenCalled();
    expect(component.tasks).toEqual(mockTasks);
    expect(component.loading).toBe(false);
  });

  it('should load all tasks when date is cleared', () => {
    tasksService.getAllTasks.and.returnValue(of(mockTasks));
    
    component.selectedDate = '';
    component.loadTasks();

    expect(tasksService.getAllTasks).toHaveBeenCalled();
    expect(component.tasks).toEqual(mockTasks);
  });

  it('should handle error when loading tasks', () => {
    tasksService.getTasksByDate.and.returnValue(
      throwError(() => new Error('Failed to load'))
    );

    fixture.detectChanges();

    expect(component.error).toBe('Failed to load tasks');
    expect(component.loading).toBe(false);
  });

  it('should toggle task completion', () => {
    const task = mockTasks[0];
    const updatedTask = { ...task, completed: true };
    tasksService.updateTask.and.returnValue(of(updatedTask));
    component.tasks = [task];

    component.toggleTaskCompletion(task);

    expect(tasksService.updateTask).toHaveBeenCalledWith(task.id, { completed: true });
    expect(component.tasks[0].completed).toBe(true);
  });

  it('should delete task', () => {
    const taskId = '1';
    tasksService.deleteTask.and.returnValue(of({ success: true, message: 'Deleted' }));
    component.tasks = mockTasks;

    spyOn(window, 'confirm').and.returnValue(true);
    component.deleteTask(taskId);

    expect(tasksService.deleteTask).toHaveBeenCalledWith(taskId);
    expect(component.tasks.length).toBe(1);
    expect(component.tasks.find(t => t.id === taskId)).toBeUndefined();
  });

  it('should not delete task if not confirmed', () => {
    const taskId = '1';
    component.tasks = mockTasks;

    spyOn(window, 'confirm').and.returnValue(false);
    component.deleteTask(taskId);

    expect(tasksService.deleteTask).not.toHaveBeenCalled();
    expect(component.tasks.length).toBe(2);
  });
});
