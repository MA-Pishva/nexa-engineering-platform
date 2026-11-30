export interface CityLite {
  id: number;
  name: string;
}

export interface OfficePhone {
  label: string;
  number: string;
  order: number;
  is_primary: boolean;
}

export interface OfficeEmail {
  label: string;
  email: string;
  order: number;
  is_primary: boolean;
}

export interface BusinessHour {
  day: string;
  is_closed: boolean;
  start_time: string | null;
  end_time: string | null;
  label: string;
}

export interface GroupedHours {
  days: string;
  hours: string;
}

export default interface Office {
  id: number;
  name: string;
  address: string;
  city: CityLite;
  projects_completed: number;
  client_satisfaction: number; 
  total_investment: string;    
  countries: number;
  team_members: number;
  years_experience: number;
  phones: OfficePhone[];
  emails: OfficeEmail[];
  business_hours: BusinessHour[];
  grouped_hours: GroupedHours[];
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
