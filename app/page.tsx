// page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Droplets, Search, Thermometer, Wind } from "lucide-react";
import { getWeatherData } from "./actions";
import { useState } from "react";
import { WeatherData } from "@/types/weather";
import { Card, CardContent } from "@/components/ui/card";
import { useFormStatus } from "react-dom";
import { format } from "date-fns";
import { motion } from "framer-motion";

function SubmitButton() {
// ... (SubmitButton is correct)
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size={"lg"} disabled={pending}>
      <Search className={`w-6 h-6 ${pending ? "animate-spin" : ""}`}/>
    </Button>
  );
}

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string>("");

  const handleSearch = async (formData: FormData) => {
    const city = formData.get("city") as string;
    const { data, error: weatherError  } = await getWeatherData(city);
    console.log(data);
    console.log(error);

    if(weatherError){
      setError(weatherError);
      setWeather(null); // FIX 1: Clear data when an error occurs
    }
    
    if (data){
      setWeather(data);
      setError(""); // Clear error on successful data retrieval
    }
  };

  return (
    // Main container uses flex-col and p-4 to enable vertical alignment
    <div className="min-h-screen bg-gradient-to-b from-sky-500 to-blue-250 p-4 flex flex-col items-center"> 
      
      {/* 1. Top Spacer: Pushes the card down to center it */}
      <div className="flex-1 w-full max-w-lg"></div> 

      {/* 2. Middle Content (Weather Card) */}
      <div className="w-full max-w-lg">
        {weather && (
          <motion.div>
            <Card className="bg-white/50 backdrop-blur">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                <motion.h2 initial={{ scale: 0.5}}
          animate={{scale: 1}}
            className="text-3xl font-bold">{weather.name}</motion.h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <motion.img 
                  initial={{ opacity: 0, y: 10}}
          animate={{ opacity: 1, y: 0}}
                  src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} 
                  alt={weather.weather[0].description}
                  width={64} 
                  height={64}
                  />
                    <motion.div 
                  initial={{ opacity: 0, x: -10}}
                  animate={{ opacity: 1, x: 0}}
                  transition={{ delay: 0.2}}
                  className="text-5xl font-bold">
                      {Math.round(weather.main.temp)}°C
                    </motion.div>
                  </div>
                  <motion.div
                  initial={{ opacity: 0, y: 20}}
                  animate={{ opacity: 1, y: 0}}
                  transition={{ delay: 0.4}}
                  
                  className="text-gray-500 mt-1 capitalize">{weather.weather[0].description}</motion.div>
                </div>
                
                {/* Current Weather Metrics Grid */}
                {/* FIX CONFIRMED: Uses grid-cols-4 for all metrics */}
                <motion.div className="grid grid-cols-4 gap-4 mt-6"
                 initial={{ opacity: 0, y: 20}}
                  animate={{ opacity: 1, y: 0}}
                  transition={{ delay: 0.4}}
                > 
                  <motion.div className="text-center"
                  whileHover={{ scale: 1.05 }}
                  >
                    <Thermometer className="w-6 h-6 mx-auto text-orange-500" />
                    <div className="mt-2 text-sm text-gray-500">Feels like</div>
                    <motion.div className="font-semibold"
                     initial={{ opacity: 0, y: 20}}
                  animate={{ opacity: 1, y: 0}}
                  transition={{ delay: 0.4}}
                  >
                      {Math.round(weather.main.feels_like)}°C
                    </motion.div>
                  </motion.div>
                  <div className="text-center">
                    <Droplets className="w-6 h-6 mx-auto text-blue-500" />
                    <div className="mt-2 text-sm text-gray-500">Humidity</div>
                    <div className="font-semibold">
                      {Math.round(weather.main.humidity)}%
                    </div>
                  </div>
                  {/* FIX CONFIRMED: Rain Volume (1h) display logic */}
                  <div className="text-center">
                    <Droplets className="w-6 h-6 mx-auto text-cyan-500" />
                    <div className="mt-2 text-sm text-gray-500">Rain (1h)</div>
                    <div className="font-semibold">
                      {weather.rain?.["1h"] ?? 0} mm 
                    </div>
                  </div>
                  <div className="text-center">
                    <Wind className="w-6 h-6 mx-auto text-white-500" />
                    <div className="mt-2 text-sm text-gray-500">Wind</div>
                    <div className="font-semibold">
                      {Math.round(weather.wind.speed)} m/s
                    </div>
                  </div>
                </motion.div>

                {/* Hourly Forecast Section */}
                {weather.hourly && weather.hourly.length > 0 && (
                  <>
                    {/* FIX 2: Removed scrolling classes from h3 */}
                    <h3 className="text-xl font-bold mt-8 mb-4 border-t pt-4">Hourly Forecast</h3>
                    {/* FIX 3: Cleaned up redundant classes on the scrolling div */}
                    <div className="flex overflow-x-auto gap-4 p-2 -m-2 scrollbar-hide">
                      {weather.hourly.map((item, index) => (
                        <div 
                          key={index} 
                          className="flex flex-col items-center flex-shrink-0 w-20 p-2 bg-white/30 rounded-lg shadow-md"
                        >
                          <div className="text-sm font-semibold">
                            {format(new Date(item.dt * 1000), 'h a')}
                          </div>
                          <img 
                            src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`} 
                            alt={item.weather[0].description}
                            width={32}
                            height={32}
                          />
                          <div className="text-lg font-bold">
                            {Math.round(item.main.temp)}°C
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
      
      {/* 3. Bottom Spacer: Pushes the card up to center it */}
      <div className="flex-1 w-full max-w-lg"></div> 

      {/* 4. Bottom Content (Search Form and Error) */}
      <div className="w-full max-w-lg space-y-8 mb-4">

        {/* Error message */}
        {error && (
          <motion.div
          initial={{ opacity: 0, y: 20}}
          animate={{ opacity: 1, y: 0}}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3}}
          className="text-center text-red bg-red-500/200 rounded-md p-2">
            {error}
          </motion.div>
        )}
        
        {/* Search form */}
        <form action={handleSearch} className="flex gap-2">
          <Input 
            name="city"
            type="text"
            placeholder="Enter city name"
            className="bg-white/90 text-white-500 text-lg p-5"
            required
          />
          <SubmitButton />
        </form>
      </div>

    </div>
  );
}