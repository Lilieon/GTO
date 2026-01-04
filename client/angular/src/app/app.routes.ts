import { Routes } from '@angular/router';
import { NoteEditorComponent } from './features/notes/components/note-editor/note-editor.component';
import { TaskListComponent } from './features/tasks/components/task-list/task-list.component';
import { TaskFormComponent } from './features/tasks/components/task-form/task-form.component';

export const routes: Routes = [
  { path: 'notes', component: NoteEditorComponent },
  { path: 'tasks', component: TaskListComponent },
  { path: 'tasks/new', component: TaskFormComponent },
  { path: 'tasks/edit/:id', component: TaskFormComponent },
  { path: '', redirectTo: '/tasks', pathMatch: 'full' }
];