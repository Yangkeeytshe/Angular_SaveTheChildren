export interface Event {
  id: number;
  name: string;
  location: string;
  date: string;
  time: string;
  description: string;
  image: string;
  status: 'upcoming' | 'active' | 'completed';
  category?: string;
  ticket_price?: number;
  goal_amount?: number;
  progress_amount?: number;
  progress_percentage?: number;
}