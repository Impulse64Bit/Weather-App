"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Droplets, Search, Thermometer, Wind, CloudRain, X } from "lucide-react"; 
import { getWeatherData } from "./actions";
import { useState, useRef } from "react"; 
import { WeatherData } from "@/types/weather";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSearch = async (formData: FormData) => {
    const city = formData.get("city") as string;
    
    setLoading(true);
    const { data, error: weatherError } = await getWeatherData(city);
    setLoading(false);

    if (weatherError) {
      setError(weatherError);
      setWeather(null);
      return;
    }

    if (data) {
      setWeather(data);
      setError("");
    }
  };

  const handleClear = () => {
    setWeather(null);
    setError("");
    formRef.current?.reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-500 to-blue-600 p-4 flex flex-col items-center justify-center relative">

      {/* Weather Card */}
      {weather && (
        <div className="w-full max-w-xl relative flex flex-col items-center">
          {/* Clear Button */}
          <Button
            variant="ghost"
            onClick={handleClear}
            className="absolute top-3 right-3 z-20 text-gray-700 hover:bg-white/30 rounded-full w-14 h-14 p-3"
          >
            <X className="w-10 h-10" />
          </Button>

          <Card className="bg-white/70 backdrop-blur min-h-[400px] text-gray-900 shadow-lg w-full">
            <CardContent className="p-6 sm:p-8 flex flex-col gap-6">

              {/* City & Temp */}
              <div className="text-center">
                <h2 className="text-3xl sm:text-4xl font-bold">{weather.name}</h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <img
                    src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                    alt={weather.weather[0].description}
                    width={64}
                    height={64}
                  />
                  <div className="text-5xl sm:text-6xl font-bold">{Math.round(weather.main.temp)}°C</div>
                </div>
                <div className="text-gray-500 mt-1 capitalize">{weather.weather[0].description}</div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-2 bg-white/30 rounded-lg shadow-sm">
                  <Thermometer className="w-6 h-6 mx-auto text-orange-500" />
                  <div className="mt-1 text-sm text-gray-500">Feels like</div>
                  <div className="font-semibold">{Math.round(weather.main.feels_like)}°C</div>
                </div>

                <div className="text-center p-2 bg-white/30 rounded-lg shadow-sm">
                  <Droplets className="w-6 h-6 mx-auto text-blue-500" />
                  <div className="mt-1 text-sm text-gray-500">Humidity</div>
                  <div className="font-semibold">{weather.main.humidity}%</div>
                </div>

                <div className="text-center p-2 bg-white/30 rounded-lg shadow-sm">
                  <CloudRain className="w-6 h-6 mx-auto text-blue-600" />
                  <div className="mt-1 text-sm text-gray-500">Rain (1h)</div>
                  <div className="font-semibold">{weather.rain?.["1h"] ?? 0} mm</div>
                </div>

                <div className="text-center p-2 bg-white/30 rounded-lg shadow-sm">
                  <Wind className="w-6 h-6 mx-auto text-cyan-500" />
                  <div className="mt-1 text-sm text-gray-500">Wind</div>
                  <div className="font-semibold">{Math.round(weather.wind.speed)} m/s</div>
                </div>
              </div>

              {/* Hourly Forecast */}
              {weather.hourly?.length > 0 && (
                <>
                  <h3 className="text-xl font-bold mt-6 mb-2 border-t pt-4">Hourly Forecast</h3>
                  <div className="flex overflow-x-auto gap-4 p-2 scrollbar-thin snap-x snap-mandatory">
                    {weather.hourly.map((item, index) => (
                      <div
                        key={index}
                        className="flex flex-col items-center flex-shrink-0 w-16 p-2 bg-white/60 rounded-lg shadow-md snap-center"
                      >
                        <div className="text-sm font-semibold">{format(new Date(item.dt * 1000), "h a")}</div>
                        <img
                          src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                          alt={item.weather[0].description}
                          width={32}
                          height={32}
                        />
                        <div className="text-lg font-bold">{Math.round(item.main.temp)}°C</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search Bar */}
      <div className={`w-full max-w-xl mt-6`}>
        {error && (
          <div className="mx-auto text-center text-white bg-red-600/90 rounded-xl p-4 mb-4 font-semibold shadow-lg border border-red-700 w-full max-w-sm">
            {error}
          </div>
        )}

        <form
          ref={formRef}
          onSubmit={e => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSearch(formData);
          }}
          className="flex gap-2 w-full"
        >
          <Input
            name="city"
            type="text"
            placeholder="Enter city name"
            className="bg-white/90 text-gray-800 placeholder-gray-400 p-3 sm:p-4 h-12 sm:h-14 rounded-full flex-1"
            style={{ fontSize: "1.25rem" }} // slightly bigger text without making the input huge
            onChange={() => setError("")}
            required
          />




          <Button
            type="submit"
            className="h-12 sm:h-14 w-12 sm:w-14 rounded-full transition-all duration-300 flex items-center justify-center"
            disabled={loading}
          >
            <Search className={`w-8 sm:w-10 h-8 sm:h-10 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </form>
      </div>
    </div>
  );
}
