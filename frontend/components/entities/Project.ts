export interface Challenge {
  id: number;
  description: string;
}

export interface Solution {
  id: number;
  description: string;
}

export interface Technology {
  id: number;
  name: string;
}

export interface Result {
  id: number;
  description: string;
}

export type ProjectImage =
  | string
  | { id?: number; url?: string; image?: string; src?: string };

export default interface Project {
  id: number;
  title: string;
  category: string;
  client: string;
  project_value: string | null;
  duration: string;
  location: string;
  description: string;
  start_date: string | null;
  completion_date: string | null;
  service?: string;
  images: ProjectImage[];
  challenges: Challenge[];
  solutions: Solution[];
  technologies: Technology[];
  results: Result[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
