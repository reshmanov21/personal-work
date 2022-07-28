import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {Component, Inject} from '@angular/core';

@Component({
  selector: 'app-client-picker-dialog',
  templateUrl: 'client-picker.component.html',
  styleUrls: ['./client-picker.component.scss'],
})
export class ClientPickerComponent {
  constructor(public dialogRef: MatDialogRef<ClientPickerComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}

  public selectClient(clientId: string) {
    console.log(clientId);
  }
}
