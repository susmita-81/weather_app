import { create } from 'zustand';

const useWeatherStore = create((set) => ({
  unit: 'C',
  weatherData: null,
  weeklyData: [],
  setUnit: (u) => set({ unit: u }),
  setWeather: (w) => set({ weatherData: w }),
  setWeekly: (w) => set({ weeklyData: w }),
}));

export default useWeatherStore;
