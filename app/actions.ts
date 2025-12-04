// actions.ts
"use server";

import { WeatherData } from "@/types/weather";
import { z } from "zod";

// ... (forecastItemSchema and weatherSchema are correct)

// Schema for an individual 3-hour forecast item
const forecastItemSchema = z.object({
    dt: z.number(),
    main: z.object({
        temp: z.number(),
    }),
    weather: z.array(
        z.object({
            description: z.string(),
            icon: z.string(),
        }),
    ),
});

// Schema for the overall weather data structure
const weatherSchema = z.object({
    coord: z.object({
        lat: z.number(),
        lon: z.number(),
    }),
    name: z.string(),
    main: z.object({
        temp: z.number(),
        humidity: z.number(),
        feels_like: z.number(),
    }),
    weather: z.array(
        z.object({
            main: z.string(),
            description: z.string(),
            icon: z.string(),
        }),
    ),
    wind: z.object({
        speed: z.number(),
        deg: z.number(),
    }),
    // FIX CONFIRMED: Optional rain object schema
    rain: z.object({
        "1h": z.number().optional(), 
        "3h": z.number().optional(), 
    }).optional(),
    hourly: z.array(forecastItemSchema),
});

export async function getWeatherData(city: string): Promise<{ data?: WeatherData; error?: string }> {
    try {
        if (!city.trim()) {
            return { error: "City name is required" };
        }

        // 1. GET CURRENT WEATHER (to get coordinates and current data)
        const currentRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${process.env.OPENWEATHERMAP_API_KEY}`)

        if (!currentRes.ok) {
            // FIX 4: More descriptive error message for debugging
            const errorText = currentRes.status === 401 
                ? "Authorization failed. Check your OPENWEATHERMAP_API_KEY in .env.local."
                : "City not found or API issue.";
            throw new Error(errorText); 
        }

        const currentRawData = await currentRes.json();
        const lat = currentRawData.coord.lat;
        const lon = currentRawData.coord.lon;

        // 2. GET 5-DAY / 3-HOUR FORECAST (using coordinates)
        const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${process.env.OPENWEATHERMAP_API_KEY}`);

        if (!forecastRes.ok) {
            throw new Error("Failed to fetch hourly forecast.");
        }
        
        const forecastRawData = await forecastRes.json();
        
        // 3. COMBINE DATA: Use the next 8 forecast items (approx. 24 hours)
        // FIX 5: Changed slice from 5 to 8 for a full 24-hour forecast
        const processedForecast = forecastRawData.list.slice(0, 8).map((item: any) => ({
             dt: item.dt,
             main: { temp: item.main.temp },
             weather: item.weather,
        }));

        const combinedData = { 
            ...currentRawData, 
            hourly: processedForecast, 
            // FIX CONFIRMED: Ensure rain data is passed through, even if undefined
            rain: currentRawData.rain
        };

        const data = weatherSchema.parse(combinedData);
        return { data };
    }   catch (error) {
        if (error instanceof z.ZodError) {
            return { error: "Invalid data from the server" };
        }
        return {
            error: error instanceof Error ? error.message : "Failed to retrieve weather data",
        }
    }
}