import React from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import ForecastGrid from './components/ForecastGrid';
import { useForecast } from './hooks/useForecast';

function App() {
  const [cityInput, setCityInput] = React.useState('');
  const { data, loading, error, fetchForecast } = useForecast();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cityInput.trim();
    if (trimmed) {
      fetchForecast(trimmed);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50">
      {/* Header */}
      <header className="border-b border-neutral-800/60 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                Activity Ranker
              </span>
            </h1>
            <p className="text-neutral-500 text-sm hidden sm:block">
              7-day activity desirability forecast for any city.
            </p>
          </div>

          {/* Search form stays in header after first search */}
          <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto sm:max-w-sm">
            <Input
              id="city-search"
              type="text"
              placeholder="City or town..."
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              aria-label="City name"
              className="bg-neutral-900 border-neutral-800 text-white placeholder:text-neutral-500 focus-visible:ring-blue-500"
            />
            <Button
              type="submit"
              disabled={loading}
              aria-label="Search"
              className="bg-blue-600 hover:bg-blue-700 text-white w-10 shrink-0"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </form>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Hero — only shown before any search */}
        {!data && !loading && !error && (
          <section className="text-center space-y-6 py-16">
            <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight text-white">
              Where are you going?
            </h2>
            <p className="text-neutral-400 text-lg max-w-lg mx-auto">
              Enter any city to see a 7-day ranking of how suitable each day is for{' '}
              <span className="text-blue-400">skiing</span>,{' '}
              <span className="text-cyan-400">surfing</span>,{' '}
              <span className="text-emerald-400">outdoor sightseeing</span>, and{' '}
              <span className="text-purple-400">indoor sightseeing</span>.
            </p>
            <form onSubmit={handleSearch} className="flex gap-2 max-w-sm mx-auto">
              <Input
                type="text"
                placeholder="Try &quot;London&quot; or &quot;Innsbruck&quot;..."
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className="bg-neutral-900 border-neutral-800 text-white placeholder:text-neutral-500"
              />
              <Button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Search className="w-4 h-4" />
              </Button>
            </form>
          </section>
        )}

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="text-center text-red-400 bg-red-950/30 p-4 rounded-lg border border-red-900/50"
          >
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-lg bg-neutral-900 border border-neutral-800 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && data && (
          <section className="space-y-6">
            <div className="pb-4 border-b border-neutral-800">
              <h2 className="text-2xl font-semibold">
                Forecast for{' '}
                <span className="text-white font-bold">{data.name}</span>
                {data.country && (
                  <span className="text-neutral-400">, {data.country}</span>
                )}
              </h2>
              <p className="text-neutral-500 text-sm mt-1">
                Activity desirability scores over the next 7 days · Powered by{' '}
                <a
                  href="https://open-meteo.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-neutral-300 transition-colors"
                >
                  Open-Meteo
                </a>
              </p>
            </div>
            <ForecastGrid forecast={data.forecast} />
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
