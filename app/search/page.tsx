"use client";

import { useState } from "react";
import { searchInventory, InventoryItem, getCompatibleGroups } from "@/lib/mockEngine";

export default function SearchPage() {
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [city, setCity] = useState("Pune");
  const [results, setResults] = useState<InventoryItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mockErrorTrigger, setMockErrorTrigger] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    setTimeout(() => {
      if (mockErrorTrigger) {
        setError("Database Connection Error: Service temporarily unavailable.");
        setLoading(false);
        return;
      }
      
      try {
        const matches = searchInventory(bloodGroup, city);
        setResults(matches);
      } catch (err) {
        setError("An unexpected error occurred while searching.");
      } finally {
        setLoading(false);
      }
    }, 450);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Available":
        return "bg-green-500/10 text-green-500 border border-green-500/20";
      case "Quarantined":
        return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/20";
      case "Expired":
        return "bg-red-500/10 text-red-500 border border-red-500/20";
      default:
        return "bg-background text-muted-custom border border-border-custom";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow text-foreground">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold leading-7 sm:text-4xl tracking-tight">
            Search Blood Availability
          </h1>
          <p className="mt-2 text-sm text-muted-custom">
            Check real-time stock levels of compatible blood groups in your region.
          </p>
        </div>
        {/* Mock Controls */}
        <div className="mt-4 md:mt-0 flex items-center">
          <label className="inline-flex items-center cursor-pointer text-xs bg-background px-3 py-1.5 rounded-lg border border-border-custom">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={mockErrorTrigger}
              onChange={() => setMockErrorTrigger(!mockErrorTrigger)}
            />
            <div className="relative w-7 h-4 bg-border-custom peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-border-custom after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-red-650"></div>
            <span className="ms-2 font-medium text-muted-custom">Simulate Server Error</span>
          </label>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Search Panel */}
        <div className="bg-card p-6 rounded-2xl shadow-sm border border-border-custom h-fit">
          <h2 className="text-lg font-semibold text-foreground mb-4">Filter Options</h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label htmlFor="blood-group" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                Blood Group Needed
              </label>
              <select
                id="blood-group"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-lg border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
              >
                {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map((g) => (
                  <option key={g} value={g} className="bg-card text-foreground">
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="city" className="block text-xs font-semibold text-muted-custom uppercase tracking-wider mb-2">
                Location (City / District)
              </label>
              <input
                type="text"
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Pune, Mumbai"
                required
                className="w-full rounded-lg border border-border-custom bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors shadow-sm cursor-pointer"
            >
              Search Stock
            </button>
          </form>

          {/* Compatibility Hint Card */}
          <div className="mt-6 p-4 bg-background rounded-xl border border-border-custom">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wide">Compatibility Notice</h4>
            <p className="text-xs text-muted-custom mt-1 leading-relaxed">
              Searching for <span className="font-semibold text-red-600">{bloodGroup}</span> will automatically display compatible donor groups:{" "}
              <span className="font-semibold text-foreground">{getCompatibleGroups(bloodGroup).join(", ")}</span>.
            </p>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {loading && (
            <div className="bg-card rounded-2xl border border-border-custom p-6 space-y-4">
              <div className="h-6 w-1/4 bg-border-custom rounded animate-pulse"></div>
              <div className="space-y-3 pt-4">
                {[...Array(3)].map((_, idx) => (
                  <div key={idx} className="h-10 bg-background rounded animate-pulse"></div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-5 rounded-2xl flex items-start gap-3">
              <svg className="w-5 h-5 mt-0.5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h4 className="font-bold text-red-500">Search Failed</h4>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && results === null && (
            <div className="bg-card rounded-2xl border border-border-custom p-12 text-center">
              <svg className="w-12 h-12 text-muted-custom mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground">Ready to Query</h3>
              <p className="text-sm text-muted-custom mt-1 max-w-sm mx-auto">
                Select your required group and location on the filter panel to check live stock logs.
              </p>
            </div>
          )}

          {!loading && !error && results !== null && results.length === 0 && (
            <div className="bg-card rounded-2xl border border-border-custom p-12 text-center">
              <svg className="w-12 h-12 text-red-500/40 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground">No Inventory Available</h3>
              <p className="text-sm text-muted-custom mt-1 max-w-sm mx-auto">
                No compatible stock units for <span className="font-semibold text-foreground">{bloodGroup}</span> found at location "<span className="font-semibold text-foreground">{city}</span>".
              </p>
            </div>
          )}

          {!loading && !error && results !== null && results.length > 0 && (
            <div className="bg-card rounded-2xl border border-border-custom overflow-hidden shadow-sm">
              <div className="p-5 border-b border-border-custom/50 flex justify-between items-center bg-background">
                <h3 className="font-bold text-foreground">Stock Availability Results</h3>
                <span className="text-xs font-semibold text-muted-custom">
                  {results.length} record{results.length > 1 ? "s" : ""} found
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border-custom">
                  <thead className="bg-background">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Group</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Component</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Units Available</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-bold text-muted-custom uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-card divide-y divide-border-custom/50">
                    {results.map((item) => (
                      <tr key={item.id} className="hover:bg-background/80 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-605">{item.bloodGroup}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground/80">{item.component}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-foreground">{item.units}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground/80">{item.location}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
