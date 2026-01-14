"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Droplets, Search, Thermometer, Wind, CloudRain, X } from "lucide-react";
import { getWeatherData } from "./actions";
import { useState, useRef } from "react";
import { WeatherData } from "@/types/weather";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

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
      formRef.current?.reset(); // clear input
    }
  };

  const handleClear = () => {
    setWeather(null);
    setError("");
    formRef.current?.reset();
  };

  // Framer Motion variants for hourly forecast
  const hourlyVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.05, duration: 0.3, ease: "easeOut" },
    }),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-500 to-blue-600 p-4 flex flex-col items-center justify-center relative">

      {/* Weather Card */}
      <AnimatePresence>
        {weather && (
          <motion.div
            key="weather-card"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-md relative flex flex-col items-center"
          >
            {/* Clear Button */}
            <Button
              variant="ghost"
              onClick={handleClear}
              className="absolute top-3 right-3 z-20 text-gray-700 hover:bg-white/30 rounded-full w-12 h-12 p-2"
            >
              <X className="w-6 h-6" />
            </Button>

            <Card className="bg-white/70 backdrop-blur min-h-[300px] text-gray-900 shadow-lg w-full">
              <CardContent className="p-4 flex flex-col gap-4">
                {/* City & Temp */}
                <div className="text-center">
                  <h2 className="text-2xl sm:text-3xl font-bold">{weather.name}</h2>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <img
                      src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                      alt={weather.weather[0].description}
                      width={48}
                      height={48}
                    />
                    <div className="text-4xl sm:text-5xl font-bold">{Math.round(weather.main.temp)}°C</div>
                  </div>
                  <div className="text-gray-500 mt-1 capitalize">{weather.weather[0].description}</div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="text-center p-1 bg-white/30 rounded-lg shadow-sm">
                    <Thermometer className="w-5 h-5 mx-auto text-orange-500" />
                    <div className="mt-1 text-xs text-gray-500">Feels like</div>
                    <div className="font-semibold text-sm">{Math.round(weather.main.feels_like)}°C</div>
                  </div>

                  <div className="text-center p-1 bg-white/30 rounded-lg shadow-sm">
                    <Droplets className="w-5 h-5 mx-auto text-blue-500" />
                    <div className="mt-1 text-xs text-gray-500">Humidity</div>
                    <div className="font-semibold text-sm">{weather.main.humidity}%</div>
                  </div>

                  <div className="text-center p-1 bg-white/30 rounded-lg shadow-sm">
                    <CloudRain className="w-5 h-5 mx-auto text-blue-600" />
                    <div className="mt-1 text-xs text-gray-500">Rain (1h)</div>
                    <div className="font-semibold text-sm">{weather.rain?.["1h"] ?? 0} mm</div>
                  </div>

                  <div className="text-center p-1 bg-white/30 rounded-lg shadow-sm">
                    <Wind className="w-5 h-5 mx-auto text-cyan-500" />
                    <div className="mt-1 text-xs text-gray-500">Wind</div>
                    <div className="font-semibold text-sm">{Math.round(weather.wind.speed)} m/s</div>
                  </div>
                </div>

                {/* Hourly Forecast */}
                {weather.hourly?.length > 0 && (
                  <>
                    <h3 className="text-lg font-bold mt-4 mb-1 border-t pt-2">Hourly Forecast</h3>
                    <div className="flex overflow-x-auto gap-2 p-1 scrollbar-thin snap-x snap-mandatory">
                      {weather.hourly.map((item, index) => (
                        <motion.div
                          key={index}
                          custom={index}
                          variants={hourlyVariants}
                          initial="hidden"
                          animate="visible"
                          className="flex flex-col items-center flex-shrink-0 w-12 sm:w-16 p-1 bg-white/60 rounded-lg shadow-md snap-center"
                        >
                          <div className="text-xs sm:text-sm font-semibold">{format(new Date(item.dt * 1000), "h a")}</div>
                          <img
                            src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                            alt={item.weather[0].description}
                            width={24}
                            height={24}
                          />
                          <div className="text-sm sm:text-base font-bold">{Math.round(item.main.temp)}°C</div>
                        </motion.div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Bar */}
      <div className="w-full max-w-md mt-6">

        {/* Animated Title */}
        <AnimatePresence>
          {!weather && (
            <motion.h1
              key="title"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="text-3xl sm:text-4xl font-bold text-white text-center mb-4"
            >
              SkyView
            </motion.h1>
          )}
        </AnimatePresence>

        {/* Animated Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="mx-auto text-center text-white bg-red-600/90 rounded-xl p-4 mb-4 font-semibold shadow-lg border border-red-700 w-full max-w-sm"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Input + Button disappear together */}
        <form
          ref={formRef}
          onSubmit={e => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleSearch(formData);
          }}
          className="flex gap-2 w-full"
        >
          <AnimatePresence>
            {!weather && (
              <motion.div
                key="search-wrapper"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex w-full gap-2"
              >
                <Input
                  name="city"
                  type="text"
                  placeholder="Enter city name"
                  autoComplete="off"
                  className="bg-white/90 text-gray-800 placeholder-gray-400 p-3 sm:p-4 h-12 sm:h-14 rounded-full flex-1 transition-all duration-300 focus:ring-2 focus:ring-blue-400"
                  style={{ fontSize: "1.25rem" }}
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
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </div>
  );
}
