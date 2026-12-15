import {api} from "./api";
export default {
 async fetch(request:Request,env:{DB:D1Database,ASSETS:Fetcher}){
    if(new URL(request.url).pathname.startsWith("/api/"))return api(request,env.DB);
    return env.ASSETS.fetch(request);
 }
} satisfies ExportedHandler<{DB:D1Database,ASSETS:Fetcher}>;
