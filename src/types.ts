export interface Task {
  id: string;
  time: string; // HH:mm format
  title: string;
  description: string;
  category: 'productivity' | 'wellness' | 'leisure' | 'essential' | 'learning';
  duration: number; // in minutes
}

export interface UserGoal {
  id: string;
  text: string;
  priority: 'low' | 'medium' | 'high';
}

export interface DayPlan {
  date: string;
  tasks: Task[];
  summary: string;
}
