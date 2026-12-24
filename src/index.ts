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
import { getCarData } from "./get_car_ai";
import { getCarInfo } from "./get_car_info";

const corsHeaders = {
    "Access-Control-Allow-Origin": "http://localhost:5173",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
};

export default {
    async fetch(request, env, ctx): Promise<Response> {
        if (request.method === "OPTIONS") {
            return new Response(null, { status: 204, headers: corsHeaders });
        }

        const url = new URL(request.url);
        let response: Response;

        if (url.pathname === "/get_car_ai_summary") {
            response = await getCarData(url, env);
        } else if (url.pathname === "/get_car_info") {
            response = await getCarInfo(url, env);
        } else {
            response = Response.json({ error: "Not found" }, { status: 404 });
        }

        const headers = new Headers(response.headers);
        for (const [name, value] of Object.entries(corsHeaders)) {
            headers.set(name, value);
        }

        return new Response(response.body, {
            status: response.status,
            headers,
        });
    },
} satisfies ExportedHandler<Env>;