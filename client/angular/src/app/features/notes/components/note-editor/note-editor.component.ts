import { Component, signal, computed, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { NotesService } from '../../services/notes';
import { Note } from '@shared/models';
import { MilkdownCrepeComponent } from '../../../../shared/components/milkdown-crepe/milkdown-crepe.component';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-note-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MilkdownCrepeComponent,
    DatePipe
  ],
  templateUrl: './note-editor.component.html',
  styleUrl: './note-editor.component.scss',
})
export class NoteEditorComponent implements OnInit, OnDestroy {
  // Reactive state management with Angular Signals
  currentDate = signal<Date>(new Date());
  noteContent = signal<string>('');
  isSaving = signal<boolean>(false);
  saveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  isLoading = signal<boolean>(false);

  private saveNote$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  // Get reference to the Milkdown editor
  @ViewChild(MilkdownCrepeComponent) milkdownEditor!: MilkdownCrepeComponent;

  constructor(private notesService: NotesService) {}

  ngOnInit(): void {
    this.loadNote();
    this.setupAutoSave();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Format date for API calls (YYYY-MM-DD)
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Load note for current date
  private loadNote(): void {
    this.isLoading.set(true);
    const dateStr = this.formatDate(this.currentDate());
    
    this.notesService.getNote(dateStr).subscribe({
      next: (note: Note) => {
        this.noteContent.set(note.content || '');
        this.isLoading.set(false);
      },
      error: () => {
        this.noteContent.set('');
        this.isLoading.set(false);
        this.saveStatus.set('error');
      }
    });
  }

  // Setup auto-save with debouncing
  private setupAutoSave(): void {
    this.saveNote$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe((content :string) => {
      this.saveNote(content);
    });
  }

  // Save note to backend
  private saveNote(content: string): void {
    this.saveStatus.set('saving');
    this.isSaving.set(true);
    
    const dateStr = this.formatDate(this.currentDate());
    this.notesService.createOrUpdateNote(dateStr, { content }).subscribe({
      next: () => {
        this.saveStatus.set('saved');
        this.isSaving.set(false);
      },
      error: () => {
        this.saveStatus.set('error');
        this.isSaving.set(false);
      }
    });
  }

  // Navigate to previous day
  goToPreviousDay(): void {
    const prevDate = new Date(this.currentDate());
    prevDate.setDate(prevDate.getDate() - 1);
    this.currentDate.set(prevDate);
    this.loadNote();
  }

  // Navigate to next day
  goToNextDay(): void {
    const nextDate = new Date(this.currentDate());
    nextDate.setDate(nextDate.getDate() + 1);
    this.currentDate.set(nextDate);
    this.loadNote();
  }

  // Navigate to today
  goToToday(): void {
    this.currentDate.set(new Date());
    this.loadNote();
  }

  // Handle content changes from markdown editor
  onContentChange(content: string): void {
    this.noteContent.set(content);
    this.saveNote$.next(content);
  }

  // Computed property for formatted date display
  formattedDate = computed(() => {
    const date = this.currentDate();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  });

  // Computed property to check if current date is today
  isToday = computed(() => {
    const today = new Date();
    const current = this.currentDate();
    return today.toDateString() === current.toDateString();
  });
}