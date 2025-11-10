export interface Note {
  date: string;
  content: string;
  created: Date;
  modified: Date;
  synced: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  due?: Date;
  completed: boolean;
  calendarId: string;
  caldavUid?: string;
}

export interface Calendar {
  id: string;
  name: string;
  caldavUrl?: string;
  color: string;
}

export interface SyncConfig {
  provider: 'nextcloud' | 'google' | 'local';
  caldavUrl?: string;
  username?: string;
  password?: string;
}
