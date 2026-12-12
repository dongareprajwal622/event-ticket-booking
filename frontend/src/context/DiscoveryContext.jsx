import { createContext, useCallback, useContext, useMemo, useState } from "react";

const DiscoveryContext = createContext(null);

export function DiscoveryProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showAllGrid, setShowAllGrid] = useState(false);

  const resetDiscovery = useCallback(() => {
    setSearchQuery("");
    setSelectedCategory("");
    setShowAllGrid(false);
  }, []);

  const value = useMemo(
    () => ({
      searchQuery,
      setSearchQuery,
      selectedCategory,
      setSelectedCategory,
      showAllGrid,
      setShowAllGrid,
      resetDiscovery,
    }),
    [searchQuery, selectedCategory, showAllGrid]
  );

  return <DiscoveryContext.Provider value={value}>{children}</DiscoveryContext.Provider>;
}

export function useDiscovery() {
  const ctx = useContext(DiscoveryContext);
  if (!ctx) {
    return {
      searchQuery: "",
      setSearchQuery: () => {},
      selectedCategory: "",
      setSelectedCategory: () => {},
      showAllGrid: false,
      setShowAllGrid: () => {},
      resetDiscovery: () => {},
    };
  }
  return ctx;
}

