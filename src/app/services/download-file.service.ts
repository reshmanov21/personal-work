import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root',
})
export class DownloadFileService{
    constructor(private httpClient:HttpClient) {}
        
    downloadFile(transcriptUrl:string){

        return this.httpClient.get(transcriptUrl, {observe:'response', responseType: 'blob'});
    }
}