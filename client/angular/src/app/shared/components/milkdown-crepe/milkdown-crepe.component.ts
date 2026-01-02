import { Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, signal } from '@angular/core';
import { Crepe } from '@milkdown/crepe';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-milkdown-crepe',
  standalone: true,
  imports: [CommonModule],
  template: `<div #editorContainer class="milkdown-editor"></div>`,
  styleUrl: './milkdown-crepe.component.scss',
})
export class MilkdownCrepeComponent implements OnChanges, OnDestroy {
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef<HTMLDivElement>;
  
  @Input() content: string = '';
  @Input() readonly: boolean = false;
  @Input() placeholder: string = 'Start writing...';
  
  @Output() contentChange = new EventEmitter<string>();
  
  private editor: Crepe | null = null;
  private isInitialized = false;

  constructor() {}

  ngAfterViewInit(): void {
    this.initializeEditor();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // if (changes['content'] && this.isInitialized && this.editor) {
    //   this.updateEditorContent(changes['content'].currentValue);
    // }
    
    // if (changes['readonly'] && this.isInitialized && this.editor) {
    //   this.editor?.setReadonly(changes['readonly'].currentValue);
    // }
  }

  ngAfterViewChecked(): void {
    // Ensure editor is properly sized after view updates
    if (this.editor && this.editorContainer) {
      // Trigger a resize if needed
      setTimeout(() => {
        this.editorContainer.nativeElement.dispatchEvent(new Event('resize'));
      }, 0);
    }
  }

  ngOnDestroy(): void {
    if (this.editor) {
      this.editor.destroy();
      this.editor = null;
    }
  }

  private async initializeEditor(): Promise<void> {
    if (!this.editorContainer) return;

    try {
      this.editor = new Crepe({
        root: this.editorContainer.nativeElement,
        defaultValue: this.content || '',
        features: {
          // Minimal features for basic markdown editing
          [Crepe.Feature.BlockEdit]: true,
          [Crepe.Feature.Cursor]: true,
          [Crepe.Feature.Placeholder]: true,
        },
        featureConfigs: {
          [Crepe.Feature.Placeholder]: {
            text: this.placeholder,
            mode: 'block',
          },
        },
      });

      // Listen for content changes
      this.editor.on((api) => {
        api.markdownUpdated((markdown) => {
          console.log('Marckdown updated:', markdown);
          // const markdown = this.editor?.getMarkdown() || '';
          // if (markdown !== this.content) {
          //   this.contentChange.emit(markdown);
          // }
        });
      });

      if (this.readonly) {
        this.editor.setReadonly(true);
      }

      this.isInitialized = true;
      
    } catch (error) {
      console.error('Failed to initialize Milkdown Crepe editor:', error);
    }
  }

  // private updateEditorContent(newContent: string): void {
  //   if (this.editor) {
  //     const currentMarkdown = this.editor.getMarkdown() || '';
  //     if (currentMarkdown !== newContent) {
  //       this.editor?.setMarkdown(newContent);
  //     }
  //   }
  // }

  // // Public methods for parent component to interact with editor
  // public getMarkdown(): string {
  //   return this.editor?.getMarkdown() || '';
  // }

  // public setMarkdown(content: string): void {
  //   if (this.editor) {
  //     this.editor.setMarkdown(content);
  //   }
  // }

  public focus(): void {
    // Focus implementation would depend on Milkdown's API
    // This is a placeholder for future implementation
  }
}