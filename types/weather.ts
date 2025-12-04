// weather.ts
export interface ForecastItem {
    dt: number;
    main: {
        temp: number;
    };
    weather: Array<{
        description: string;
        icon: string;
    }>;
}

export interface WeatherData {
    name: string;
    main: {
        temp: number,
        humidity: number
        feels_like: number,
    };
    weather: Array<{
        main: string,
        description: string,
        icon: string
    }>,
    wind: {
        speed: number,
        deg: number
    };
    coord: { 
        lat: number;
        lon: number;
    }
    // FIX CONFIRMED: Optional rain object
    rain?: { 
        "1h"?: number;
        "3h"?: number;
    };
    hourly: ForecastItem[]; 
}