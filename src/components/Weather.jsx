import React, { useEffect, useRef, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import {SunIcon,MoonIcon,CloudIcon,CloudArrowDownIcon,BoltIcon,FaceSmileIcon} from '@heroicons/react/24/solid';
import { FaSnowflake } from "react-icons/fa";


const Weather = () => {
  const inputRef = useRef();
  const [weatherData, setWeatherData] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [unit, setUnit] = useState("C");
  const [error, setError] = useState(""); 
  const [loading, setLoading] = useState(false);
  const [currentCity, setCurrentCity] = useState("Kathmandu");

  const getWeatherIcon = (iconCode, condition, size = "w-8 h-8") => {
    const iconProps = { className: size };
    
    const iconMap = {
      "01d": <SunIcon {...iconProps} className={`${size} text-yellow-500`} />,
      "01n": <MoonIcon {...iconProps} className={`${size} text-gray-400`} />,
      "02d": <CloudIcon {...iconProps} className={`${size} text-gray-400`} />,
      "02n": <CloudIcon {...iconProps} className={`${size} text-gray-500`} />,
      "03d": <CloudIcon {...iconProps} className={`${size} text-gray-400`} />,
      "03n": <CloudIcon {...iconProps} className={`${size} text-gray-500`} />,
      "04d": <CloudIcon {...iconProps} className={`${size} text-gray-500`} />,
      "04n": <CloudIcon {...iconProps} className={`${size} text-gray-600`} />,
      "09d": <CloudArrowDownIcon {...iconProps} className={`${size} text-blue-400`} />,
      "09n": <CloudArrowDownIcon {...iconProps} className={`${size} text-blue-500`} />,
      "10d": <CloudArrowDownIcon {...iconProps} className={`${size} text-blue-400`} />,
      "10n": <CloudArrowDownIcon {...iconProps} className={`${size} text-blue-500`} />,
      "11d": <BoltIcon {...iconProps} className={`${size} text-yellow-500`} />,
      "11n": <BoltIcon {...iconProps} className={`${size} text-yellow-600`} />,
      "13n": <FaSnowflake {...iconProps} className={`${size} text-blue-300`} />,
      "50d": <CloudIcon {...iconProps} className={`${size} text-gray-400`} />,
      "50n": <CloudIcon {...iconProps} className={`${size} text-gray-500`} />,
    };

    if (iconMap[iconCode]) {
      return iconMap[iconCode];
    }

    const conditionMap = {
      "Clear": <SunIcon {...iconProps} className={`${size} text-yellow-500`} />,
      "Clouds": <CloudIcon {...iconProps} className={`${size} text-gray-400`} />,
      "Drizzle": <CloudArrowDownIcon {...iconProps} className={`${size} text-blue-400`} />,
      "Rain": <CloudArrowDownIcon {...iconProps} className={`${size} text-blue-500`} />,
      "Snow": <FaSnowflake {...iconProps} className={`${size} text-blue-300`} />,
      "Thunderstorm": <BoltIcon {...iconProps} className={`${size} text-yellow-500`} />,
      "Mist": <CloudIcon {...iconProps} className={`${size} text-gray-400`} />,
      "Fog": <CloudIcon {...iconProps} className={`${size} text-gray-400`} />,
    };

    return conditionMap[condition] || <FaceSmileIcon {...iconProps} className={`${size} text-gray-400`} />;
  };

  const convertTemp = (tempC, unit) => unit === "C" ? tempC : (tempC * 9/5) + 32;

  const search = async (city) => {
    if (!city) {
      setError("Enter city name");
      return;
    }
  
    try {
      setLoading(true);
      setError("");
      setCurrentCity(city);

      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`);
      
      if (!res.ok) {
        throw new Error("City not found");
      }
      
      const data = await res.json();
  
      setWeatherData({
        temperature: data.main.temp,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        location: `${data.name}, ${data.sys.country}`,
        condition: data.weather[0].main,
        icon: data.weather[0].icon,
        feelsLike: data.main.feels_like,
        pressure: data.main.pressure,
        high: data.main.temp_max,
        low: data.main.temp_min,
        sunrise: data.sys.sunrise,
        sunset: data.sys.sunset
      });
  
      const res2 = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`);
      
      if (!res2.ok) {
        throw new Error("Forecast data not available");
      }
      
      const forecast = await res2.json();

      const next24Hours = forecast.list.slice(0, 8); 
      const hourlyForecast = next24Hours.map(item => ({
        time: new Date(item.dt * 1000).getHours() + ':00',
        temperature: item.main.temp,
        rainChance: item.pop * 100,
        icon: item.weather[0].icon,
        condition: item.weather[0].main
      }));
      
      setHourlyData(hourlyForecast);

      const dailyForecasts = {};
      
      forecast.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toDateString();
        
        if (!dailyForecasts[dateKey]) {
          dailyForecasts[dateKey] = {
            date: date,
            temps: [item.main.temp],
            high: item.main.temp_max,
            low: item.main.temp_min,
            icons: [item.weather[0].icon],
            conditions: [item.weather[0].main],
            rainChances: [item.pop * 100]
          };
        } else {
          dailyForecasts[dateKey].temps.push(item.main.temp);
          dailyForecasts[dateKey].icons.push(item.weather[0].icon);
          dailyForecasts[dateKey].conditions.push(item.weather[0].main);
          dailyForecasts[dateKey].rainChances.push(item.pop * 100);
          
          if (item.main.temp_max > dailyForecasts[dateKey].high) {
            dailyForecasts[dateKey].high = item.main.temp_max;
          }
          if (item.main.temp_min < dailyForecasts[dateKey].low) {
            dailyForecasts[dateKey].low = item.main.temp_min;
          }
        }
      });

      const weeklyForecast = Object.values(dailyForecasts)
        .slice(0, 7)
        .map(day => {
          const conditionCount = {};
          day.conditions.forEach(cond => {
            conditionCount[cond] = (conditionCount[cond] || 0) + 1;
          });
          const mostFrequentCondition = Object.keys(conditionCount).reduce((a, b) => 
            conditionCount[a] > conditionCount[b] ? a : b
          );

          const conditionIndex = day.conditions.indexOf(mostFrequentCondition);
          const displayIcon = conditionIndex !== -1 ? day.icons[conditionIndex] : day.icons[0];

          return {
            date: day.date,
            temp: day.temps[Math.floor(day.temps.length / 2)],
            icon: displayIcon,
            condition: mostFrequentCondition,
            high: day.high,
            low: day.low,
            rainChance: Math.max(...day.rainChances)
          };
        });

      setWeeklyData(weeklyForecast);
  
    } catch (error) {
      console.error("API Error:", error);
      setError(error.message || "Failed to fetch weather data");
      setWeatherData(null);
      setWeeklyData([]);
      setHourlyData([]);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    search("Kathmandu");
  }, []);

  const tempChartOptions = {
    chart: {
      type: 'line',
      toolbar: { show: false },
      fontFamily: 'Arial, sans-serif'
    },
    colors: ['#FF6B35'],
    stroke: {
      curve: 'smooth',
      width: 3
    },
    grid: {
      show: false
    },
    xaxis: {
      categories: hourlyData.map(hour => hour.time),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: {
          colors: '#666',
          fontSize: '12px'
        }
      }
    },
    yaxis: {
      labels: {
        formatter: (value) => `${Math.round(convertTemp(value, unit))}°`,
        style: {
          colors: '#666',
          fontSize: '12px'
        }
      }
    },
    tooltip: {
      theme: 'light',
      y: {
        formatter: (value) => `${Math.round(convertTemp(value, unit))}°${unit}`
      }
    }
  };

  const rainChartOptions = {
    ...tempChartOptions,
    colors: ['#4A90E2'],
    yaxis: {
      max: 100,
      labels: {
        formatter: (value) => `${Math.round(value)}%`,
        style: {
          colors: '#666',
          fontSize: '12px'
        }
      }
    },
    tooltip: {
      theme: 'light',
      y: {
        formatter: (value) => `${Math.round(value)}%`
      }
    }
  };

  const tempChartSeries = [{
    name: 'Temperature',
    data: hourlyData.map(hour => hour.temperature)
  }];

  const rainChartSeries = [{
    name: 'Rain Chance',
    data: hourlyData.map(hour => hour.rainChance)
  }];

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCurrentDate = () => {
    const now = new Date();
    return {
      fullDate: now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'short', 
        day: 'numeric' 
      }),
      time: now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      shortDate: `Today, ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
    };
  };

  const currentDate = getCurrentDate();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-blue-600 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Weather</h1>
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
            <div className="bg-white/20 rounded-full px-3 sm:px-4 py-2 backdrop-blur-sm flex-1 sm:flex-none">
              <input
                ref={inputRef}
                type="text"
                placeholder="Search city"
                className="bg-transparent outline-none text-white placeholder-white/80 w-full sm:w-64"
                onKeyDown={e => e.key === "Enter" && search(inputRef.current.value)}
              />
            </div>
            <button 
              onClick={() => setUnit(unit === "C" ? "F" : "C")}
              className="bg-white/20 text-white px-3 sm:px-4 py-2 rounded-full backdrop-blur-sm whitespace-nowrap"
            >
              °{unit}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 text-red-200 p-3 rounded-lg text-center mb-4 backdrop-blur-sm">
            {error}
          </div>
        )}

        {weatherData ? (
          <div className="bg-white/20 backdrop-blur-lg rounded-3xl p-6 sm:p-8 mb-6 text-white">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold">{weatherData.location}</h2>
                <p className="text-base sm:text-lg opacity-90">{currentDate.shortDate}</p>
                <p className="text-base sm:text-lg opacity-90">{currentDate.fullDate}, {currentDate.time}</p>
              </div>
              <div className="text-right">
                <div className="text-4xl sm:text-5xl font-bold">
                  {Math.round(convertTemp(weatherData.temperature, unit))}°{unit}
                </div>
                <p className="text-base sm:text-lg opacity-90">
                  Feels like {Math.round(convertTemp(weatherData.feelsLike, unit))}°
                </p>
              </div>
            </div>

            <div className="text-center mb-8">
              <div className="flex justify-center mb-2">
                {getWeatherIcon(weatherData.icon, weatherData.condition, "w-16 h-16")}
              </div>
              <p className="text-lg sm:text-xl">{weatherData.condition}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
              {[
                { 
                  label: "Rain Chance", 
                  value: `${Math.round(
                    weeklyData[0]?.rainChance || 
                    hourlyData[0]?.rainChance || 
                    (weatherData.condition.includes('Rain') ? 80 : 
                     weatherData.condition.includes('Cloud') ? 40 : 12)
                  )}%` 
                },
                { label: "Wind Speed", value: `${Math.round(weatherData.windSpeed)} km/h` },
                { label: "Humidity", value: `${weatherData.humidity}%` },
                { label: "Pressure", value: `${weatherData.pressure} mb` }
              ].map((stat, index) => (
                <div key={index} className="bg-white/10 rounded-2xl p-3 sm:p-4 text-center backdrop-blur-sm">
                  <p className="text-xs sm:text-sm opacity-80 mb-1">{stat.label}</p>
                  <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: "High/Low", value: `${Math.round(convertTemp(weatherData.high, unit))}°/${Math.round(convertTemp(weatherData.low, unit))}°` },
                { label: "UV Index", value: "6" },
                { label: "Sunrise", value: formatTime(weatherData.sunrise) },
                { label: "Sunset", value: formatTime(weatherData.sunset) }
              ].map((stat, index) => (
                <div key={index} className="bg-white/10 rounded-2xl p-3 sm:p-4 text-center backdrop-blur-sm">
                  <p className="text-xs sm:text-sm opacity-80 mb-1">{stat.label}</p>
                  <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          !error && (
            <div className="bg-white/20 backdrop-blur-lg rounded-3xl p-8 mb-6 text-white text-center">
              <p>Search for a city to see weather data</p>
            </div>
          )
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
          <div className="bg-white rounded-3xl p-4 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base sm:text-lg font-semibold">Temperature, °{unit}</h3>
              <span className="text-xs sm:text-sm text-gray-500">24 Hours</span>
            </div>
            {hourlyData.length > 0 ? (
              <ReactApexChart 
                options={tempChartOptions} 
                series={tempChartSeries} 
                type="line" 
                height={200} 
              />
            ) : (
              <div className="h-200 flex items-center justify-center text-gray-500">
                No temperature data available
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-4 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base sm:text-lg font-semibold">Rain Chance, %</h3>
              <span className="text-xs sm:text-sm text-gray-500">24 Hours</span>
            </div>
            {hourlyData.length > 0 ? (
              <ReactApexChart 
                options={rainChartOptions} 
                series={rainChartSeries} 
                type="line" 
                height={200} 
              />
            ) : (
              <div className="h-200 flex items-center justify-center text-gray-500">
                No precipitation data available
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-4 sm:p-6">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold">7-Day Forecast</h3>
            {/* <button className="text-blue-500 text-xs sm:text-sm font-medium">See month</button> */}
          </div>

          {weeklyData.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4">
              {weeklyData.map((day, index) => (
                <div key={index} className="text-center p-3 sm:p-4 rounded-2xl hover:bg-gray-50 transition-colors">
                  <p className="font-semibold text-sm sm:text-base">
                    {index === 0 ? 'Today' : day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 mb-2">
                    {day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                  <div className="flex justify-center mb-2">
                    {getWeatherIcon(day.icon, day.condition, "w-8 h-8")}
                  </div>
                  <p className="font-bold text-base sm:text-lg">
                    {Math.round(convertTemp(day.high || day.temp, unit))}°
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500">
                    {Math.round(convertTemp(day.low || day.temp - 3, unit))}°
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    {Math.round(day.rainChance)}% rain
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No forecast data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Weather;