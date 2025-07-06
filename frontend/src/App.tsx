import { useState } from "react";
import { Search, Filter, Calendar, ExternalLink } from "lucide-react";
import ReactPaginate from "react-paginate";
import useScrapeStore from "../src/stores/scrapeStore";
import "./App.css";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const {
    papers,
    loading,
    error,
    fetchPapers,
    totalCount,
    currentPage,
    itemsPerPage,
    sourceFilter,
    yearFilter,
    setPage,

    setSourceFilter,
    setYearFilter,
  } = useScrapeStore();

  const handleSearch = () => {
    if (searchQuery.trim() !== "") {
      fetchPapers(searchQuery);
    }
  };

  const handlePageClick = (event: { selected: number }) => {
    setPage(event.selected);
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <div className="min-h-screen text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Branding */}
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Research<span className="text-indigo-600">Findrr</span>
              </h1>
            </div>

            {/* Future Actions or User Menu */}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="bg-white border border-gray-200 p-6 mb-8">
          <div className="space-y-4">
            <div className="flex space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search academic papers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 focus:border-gray-500 focus:outline-none"
                  />
                </div>
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-2 bg-indigo-800 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Searching..." : "Search"}
              </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="border border-gray-300 px-3 py-1 text-sm focus:border-gray-500 focus:outline-none"
                >
                  <option>All Sources</option>
                  <option>arXiv</option>
                  <option>PubMed</option>
                  <option>Semantic Scholar</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="border border-gray-300 px-3 py-1 text-sm focus:border-gray-500 focus:outline-none"
                >
                  <option>All Time</option>
                  <option>2025</option>
                  <option>2024</option>
                  <option>2023</option>
                  <option>2022</option>
                  <option>Last 5 Years</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          {/* Results Header */}
          {totalCount > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-2 sm:space-y-0">
              <h2 className="text-lg font-semibold text-gray-900">
                Search Results ({totalCount} total)
              </h2>
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-2 sm:space-y-0">
                <div className="text-sm text-gray-500">
                  Showing {currentPage * itemsPerPage + 1}-
                  {Math.min((currentPage + 1) * itemsPerPage, totalCount)} of{" "}
                  {totalCount}
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="bg-white border border-gray-200 p-8 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-gray-300 border-t-gray-900 mx-auto mb-4"></div>
              <p className="text-gray-600">
                Fetching relevant papers from all sources...
              </p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-4 text-red-700">
              Error: {error}
            </div>
          )}

          {/* Results */}
          {!loading && !error && papers.length > 0 && (
            <div className="space-y-4">
              {papers.map((paper, i) => (
                <div
                  key={`${paper.link}-${currentPage}-${i}`}
                  className="bg-white border border-gray-200 hover:border-gray-300 p-6 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium">
                          {paper.company}
                        </span>
                        <h3 className="text-lg font-medium text-gray-900 leading-tight">
                          {paper.title}
                        </h3>
                      </div>

                      {paper.authors && paper.authors.length > 0 && (
                        <div className="text-sm text-gray-600 mb-2">
                          {paper.authors.join(", ")}
                        </div>
                      )}

                      {paper.summary && (
                        <p className="text-sm text-gray-700 mb-4 line-clamp-3">
                          {paper.summary}
                        </p>
                      )}

                      <div className="flex items-center space-x-4">
                        <a
                          href={paper.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>View Source</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        
          {!loading && !error && papers.length === 0 && (
            <div className="bg-white border border-gray-200 p-8 text-center">
              <p className="text-gray-600">
                Please search for academic papers using the search bar above.
              </p>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <ReactPaginate
                previousLabel={"← Previous"}
                nextLabel={"Next →"}
                breakLabel={"..."}
                pageCount={totalPages}
                marginPagesDisplayed={2}
                pageRangeDisplayed={3}
                onPageChange={handlePageClick}
                forcePage={currentPage}
                containerClassName={"flex items-center space-x-2"}
                pageClassName={""}
                pageLinkClassName={
                  "px-3 py-2 border border-gray-300 hover:bg-gray-50 transition-colors"
                }
                activeClassName={""}
                activeLinkClassName={
                  "px-3 py-2 bg-gray-900 text-white border border-gray-900"
                }
                previousClassName={""}
                previousLinkClassName={
                  "px-3 py-2 border border-gray-300 hover:bg-gray-50 transition-colors"
                }
                nextClassName={""}
                nextLinkClassName={
                  "px-3 py-2 border border-gray-300 hover:bg-gray-50 transition-colors"
                }
                breakClassName={""}
                breakLinkClassName={"px-3 py-2 text-gray-500"}
                disabledClassName={"opacity-50 cursor-not-allowed"}
              />
            </div>
          )}
        </div>
      </div>
      {/* <footer className="bg-white  border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500 font-bold">
            © {new Date().getFullYear()} Developed by taco<span className="text-indigo-600">pola</span> 
          </p>
        </div>
      </footer> */}
    </div>
  );
}
