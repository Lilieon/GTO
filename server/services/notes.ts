import { Note } from "@shared/models.ts";

export class NotesService {
  private kv: Deno.Kv;

  constructor(kv: Deno.Kv) {
    this.kv = kv;
  }

  /**
   * Create or update a daily note
   * If content is empty, the note will be deleted
   * @param date Date in YYYY-MM-DD format
   * @param content Markdown content for the note
   * @returns The created or updated note
   */
  async createOrUpdateDailyNote(date: string, content: string): Promise<Note> {
    // Validate date format
    if (!this.isValidDate(date)) {
      throw new Error("Invalid date format. Expected YYYY-MM-DD");
    }

    const noteKey = ["notes", date];
    const now = new Date();

    // Check if note already exists
    const existingNote = await this.getDailyNote(date);
    
    const note: Note = {
      date: date,
      content: content.trim(),
      created: existingNote?.created || now,
      modified: now,
      synced: true
    };

    if (!content.trim()) {
      await this.deleteDailyNote(date);
    } else {
      await this.kv.set(noteKey, note);
    }

    return note;
  }

  /**
   * Get a daily note by date
   * @param date Date in YYYY-MM-DD format
   * @returns The note or null if not found
   */
  async getDailyNote(date: string): Promise<Note | null> {
    if (!this.isValidDate(date)) {
      throw new Error("Invalid date format. Expected YYYY-MM-DD");
    }

    const noteKey = ["notes", date];
    const result = await this.kv.get<Note>(noteKey);
    return result.value;
  }

  /**
   * Delete a daily note
   * @param date Date in YYYY-MM-DD format
   * @returns True if note was deleted, false if it didn't exist
   */
  async deleteDailyNote(date: string): Promise<boolean> {
    if (!this.isValidDate(date)) {
      throw new Error("Invalid date format. Expected YYYY-MM-DD");
    }

    const noteKey = ["notes", date];
    
    // First check if the note exists
    const existingNote = await this.kv.get<Note>(noteKey);
    if (!existingNote.value) {
      return false; // Note doesn't exist
    }
    
    // Delete the note
    await this.kv.delete(noteKey);
    return true; // Note was deleted
  }

  /**
   * Validate date format (YYYY-MM-DD)
   * @param date Date string to validate
   * @returns True if valid
   */
  private isValidDate(date: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(date)) return false;
    
    const parsed = new Date(date);
    return !isNaN(parsed.getTime()) && date === parsed.toISOString().split('T')[0];
  }
}