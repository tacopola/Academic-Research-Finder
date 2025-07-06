import { create } from "zustand";
import axios from "axios";

interface Paper {
  title: string;
  authors: string[];
  summary: string;
  link: string;
  published?: string;
  company: string;
}

interface ScrapeStore {
  allPapers: Paper[]; // Store all fetched papers
  filteredPapers: Paper[]; // Papers after applying filters
  papers: Paper[]; // Currently displayed papers (sliced for pagination)
  loading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  itemsPerPage: number;
  currentQuery: string;
  sourceFilter: string;
  yearFilter: string;
  fetchPapers: (query: string) => void;
  setPage: (page: number) => void;
  setSourceFilter: (source: string) => void;
  setYearFilter: (year: string) => void;
  applyFilters: () => void;
  updateDisplayedPapers: () => void;
}

const useScrapeStore = create<ScrapeStore>((set, get) => ({
  allPapers: [],
  filteredPapers: [],
  papers: [],
  loading: false,
  error: null,
  totalCount: 0,
  currentPage: 0,
  itemsPerPage: 5,
  currentQuery: "",
  sourceFilter: "All Sources",
  yearFilter: "All Time",

  fetchPapers: async (query) => {
    set({ loading: true, error: null, currentPage: 0 });
    try {
      const res = await axios.get("http://127.0.0.1:8000/search", {
        params: { query },
      });

      const allPapers = res.data.data;

      set({
        allPapers,
        totalCount: allPapers.length,
        currentQuery: query,
        loading: false,
      });

      get().applyFilters();
    } catch (err: unknown) {
      let errorMessage = "Fetch error";
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      set({ error: errorMessage, loading: false });
    }
  },

  setPage: (page) => {
    set({ currentPage: page });
    get().updateDisplayedPapers();
  },

  setSourceFilter: (source) => {
    set({ sourceFilter: source, currentPage: 0 });
    get().applyFilters();
  },

  setYearFilter: (year) => {
    set({ yearFilter: year, currentPage: 0 });
    get().applyFilters();
  },

  applyFilters: () => {
    const { allPapers, sourceFilter, yearFilter } = get();
    let filtered = [...allPapers];

    if (sourceFilter !== "All Sources") {
      filtered = filtered.filter((paper) => paper.company === sourceFilter);
    }

    if (yearFilter !== "All Time") {
      filtered = filtered.filter((paper) => {
        const currentYear = new Date().getFullYear();
        let paperYear: number | undefined;

        if (paper.published) {
          const publishedYearMatch = paper.published.match(/\d{4}/);
          if (publishedYearMatch) {
            paperYear = parseInt(publishedYearMatch[0]);
          }
        }

        if (
          !paperYear &&
          paper.company === "arXiv" &&
          paper.link.includes("/abs/")
        ) {
          const arxivId = paper.link.split("/abs/")[1];
          if (arxivId) {
            const yearPrefix = arxivId.substring(0, 2);
            const yearNum = parseInt(yearPrefix);
            paperYear = yearNum <= 23 ? 2000 + yearNum : 1900 + yearNum;
            if (paperYear < 1991) paperYear += 100;
          }
        }
        if (!paperYear) {
          const yearMatch = paper.link.match(/20\d{2}/);
          if (yearMatch) {
            paperYear = parseInt(yearMatch[0]);
          }
        }

        // If still no year, skip filtering (include paper)
        if (!paperYear) return true;

        switch (yearFilter) {
           case "2025":
            return paperYear === 2025;
          case "2024":
            return paperYear === 2024;
          case "2023":
            return paperYear === 2023;
          case "2022":
            return paperYear === 2022;
          case "Last 5 Years":
            return paperYear >= currentYear - 5;
          default:
            return true;
        }
      });
    }

    set({
      filteredPapers: filtered,
      totalCount: filtered.length,
      currentPage: 0, // Reset to first page when applying filters
    });

    get().updateDisplayedPapers();
  },

  updateDisplayedPapers: () => {
    const { filteredPapers, currentPage, itemsPerPage } = get();
    const startIndex = currentPage * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const displayedPapers = filteredPapers.slice(startIndex, endIndex);

    set({ papers: displayedPapers });
  },
}));

export default useScrapeStore;
