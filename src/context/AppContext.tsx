import React, { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react';
import { Lead, NotificationData, UserLocation } from '../types';
import { mockLeads } from '../data/mockData';

export const notificationContextRef: {
  setCurrentNotification: ((notification: NotificationData | null) => void) | null;
  setShowNotification: ((show: boolean) => void) | null;
} = {
  setCurrentNotification: null,
  setShowNotification: null,
};

interface AppContextType {
  // Leads
  leads: Lead[];
  setLeads: (leads: Lead[]) => void;
  declinedLeads: Lead[];
  addDeclinedLead: (lead: Lead) => void;
  acceptLead: (leadId: string) => void;

  // Notification
  currentNotification: NotificationData | null;
  setCurrentNotification: (notification: NotificationData | null) => void;
  showNotification: boolean;
  setShowNotification: (show: boolean) => void;

  // Location
  userLocation: UserLocation | null;
  setUserLocation: (location: UserLocation | null) => void;

  // Selected lead for details
  selectedLead: Lead | null;
  setSelectedLead: (lead: Lead | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>(mockLeads);
  const [declinedLeads, setDeclinedLeads] = useState<Lead[]>([]);
  const [currentNotification, setCurrentNotification] = useState<NotificationData | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  useEffect(() => {
    notificationContextRef.setCurrentNotification = setCurrentNotification;
    notificationContextRef.setShowNotification = setShowNotification;
    return () => {
      notificationContextRef.setCurrentNotification = null;
      notificationContextRef.setShowNotification = null;
    };
  }, []);

  const addDeclinedLead = (lead: Lead) => {
    setDeclinedLeads((prev) => [...prev, { ...lead, status: 'declined' }]);
    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, status: 'declined' } : l))
    );
  };

  const acceptLead = (leadId: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: 'accepted' } : l))
    );
  };

  return (
    <AppContext.Provider
      value={{
        leads,
        setLeads,
        declinedLeads,
        addDeclinedLead,
        acceptLead,
        currentNotification,
        setCurrentNotification,
        showNotification,
        setShowNotification,
        userLocation,
        setUserLocation,
        selectedLead,
        setSelectedLead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
