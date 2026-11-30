import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SubscriptionContextType {
  isPremium: boolean;
  checkSubscription: () => Promise<void>;
  upgradeToPremium: () => void;
  setPlan: (plan: string) => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [isPremium, setIsPremium] = useState<boolean>(() => {
    const plan = (localStorage.getItem('subscription_plan') || '').trim().toLowerCase();
    return plan === 'premium';
  });

  const checkSubscription = async () => {
    const plan = (localStorage.getItem('subscription_plan') || '').trim().toLowerCase();
    setIsPremium(plan === 'premium');
  };

  const upgradeToPremium = () => {
    localStorage.setItem('subscription_plan', 'premium');
    setIsPremium(true);
  };

  const setPlan = (plan: string) => {
    const normalized = plan.trim().toLowerCase();
    localStorage.setItem('subscription_plan', normalized);
    setIsPremium(normalized === 'premium');
  };

  useEffect(() => {
    checkSubscription();
  }, []);

  return (
    <SubscriptionContext.Provider value={{ isPremium, checkSubscription, upgradeToPremium, setPlan }}>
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
