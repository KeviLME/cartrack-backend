

async function getCarData(url: URL): Promise<Response> {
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
        const nhtsaUrl =
            "https://api.nhtsa.gov/complaints/complaintsByVehicle?" +
            `make=${encodeURIComponent(car_brand)}&` +
            `model=${encodeURIComponent(car_model)}&` +
            `modelYear=${encodeURIComponent(car_year)}`;

        const response = await fetch(nhtsaUrl);
        const data = await response.json();

        if (!response.ok) {
            return Response.json(
                { error: "Error fetching data from NHTSA API", status: response.status },
                { status: response.status },
            );
        }

        return Response.json(data);
    } catch (error) {
        console.error("Error fetching data from NHTSA API:", error);
        return Response.json({ error: "Error fetching data" }, { status: 500 });
    }
}