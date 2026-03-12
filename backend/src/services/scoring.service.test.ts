import { calculateScores } from './scoring.service';
import type { DailyWeather } from '../types';

const base: DailyWeather = {
  date: '2024-01-01',
  temperatureMax: 20,
  temperatureMin: 10,
  precipitationSum: 0,
  snowfallSum: 0,
  windspeedMax: 10,
  waveHeightMax: null,
};

describe('Scoring Service — Skiing', () => {
  it('gives a high score for cold, snowy conditions', () => {
    const scores = calculateScores({
      ...base,
      temperatureMax: -2,
      temperatureMin: -10,
      precipitationSum: 10,
      snowfallSum: 10,
    });
    const skiing = scores.find((s) => s.activity === 'Skiing')!;
    // 50 (base snow) + min(10*2,30)=20 (snow bonus) + 20 (cold bonus) = 90
    expect(skiing.score).toBe(90);
  });

  it('gives zero for no snow and rainy warm day', () => {
    const scores = calculateScores({
      ...base,
      temperatureMax: 8,
      snowfallSum: 0,
      precipitationSum: 10,
    });
    const skiing = scores.find((s) => s.activity === 'Skiing')!;
    // 0 base, 0 cold bonus, -25 rain penalty → clamped 0
    expect(skiing.score).toBe(0);
  });

  it('gives maximum score for extreme snowfall + cold', () => {
    const scores = calculateScores({
      ...base,
      temperatureMax: -5,
      snowfallSum: 50, // bonus capped at 30
      precipitationSum: 50,
    });
    const skiing = scores.find((s) => s.activity === 'Skiing')!;
    // 50 + 30 (capped) + 20 = 100 → then rain penalty if precip > snow and tempMax > 2
    // tempMax=-5 so no rain penalty
    expect(skiing.score).toBe(100);
  });
});

describe('Scoring Service — Surfing', () => {
  it('gives 0 for landlocked city (no wave data)', () => {
    const scores = calculateScores({ ...base, waveHeightMax: null });
    expect(scores.find((s) => s.activity === 'Surfing')!.score).toBe(0);
  });

  it('gives high score for ideal waves', () => {
    const scores = calculateScores({ ...base, waveHeightMax: 1.5 });
    const surfing = scores.find((s) => s.activity === 'Surfing')!;
    // 30 (coastal base) + 50 (ideal) = 80
    expect(surfing.score).toBe(80);
  });

  it('penalises very small waves', () => {
    const scores = calculateScores({ ...base, waveHeightMax: 0.3 });
    const surfing = scores.find((s) => s.activity === 'Surfing')!;
    // 30 - 20 (tiny waves) = 10
    expect(surfing.score).toBe(10);
  });

  it('penalises dangerous waves', () => {
    const scores = calculateScores({ ...base, waveHeightMax: 5.0 });
    const surfing = scores.find((s) => s.activity === 'Surfing')!;
    // 30 - 30 (dangerous) = 0
    expect(surfing.score).toBe(0);
  });
});

describe('Scoring Service — Outdoor Sightseeing', () => {
  it('gives 100 for perfect conditions', () => {
    const scores = calculateScores({ ...base, temperatureMax: 22, precipitationSum: 0, windspeedMax: 10 });
    expect(scores.find((s) => s.activity === 'Outdoor Sightseeing')!.score).toBe(100);
  });

  it('penalises heavy rain', () => {
    const scores = calculateScores({ ...base, precipitationSum: 6, temperatureMax: 22 });
    // 100 - min(6*10, 60) = 100 - 60 = 40
    expect(scores.find((s) => s.activity === 'Outdoor Sightseeing')!.score).toBe(40);
  });

  it('penalises very cold temperatures', () => {
    const scores = calculateScores({ ...base, temperatureMax: 5, precipitationSum: 0 });
    // 100 - (15-5)*3 = 100 - 30 = 70
    expect(scores.find((s) => s.activity === 'Outdoor Sightseeing')!.score).toBe(70);
  });
});

describe('Scoring Service — Indoor Sightseeing', () => {
  it('has a baseline score of 50 in comfortable conditions', () => {
    const scores = calculateScores(base);
    expect(scores.find((s) => s.activity === 'Indoor Sightseeing')!.score).toBe(50);
  });

  it('increases score when outdoor conditions are poor', () => {
    const scores = calculateScores({ ...base, precipitationSum: 10, temperatureMax: 4 });
    // 50 + 30 (rain >2mm) + 20 (cold <5°C) = 100
    expect(scores.find((s) => s.activity === 'Indoor Sightseeing')!.score).toBe(100);
  });
});
