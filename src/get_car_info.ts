
import type {APIResultStruct, APIResponse} from "./types/gov_api";




const getPercentage = (data: APIResponse) => {
    const totalComplaints = data.count;
    if (totalComplaints === 0) {
        return {
            totalComplaints: 0,
            message: "No complaints",
        };
    }

    const totalCrashes = data.results.filter(item => item.crash).length;
    const totalFires = data.results.filter(item => item.fire).length;
    const totalInjuries = data.results.filter(item => item.numberOfInjuries > 0).length;
    const totalDeaths = data.results.filter(item => item.numberOfDeaths > 0).length;

    const crashPercentage = (totalCrashes / totalComplaints) * 100;
    const firePercentage = (totalFires / totalComplaints) * 100;
    const injuryPercentage = (totalInjuries / totalComplaints) * 100;
    const deathPercentage = (totalDeaths / totalComplaints) * 100;

    const componentCounts: Record<string, number> = {};
    for (const item of data.results) {
        const components = item.components.split(",").map(c => c.trim());
        for (const component of components) {
            if (component) {
                componentCounts[component] = (componentCounts[component] || 0) + 1;
            }
        }
    }

    return {
        totalComplaints,
        crashPercentage,
        firePercentage,
        totalInjuries,
        totalDeaths,
        componentCounts
    };
}


export async function getCarInfo(url: URL, env: Env): Promise<Response> {
    const car_brand = url.searchParams.get("car_brand");
    const car_model = url.searchParams.get("car_model");
    const car_year = url.searchParams.get("car_year");

    if (!car_brand || !car_model || !car_year) {
        return Response.json(
            { error: "car_brand, car_model, and car_year are required" },
            { status: 400 },
        );
    }


    try {
        const cached = await env.SERVER_CACHE.get(`${car_brand}_${car_model}_${car_year}_info`);

        if (cached) {
            const P = JSON.parse(cached);
            return Response.json({ results: P });
        }

        const nhtsaUrl =
            "https://api.nhtsa.gov/complaints/complaintsByVehicle?" +
            `make=${encodeURIComponent(car_brand)}&` +
            `model=${encodeURIComponent(car_model)}&` +
            `modelYear=${encodeURIComponent(car_year)}`;

        const response = await fetch(nhtsaUrl);
        const data = await response.json() as APIResponse;

        if (!response.ok) {
            return Response.json(
                { error: "Error fetching data from NHTSA API", status: response.status },
                { status: response.status },
            );
        }

        const P = getPercentage(data);
        await env.SERVER_CACHE.put(`${car_brand}_${car_model}_${car_year}_info`, JSON.stringify(P));

        return Response.json({ results: P });
    } catch (error) {
        console.error("Error fetching data from NHTSA API:", error);
        return Response.json({ error: "Error fetching data" }, { status: 500 });
    }
}