import { createContext, useContext } from 'react';

export const SheetContext = createContext<{ open: (id: string) => void; close: () => void }>({ open: () => {}, close: () => {} });
export const useSheet = () => useContext(SheetContext);
