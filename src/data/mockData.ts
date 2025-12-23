import { Lead } from '../types';

export const mockLeads: Lead[] = [
  {
    id: '1',
    name: 'John Smith',
    location: 'Downtown Mumbai',
    latitude: 19.0760,
    longitude: 72.8777,
    matchScore: 92,
    phone: '+91 98765 43210',
    email: 'john.smith@email.com',
    status: 'pending',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    location: 'Bandra West',
    latitude: 19.0596,
    longitude: 72.8295,
    matchScore: 85,
    phone: '+91 98765 43211',
    email: 'sarah.j@email.com',
    status: 'pending',
    createdAt: '2024-01-14',
  },
  {
    id: '3',
    name: 'Michael Chen',
    location: 'Andheri East',
    latitude: 19.1136,
    longitude: 72.8697,
    matchScore: 78,
    phone: '+91 98765 43212',
    email: 'michael.c@email.com',
    status: 'pending',
    createdAt: '2024-01-13',
  },
  {
    id: '4',
    name: 'Priya Sharma',
    location: 'Powai',
    latitude: 19.1176,
    longitude: 72.9060,
    matchScore: 95,
    phone: '+91 98765 43213',
    email: 'priya.s@email.com',
    status: 'pending',
    createdAt: '2024-01-12',
  },
  {
    id: '5',
    name: 'David Wilson',
    location: 'Juhu',
    latitude: 19.0883,
    longitude: 72.8261,
    matchScore: 72,
    phone: '+91 98765 43214',
    email: 'david.w@email.com',
    status: 'pending',
    createdAt: '2024-01-11',
  },
  {
    id: '6',
    name: 'Anita Desai',
    location: 'Worli',
    latitude: 19.0178,
    longitude: 72.8178,
    matchScore: 88,
    phone: '+91 98765 43215',
    email: 'anita.d@email.com',
    status: 'pending',
    createdAt: '2024-01-10',
  },
  {
    id: '7',
    name: 'Robert Brown',
    location: 'Malad West',
    latitude: 19.1873,
    longitude: 72.8483,
    matchScore: 65,
    phone: '+91 98765 43216',
    email: 'robert.b@email.com',
    status: 'pending',
    createdAt: '2024-01-09',
  },
  {
    id: '8',
    name: 'Kavita Nair',
    location: 'Thane',
    latitude: 19.2183,
    longitude: 72.9781,
    matchScore: 81,
    phone: '+91 98765 43217',
    email: 'kavita.n@email.com',
    status: 'pending',
    createdAt: '2024-01-08',
  },
  {
    id: '9',
    name: 'James Taylor',
    location: 'Colaba',
    latitude: 18.9067,
    longitude: 72.8147,
    matchScore: 90,
    phone: '+91 98765 43218',
    email: 'james.t@email.com',
    status: 'pending',
    createdAt: '2024-01-07',
  },
  {
    id: '10',
    name: 'Meera Patel',
    location: 'Goregaon',
    latitude: 19.1663,
    longitude: 72.8526,
    matchScore: 76,
    phone: '+91 98765 43219',
    email: 'meera.p@email.com',
    status: 'pending',
    createdAt: '2024-01-06',
  },
];

export const mockChatAPIResponse = (query: string): Promise<Lead[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const queryLower = query.toLowerCase();
      let filteredLeads = [...mockLeads];

      if (queryLower.includes('nearby') || queryLower.includes('close')) {
        filteredLeads = filteredLeads.slice(0, 5);
      } else if (queryLower.includes('best') || queryLower.includes('top')) {
        filteredLeads = filteredLeads
          .sort((a, b) => b.matchScore - a.matchScore)
          .slice(0, 5);
      } else if (queryLower.includes('high score') || queryLower.includes('80')) {
        filteredLeads = filteredLeads.filter(lead => lead.matchScore > 80);
      }

      resolve(filteredLeads);
    }, 1000);
  });
};

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (value: number): number => {
  return (value * Math.PI) / 180;
};

export const getLeadsWithDistance = (
  userLat: number,
  userLon: number
): Lead[] => {
  return mockLeads.map((lead) => ({
    ...lead,
    distance: calculateDistance(userLat, userLon, lead.latitude, lead.longitude),
  }));
};

export const getNearestLead = (userLat: number, userLon: number): Lead => {
  const leadsWithDistance = getLeadsWithDistance(userLat, userLon);
  return leadsWithDistance.reduce((nearest, lead) =>
    (lead.distance ?? Infinity) < (nearest.distance ?? Infinity) ? lead : nearest
  );
};
