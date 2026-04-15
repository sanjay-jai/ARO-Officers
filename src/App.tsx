import { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { Search, Phone, Users, MapPin, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Officer {
  constituency: string;
  nameAndDesignation: string;
  mobile: string;
  name: string;
  designation: string;
}

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1oxJoLU36qZhUsDX6Cp6nDF3gf2FFQHQg/export?format=csv&gid=1494359076';

export default function App() {
  const [data, setData] = useState<Officer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedConstituency, setSelectedConstituency] = useState('All Constituencies');
  const [filteredResults, setFilteredResults] = useState<Officer[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(SHEET_URL);
      const csvText = await response.text();
      
      Papa.parse(csvText, {
        header: false,
        skipEmptyLines: true,
        complete: (results) => {
          const rows = results.data as string[][];
          const officerData: Officer[] = rows.slice(1)
            .filter(row => row.length >= 3 && row[0] && row[1])
            .map((row) => {
              const constituency = row[0] || '';
              const combined = row[1] || '';
              const mobile = row[2] || '';
              
              let name = combined;
              let designation = '';
              
              if (combined.includes('\n')) {
                const parts = combined.split('\n');
                name = parts[0];
                designation = parts.slice(1).join(' ').trim();
              } else if (combined.includes(',')) {
                const parts = combined.split(',');
                name = parts[0].trim();
                designation = parts.slice(1).join(',').trim();
              }

              return {
                constituency: constituency.trim(),
                nameAndDesignation: combined,
                mobile: mobile.trim(),
                name: name.trim(),
                designation: designation.trim() || 'Officer'
              };
            });
          
          setData(officerData);
          setFilteredResults(officerData);
          setLoading(false);
        },
        error: (err: Error) => {
          setError('Failed to parse data: ' + err.message);
          setLoading(false);
        }
      });
    } catch (err) {
      setError('Failed to fetch data. Please check your internet connection.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const constituencies = useMemo(() => {
    const unique = Array.from(new Set(data.map(item => item.constituency))).filter(Boolean);
    return ['All Constituencies', ...unique.sort()];
  }, [data]);

  const handleSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      if (selectedConstituency === 'All Constituencies') {
        setFilteredResults(data);
      } else {
        setFilteredResults(data.filter(item => item.constituency === selectedConstituency));
      }
      setIsSearching(false);
    }, 300);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#F8F9FD]">
      {/* Header */}
      <header className="gradient-header py-4 px-6 text-white shadow-md relative overflow-hidden flex items-center justify-between">
        <div className="flex items-center gap-4 relative z-10">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <div className="text-left">
            <h1 className="text-xl md:text-2xl font-display font-bold tracking-tight leading-tight">
              Assembly Constituency
            </h1>
            <p className="text-[10px] md:text-xs font-bold opacity-80 uppercase tracking-widest">
              ARO Officer
            </p>
          </div>
        </div>
        
        <button 
          onClick={fetchData}
          className="p-2 hover:bg-white/10 rounded-full transition-colors relative z-10"
          title="Refresh Data"
        >
          <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Search Section */}
      <main className="flex-grow container mx-auto px-4 py-12 relative z-20">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto bg-white rounded-[40px] p-10 md:p-16 shadow-[0_20px_50px_rgba(0,0,0,0.05)] mb-16 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-display font-black text-slate-900 mb-4">
            Search Officers
          </h2>
          <p className="text-slate-500 text-lg md:text-xl mb-12 font-medium">
            Select a constituency to view the assigned ARO Officer
          </p>

          <div className="max-w-2xl mx-auto space-y-10">
            <div className="space-y-4 text-left">
              <div className="flex items-center gap-2 text-purple-600 ml-1">
                <MapPin className="w-4 h-4" />
                <label htmlFor="constituency" className="text-xs font-black uppercase tracking-widest">
                  Select Constituency
                </label>
              </div>
              <div className="relative">
                <select
                  id="constituency"
                  value={selectedConstituency}
                  onChange={(e) => setSelectedConstituency(e.target.value)}
                  className="w-full px-8 py-6 bg-[#F8F9FD] border-none rounded-3xl focus:ring-4 focus:ring-purple-500/10 outline-none transition-all appearance-none cursor-pointer text-slate-900 font-bold text-xl shadow-inner"
                >
                  {constituencies.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={loading || isSearching}
              className="w-full gradient-header text-white font-black py-6 rounded-3xl shadow-2xl shadow-purple-200 hover:shadow-purple-300 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-4 disabled:opacity-70 disabled:cursor-not-allowed text-xl uppercase tracking-widest"
            >
              {isSearching ? (
                <Loader2 className="w-7 h-7 animate-spin" />
              ) : (
                <Search className="w-7 h-7" />
              )}
              Search Now
            </button>
          </div>
        </motion.div>

        {/* Results Header */}
        {!loading && !error && (
          <div className="max-w-6xl mx-auto mb-10 flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-10 bg-purple-600 rounded-full"></div>
              <h3 className="text-3xl font-display font-black text-slate-900">
                {selectedConstituency === 'All Constituencies' ? 'All Officers' : selectedConstituency}
              </h3>
            </div>
            <div className="bg-purple-100 px-6 py-3 rounded-2xl border border-purple-200 shadow-sm">
              <span className="text-purple-700 font-black text-sm uppercase tracking-widest">
                {filteredResults.length} Officers
              </span>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="max-w-6xl mx-auto px-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-6">
              <Loader2 className="w-16 h-16 text-purple-600 animate-spin" />
              <p className="text-slate-500 font-bold text-lg">Loading database...</p>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-100 rounded-[40px] p-16 text-center shadow-sm max-w-xl mx-auto">
              <h3 className="text-2xl font-bold text-slate-800 mb-4">Connection Error</h3>
              <p className="text-slate-500 font-medium mb-8 leading-relaxed">{error}</p>
              <button
                onClick={fetchData}
                className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
              >
                Try Again
              </button>
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredResults.map((officer, index) => (
                  <motion.div
                    key={`${officer.name}-${index}`}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group relative overflow-hidden"
                  >
                    <div className="flex flex-col h-full relative z-10">
                      <div className="mb-6">
                        <div className="flex items-center gap-2 mb-4">
                          <span className="px-3 py-1 bg-purple-600 text-white text-[10px] font-black rounded-lg uppercase tracking-widest">
                            {officer.constituency}
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 leading-tight mb-2 group-hover:text-purple-600 transition-colors">
                          {officer.name}
                        </h3>
                        <p className="text-slate-500 font-bold text-sm uppercase tracking-wide">
                          {officer.designation}
                        </p>
                      </div>
                      
                      <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mobile</span>
                          <div className="flex items-center gap-2 text-slate-800">
                            <Phone className="w-4 h-4 text-purple-500" />
                            <span className="font-mono font-bold text-lg tracking-tighter">{officer.mobile}</span>
                          </div>
                        </div>
                        <a
                          href={`tel:${officer.mobile}`}
                          className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-2xl shadow-lg shadow-green-100 hover:shadow-green-200 hover:-translate-y-1 transition-all active:scale-90"
                          title="Call Officer"
                        >
                          <Phone className="w-6 h-6 fill-current" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-slate-200 shadow-sm max-w-3xl mx-auto"
            >
              <h3 className="text-2xl font-bold text-slate-800">No Officers Found</h3>
              <p className="text-slate-500 mt-3 font-medium">Try another constituency.</p>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-12 text-center bg-white border-t border-slate-100">
        <div className="container mx-auto px-4">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">© {new Date().getFullYear()} ARO Search Tool</p>
        </div>
      </footer>
    </div>
  );
}
