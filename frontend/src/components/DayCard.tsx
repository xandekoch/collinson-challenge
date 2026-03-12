import { Thermometer, CloudRain, Wind, Waves } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import type { DailyForecast } from '../types/forecast';

interface DayCardProps {
  day: DailyForecast;
}

/**
 * Parse ISO date string (YYYY-MM-DD) correctly regardless of the user's
 * local timezone. Without this, `new Date("2024-03-12")` is treated as
 * UTC midnight, which shifts to the previous day in UTC− timezones.
 */
function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const SCORE_STYLES = [
  { min: 80, label: 'Great',    bar: 'bg-emerald-500', badge: 'text-emerald-400' },
  { min: 60, label: 'Good',     bar: 'bg-lime-500',    badge: 'text-lime-400'    },
  { min: 40, label: 'Fair',     bar: 'bg-yellow-500',  badge: 'text-yellow-400'  },
  { min: 20, label: 'Poor',     bar: 'bg-orange-500',  badge: 'text-orange-400'  },
  { min: 0,  label: 'Bad',      bar: 'bg-red-500',     badge: 'text-red-400'     },
] as const;

function getScoreStyle(score: number) {
  return SCORE_STYLES.find((s) => score >= s.min) ?? SCORE_STYLES[SCORE_STYLES.length - 1];
}

const ACTIVITY_ICONS: Record<string, string> = {
  'Skiing':               '⛷️',
  'Surfing':              '🏄',
  'Outdoor Sightseeing':  '🌄',
  'Indoor Sightseeing':   '🏛️',
};

export default function DayCard({ day }: DayCardProps) {
  const date = parseLocalDate(day.date);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Derive the day's "best activity" for a subtle highlight
  const bestActivity = day.activityScores.reduce(
    (best, a) => (a.score > best.score ? a : best),
    day.activityScores[0]
  );

  return (
    <Card className="bg-neutral-900 border-neutral-800 flex flex-col overflow-hidden transition-all duration-200 hover:border-neutral-700 hover:shadow-xl hover:-translate-y-1">
      {/* Day header */}
      <CardHeader className="bg-neutral-950/50 pb-3 border-b border-neutral-800/50">
        <CardTitle className="flex justify-between items-center text-white">
          <span className="font-bold text-lg">{dayName}</span>
          <span className="text-sm text-neutral-400 font-normal">{formattedDate}</span>
        </CardTitle>

        {/* Weather stats row */}
        <div className="flex justify-between mt-2 text-sm text-neutral-300 gap-1">
          <span className="flex items-center gap-1" title="Max / Min temperature (°C)">
            <Thermometer className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            {Math.round(day.temperatureMax)}° / {Math.round(day.temperatureMin)}°
          </span>
          <span className="flex items-center gap-1" title="Precipitation (mm)">
            <CloudRain className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            {day.precipitationSum.toFixed(1)} mm
          </span>
          <span className="flex items-center gap-1" title="Max wind speed (km/h)">
            <Wind className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {Math.round(day.windspeedMax)} km/h
          </span>
          {day.waveHeightMax !== null && (
            <span className="flex items-center gap-1" title="Max wave height (m)">
              <Waves className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              {day.waveHeightMax.toFixed(1)} m
            </span>
          )}
        </div>
      </CardHeader>

      {/* Activity scores */}
      <CardContent className="flex-1 pt-4 space-y-3">
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          Activity Desirability
        </p>

        {day.activityScores.map((a) => {
          const style = getScoreStyle(a.score);
          const isBest = a.activity === bestActivity.activity && bestActivity.score > 0;
          return (
            <div key={a.activity} className="space-y-1">
              <div className="flex justify-between items-center text-sm">
                <span className={`flex items-center gap-1.5 ${isBest ? 'text-white font-medium' : 'text-neutral-300'}`}>
                  <span aria-hidden="true">{ACTIVITY_ICONS[a.activity] ?? '📍'}</span>
                  {a.activity}
                </span>
                <span className={`text-xs font-mono ${style.badge}`}>
                  {a.score}
                  <span className="text-neutral-600">/100</span>
                </span>
              </div>
              <div
                className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden"
                role="progressbar"
                aria-valuenow={a.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${a.activity} score: ${a.score} out of 100`}
              >
                <div
                  className={`h-1.5 rounded-full ${style.bar} transition-all duration-700 ease-out`}
                  style={{ width: `${a.score}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
