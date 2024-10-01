import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
  name: "jsonKeyToName",
})
export class JsonKeyToNamePipe implements PipeTransform {
  transform(value: string): string {
    const name = value.split("_").join(" ");
    return name[0].toUpperCase() + name.slice(1);
  }
}
