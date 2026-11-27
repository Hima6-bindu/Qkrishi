import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SubscriptionContextType {
  isPremium: boolean;
  checkSubscription: () => Promise<void>;
  upgradeToPremium: () => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [isPremium, setIsPremium] = useState(false);

  const checkSubscription = async () => {
    // Check localStorage for demo purposes
    const premium = localStorage.getItem('subscription_plan') === 'premium';
    setIsPremium(premium);
  };

  const upgradeToPremium = () => {
    // For demo, just set localStorage
    localStorage.setItem('subscription_plan', 'premium');
    setIsPremium(true);
  };

  useEffect(() => {
    checkSubscription();
  }, []);

  return (
    <SubscriptionContext.Provider value={{ isPremium, checkSubscription, upgradeToPremium }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
}
