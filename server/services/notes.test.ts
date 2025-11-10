import { assertEquals, assertExists, assertFalse } from "@std/assert";
import { NotesService } from "./notes.ts";
import { Note } from "@shared/models.ts";
import { MockDenoKv } from "../test-utils/mock-kv.ts";

// Create a mock KV instance
const mockKv = new MockDenoKv();;

Deno.test("NotesService - createOrUpdateDailyNote creates a new note", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";
  const content = "Test note content";

  // Act
  const result = await notesService.createOrUpdateDailyNote(date, content);

  // Assert
  assertExists(result);
  assertEquals(result.date, date);
  assertEquals(result.content, content);
  assertEquals(result.synced, true);
  assertExists(result.created);
  assertExists(result.modified);
  
  // Verify the note was stored in KV
  assertTrue(mockKv._has(["notes", date]));
});

Deno.test("NotesService - createOrUpdateDailyNote updates an existing note", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";
  const originalContent = "Original content";
  const updatedContent = "Updated content";
  
  // Create initial note
  const originalNote = await notesService.createOrUpdateDailyNote(date, originalContent);
  const originalCreated = originalNote.created;

  // Act - wait a bit to ensure different timestamp
  await new Promise(resolve => setTimeout(resolve, 10));
  const result = await notesService.createOrUpdateDailyNote(date, updatedContent);

  // Assert
  assertExists(result);
  assertEquals(result.date, date);
  assertEquals(result.content, updatedContent);
  assertEquals(result.created, originalCreated); // Should preserve original created date
  assertFalse(result.modified === originalNote.modified); // Should have new modified date
  assertEquals(result.synced, true);
});

Deno.test("NotesService - createOrUpdateDailyNote deletes note when content is empty", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";
  const content = "Test note content";
  
  // Create initial note
  await notesService.createOrUpdateDailyNote(date, content);
  assertTrue(mockKv._has(["notes", date]));

  // Act
  await notesService.createOrUpdateDailyNote(date, "");

  // Assert
  assertFalse(mockKv._has(["notes", date]));
});

Deno.test("NotesService - createOrUpdateDailyNote throws error for invalid date format", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const invalidDate = "2023/11/10";
  const content = "Test note content";

  // Act & Assert
  try {
    await notesService.createOrUpdateDailyNote(invalidDate, content);
    assertFalse(true, "Should have thrown an error");
  } catch (error) {
    assertEquals((error as Error).message, "Invalid date format. Expected YYYY-MM-DD");
  }
});

Deno.test("NotesService - getDailyNote returns existing note", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";
  const content = "Test note content";
  
  // Create a note first
  await notesService.createOrUpdateDailyNote(date, content);

  // Act
  const result = await notesService.getDailyNote(date);

  // Assert
  assertExists(result);
  assertEquals(result.date, date);
  assertEquals(result.content, content);
  assertEquals(result.synced, true);
});

Deno.test("NotesService - getDailyNote returns null for non-existent note", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";

  // Act
  const result = await notesService.getDailyNote(date);

  // Assert
  assertEquals(result, null);
});

Deno.test("NotesService - getDailyNote throws error for invalid date format", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const invalidDate = "2023/11/10";

  // Act & Assert
  try {
    await notesService.getDailyNote(invalidDate);
    assertFalse(true, "Should have thrown an error");
  } catch (error) {
    assertEquals((error as Error).message, "Invalid date format. Expected YYYY-MM-DD");
  }
});

Deno.test("NotesService - deleteDailyNote deletes existing note", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";
  const content = "Test note content";
  
  // Create a note first
  await notesService.createOrUpdateDailyNote(date, content);
  assertTrue(mockKv._has(["notes", date]));

  // Act
  const result = await notesService.deleteDailyNote(date);

  // Assert
  assertEquals(result, true);
  assertFalse(mockKv._has(["notes", date]));
});

Deno.test("NotesService - deleteDailyNote returns false for non-existent note", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const date = "2023-11-10";

  // Act
  const result = await notesService.deleteDailyNote(date);

  // Assert
  assertEquals(result, false);
});

Deno.test("NotesService - deleteDailyNote throws error for invalid date format", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);
  const invalidDate = "2023/11/10";

  // Act & Assert
  try {
    await notesService.deleteDailyNote(invalidDate);
    assertFalse(true, "Should have thrown an error");
  } catch (error) {
    assertEquals((error as Error).message, "Invalid date format. Expected YYYY-MM-DD");
  }
});

Deno.test("NotesService - date validation with various valid formats", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);

  // Act & Assert - These should not throw errors
  const validDates = ["2023-01-01", "2023-12-31", "2024-02-29"]; // Leap year
  
  for (const date of validDates) {
    try {
      await notesService.getDailyNote(date);
    } catch (error) {
      assertFalse(true, `Valid date ${date} should not throw error: ${(error as Error).message}`);
    }
  }
});

Deno.test("NotesService - date validation with various invalid formats", async () => {
  // Arrange
  mockKv._clear();
  const notesService = new NotesService(mockKv);

  // Act & Assert - These should throw errors
  const invalidDates = [
    "2023/11/10",    // Wrong separator
    "2023-13-01",    // Invalid month
    "2023-02-30",    // Invalid day
    "23-11-10",      // Wrong year format
    "2023-1-1",      // Single digit month/day
    "2023-11",        // Missing day
    "invalid-date",     // Completely invalid
    ""                 // Empty string
  ];
  
  for (const date of invalidDates) {
    try {
      await notesService.getDailyNote(date);
      assertFalse(true, `Invalid date ${date} should throw error`);
    } catch (error) {
      assertEquals((error as Error).message, "Invalid date format. Expected YYYY-MM-DD");
    }
  }
});

// Helper function for tests that need assertTrue
function assertTrue(condition: boolean, message?: string): void {
  if (!condition) {
    throw new Error(message || "Expected condition to be true");
  }
}