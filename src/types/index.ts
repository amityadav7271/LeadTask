export interface Lead {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  matchScore: number;
  distance?: number;
  phone?: string;
  email?: string;
  status?: 'pending' | 'accepted' | 'declined';
  createdAt?: string;
}

export interface OCRData {
  name: string;
  idNumber: string;
  dateOfBirth: string;
  confidence: {
    name: number;
    idNumber: number;
    dateOfBirth: number;
  };
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'bot' | 'leads';
  content?: string;
  leads?: Lead[];
  timestamp: Date;
}

export interface NotificationData {
  id: string;
  leadName: string;
  location: string;
  lead: Lead;
  timestamp: Date;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export type SortOption = 'distance' | 'score';

export interface FilterOptions {
  minMatchScore: number;
  showHighScoreOnly: boolean;
}
