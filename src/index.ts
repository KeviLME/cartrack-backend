/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/get_car_data/car_brand") {
			console.log("Fetching car data from NHTSA API...");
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
				const url =
					"https://api.nhtsa.gov/complaints/complaintsByVehicle?" +
					`make=${encodeURIComponent(car_brand)}&` +
					`model=${encodeURIComponent(car_model)}&` +
					`modelYear=${encodeURIComponent(car_year)}`;

				const response = await fetch(url);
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

		return Response.json({ error: "Not found" }, { status: 404 });
	},
} satisfies ExportedHandler<Env>;
