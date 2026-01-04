import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TasksService } from './tasks';
import { Task } from '@shared/models';

describe('TasksService', () => {
  let service: TasksService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TasksService]
    });
    service = TestBed.inject(TasksService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all tasks', () => {
    const mockTasks: Task[] = [
      { id: '1', title: 'Task 1', completed: false, calendarId: 'cal-1' },
      { id: '2', title: 'Task 2', completed: true, calendarId: 'cal-1' }
    ];

    service.getAllTasks().subscribe(tasks => {
      expect(tasks.length).toBe(2);
      expect(tasks).toEqual(mockTasks);
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);
  });

  it('should get a task by id', () => {
    const mockTask: Task = { 
      id: '1', 
      title: 'Task 1', 
      completed: false, 
      calendarId: 'cal-1' 
    };

    service.getTask('1').subscribe(task => {
      expect(task).toEqual(mockTask);
    });

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockTask);
  });

  it('should get tasks by date', () => {
    const mockTasks: Task[] = [
      { 
        id: '1', 
        title: 'Task Today', 
        completed: false, 
        calendarId: 'cal-1',
        due: new Date('2026-01-04')
      }
    ];

    service.getTasksByDate('2026-01-04').subscribe(tasks => {
      expect(tasks.length).toBe(1);
      expect(tasks).toEqual(mockTasks);
    });

    const req = httpMock.expectOne('/api/tasks/date/2026-01-04');
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);
  });

  it('should create a task', () => {
    const newTask = {
      title: 'New Task',
      description: 'Task description',
      completed: false,
      calendarId: 'cal-1'
    };

    const mockResponse: Task = {
      id: '123',
      ...newTask
    };

    service.createTask(newTask).subscribe(task => {
      expect(task).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newTask);
    req.flush(mockResponse);
  });

  it('should update a task', () => {
    const updates = {
      title: 'Updated Title',
      completed: true
    };

    const mockResponse: Task = {
      id: '1',
      title: 'Updated Title',
      completed: true,
      calendarId: 'cal-1'
    };

    service.updateTask('1', updates).subscribe(task => {
      expect(task).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updates);
    req.flush(mockResponse);
  });

  it('should delete a task', () => {
    const mockResponse = { success: true, message: 'Task deleted successfully' };

    service.deleteTask('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });
});
