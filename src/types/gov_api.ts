export type APIProduct = {
    type: string;
    productionYear: string;
    productionMake: string;
    productionModel: string;
    manufacturer: string;
}

export type APIResultStruct = {
    odiNumber: number;
    manufacturer: string;
    crash: boolean;
    fire: boolean;
    numberOfInjuries: number;
    numberOfDeaths: number;
    dateOfIncident: string;
    dateComplaintFiled: string;
    vin: string;
    components: string;
    summary: string;
    products: APIProduct[];
}

export type APIResponse = {
    count: number;
    message: string;
    results: APIResultStruct[];
}