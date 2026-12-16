import React, { createContext, useContext, useState } from 'react';

interface CursorContextValue {
  label: string | null;
  setLabel: (label: string | null) => void;
}

const CursorContext = createContext<CursorContextValue>({
  label: null,
  setLabel: () => {},
});

export const CursorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [label, setLabel] = useState<string | null>(null);
  return (
    <CursorContext.Provider value={{ label, setLabel }}>
      {children}
    </CursorContext.Provider>
  );
};

export function useCursor() {
  return useContext(CursorContext);
}
