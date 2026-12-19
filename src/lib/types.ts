export type Role = 'parent' | 'teacher';
export type LetterForm = 'isolated' | 'initial' | 'medial' | 'final';
export type ContentKind = 'sound' | 'picture' | 'letter' | 'number' | 'word' | 'sum' | 'haraka';
export type ProgressStatus = 'started' | 'done';

export interface Parent {
  id: string;
  email: string;
  display_name: string;
  role: Role;
  created_at: string;
}

export interface Child {
  id: string;
  parent_id: string;
  name: string;
  birth_year: number;
  avatar: string | null;
  current_stage: number;
  child_mode: boolean;
  created_at: string;
}

export interface Content {
  id: string;
  stage: number;
  kind: ContentKind;
  letter: string | null;
  letter_form: LetterForm | null;
  title: string;
  audio_url: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Progress {
  id: string;
  child_id: string;
  content_id: string;
  status: ProgressStatus;
  stars: number;
  attempts: number;
  correct: number;
  wrong: number;
  /** Seconds spent on this item, recorded from the update that added the
   * column onward. Null or absent on older rows. */
  seconds?: number | null;
  last_seen_at: string;
}

export interface ClassRow {
  id: string;
  teacher_id: string;
  name: string;
  join_code: string;
  created_at: string;
}

export interface ClassMember {
  class_id: string;
  child_id: string;
  joined_at: string;
}
