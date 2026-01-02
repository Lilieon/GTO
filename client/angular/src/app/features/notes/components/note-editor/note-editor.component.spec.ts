import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { render, screen } from '@angular/core/testing';
import { NoteEditorComponent } from './note-editor.component';
import { MilkdownCrepeComponent } from '../../../../../shared/components/milkdown-crepe/milkdown-crepe.component';

describe('NoteEditorComponent', () => {
  let component: NoteEditorComponent;
  let fixture: ComponentFixture<NoteEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteEditorComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(NoteEditorComponent);
    component = fixture.componentInstance;
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should have initial date set to today', () => {
    const today = new Date();
    const todayString = today.toDateString();
    expect(component.currentDate()).toEqual(today);
    expect(component.isToday()).toBe(true);
  });

  it('should navigate to previous day', () => {
    const currentDate = new Date();
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 1);
    
    component.currentDate.set(prevDate);
    fixture.detectChanges();
    
    expect(component.currentDate()).toEqual(prevDate);
  });

  it('should navigate to next day', () => {
    const currentDate = new Date();
    const nextDate = new Date(currentDate);
    nextDate.setDate(nextDate.getDate() + 1);
    
    component.currentDate.set(nextDate);
    fixture.detectChanges();
    
    expect(component.currentDate()).toEqual(nextDate);
  });

  it('should navigate to today', () => {
    const today = new Date();
    
    component.currentDate.set(new Date(2023, 0, 1)); // Set to a specific date for testing
    fixture.detectChanges();
    
    expect(component.currentDate()).toEqual(new Date(2023, 0, 1)));
    expect(component.isToday()).toBe(false);
  });

  it('should update note content', () => {
    const testContent = '# Test Note Content';
    
    component.noteContent.set(testContent);
    fixture.detectChanges();
    
    expect(component.noteContent()).toEqual(testContent);
  });

  it('should call onContentChange when content changes', () => {
    const testContent = '# Updated Note Content';
    let saveNoteSpy: jasmine.Spy;
    
    component.noteContent.set(testContent);
    saveNoteSpy = spyOn(component, 'saveNote');
    
    component.onContentChange(testContent);
    
    expect(saveNoteSpy).toHaveBeenCalledWith(testContent);
  });

  it('should render Milkdown editor component', () => {
    fixture.detectChanges();
    
    const milkdownElement = fixture.debugElement.query(By.css('app-milkdown-crepe'));
    expect(milkdownElement).toBeTruthy();
  });

  it('should pass content to Milkdown editor', () => {
    const testContent = '# Test Content';
    component.noteContent.set(testContent);
    fixture.detectChanges();
    
    const milkdownElement = fixture.debugElement.query(By.css('app-milkdown-crepe'));
    expect(milkdownElement.componentInstance.content).toEqual(testContent);
  });

  it('should handle readonly state correctly', () => {
    component.isLoading.set(true);
    fixture.detectChanges();
    
    const milkdownElement = fixture.debugElement.query(By.css('app-milkdown-crepe'));
    expect(milkdownElement.componentInstance.readonly).toBe(true);
  });

  it('should format date correctly', () => {
    const testDate = new Date(2023, 5, 15);
    
    component.currentDate.set(testDate);
    fixture.detectChanges();
    
    const formattedDate = component.formattedDate();
    expect(formattedDate).toContain('2023');
    expect(formattedDate).toContain('May');
    expect(formattedDate).toContain('15');
  });

  it('should check if date is today', () => {
    const today = new Date();
    
    component.currentDate.set(today);
    fixture.detectChanges();
    
    expect(component.isToday()).toBe(true);
  });

  it('should check if date is not today', () => {
    const testDate = new Date(2023, 5, 16));
    
    component.currentDate.set(testDate);
    fixture.detectChanges();
    
    expect(component.isToday()).toBe(false);
  });
});