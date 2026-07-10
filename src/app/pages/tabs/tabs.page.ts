import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { home, homeOutline, walletOutline, qrCodeOutline, statsChartOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class TabsPage {
  constructor() {
    addIcons({
      home,
      homeOutline,
      walletOutline,
      qrCodeOutline,
      statsChartOutline
    });
  }
}
