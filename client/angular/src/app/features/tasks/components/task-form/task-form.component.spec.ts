import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TaskFormComponent } from './task-form.component';
import { TasksService } from '../../services/tasks';
import { Task } from '@shared/models';

describe('TaskFormComponent', () => {
  let component: TaskFormComponent;
  let fixture: ComponentFixture<TaskFormComponent>;
  let tasksService: jasmine.SpyObj<TasksService>;
  let router: jasmine.SpyObj<Router>;

  const mockTask: Task = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    completed: false,
    calendarId: 'cal-1',
    due: new Date('2026-01-04')
  };

  beforeEach(async () => {
    const tasksServiceSpy = jasmine.createSpyObj('TasksService', [
      'getTask',
      'createTask',
      'updateTask'
    ]);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        TaskFormComponent,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [
        { provide: TasksService, useValue: tasksServiceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => null
              }
            }
          }
        }
      ]
    }).compileComponents();

    tasksService = TestBed.inject(TasksService) as jasmine.SpyObj<TasksService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize in create mode', () => {
    fixture.detectChanges();
    expect(component.isEditMode).toBe(false);
    expect(component.taskId).toBeNull();
  });

  it('should load task in edit mode', () => {
    const activatedRoute = TestBed.inject(ActivatedRoute);
    spyOn(activatedRoute.snapshot.paramMap, 'get').and.returnValue('1');
    tasksService.getTask.and.returnValue(of(mockTask));

    component.ngOnInit();

    expect(component.isEditMode).toBe(true);
    expect(tasksService.getTask).toHaveBeenCalledWith('1');
    expect(component.task.title).toBe(mockTask.title);
  });

  it('should create a new task', () => {
    tasksService.createTask.and.returnValue(of(mockTask));
    component.task = {
      title: 'New Task',
      description: 'Description',
      due: '2026-01-04',
      completed: false,
      calendarId: 'cal-1',
      caldavUid: ''
    };

    component.onSubmit();

    expect(tasksService.createTask).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('should update an existing task', () => {
    component.isEditMode = true;
    component.taskId = '1';
    tasksService.updateTask.and.returnValue(of(mockTask));
    component.task = {
      title: 'Updated Task',
      description: 'Updated Description',
      due: '2026-01-04',
      completed: true,
      calendarId: 'cal-1',
      caldavUid: ''
    };

    component.onSubmit();

    expect(tasksService.updateTask).toHaveBeenCalledWith('1', jasmine.any(Object));
    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('should show error when title is empty', () => {
    component.task.title = '';
    component.onSubmit();

    expect(component.error).toBe('Title is required');
    expect(tasksService.createTask).not.toHaveBeenCalled();
  });

  it('should handle error when creating task', () => {
    tasksService.createTask.and.returnValue(
      throwError(() => new Error('Failed to create'))
    );
    component.task.title = 'New Task';

    component.onSubmit();

    expect(component.error).toBe('Failed to create task');
    expect(component.loading).toBe(false);
  });

  it('should navigate back on cancel', () => {
    component.onCancel();
    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });
});
