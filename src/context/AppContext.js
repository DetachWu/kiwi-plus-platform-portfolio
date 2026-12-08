import React, { createContext, useState } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [selectedCode, setSelectedCode] = useState(null);

  return (
    <AppContext.Provider value={{ selectedCode, setSelectedCode }}>
      {children}
    </AppContext.Provider>
  );
};
