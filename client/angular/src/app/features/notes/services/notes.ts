import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Note } from '@shared/models';

@Injectable({
  providedIn: 'root'
})
export class NotesService {
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  getNote(date: string): Observable<Note> {
    return this.http.get<Note>(`${this.apiUrl}/notes/${date}`);
  }

  createOrUpdateNote(date: string, note: Partial<Note>): Observable<Note> {
    return this.http.post<Note>(`${this.apiUrl}/notes/${date}`, note);
  }
}