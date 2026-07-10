import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { home, homeOutline, walletOutline, flagOutline, statsChartOutline } from 'ionicons/icons';

@Component({
  selector: 'app-ahorro-tabs',
  templateUrl: './ahorro-tabs.page.html',
  styleUrls: ['./ahorro-tabs.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class AhorroTabsPage {
  constructor() {
    addIcons({
      home,
      homeOutline,
      walletOutline,
      flagOutline,
      statsChartOutline
    });
  }
}
