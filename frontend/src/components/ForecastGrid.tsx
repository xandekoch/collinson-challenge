import type { DailyForecast } from '../types/forecast';
import DayCard from './DayCard';

interface ForecastGridProps {
  forecast: DailyForecast[];
}

export default function ForecastGrid({ forecast }: ForecastGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {forecast.map((day) => (
        <DayCard key={day.date} day={day} />
      ))}
    </div>
  );
}
