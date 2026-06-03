import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-background-scene',
  imports: [CommonModule],
  templateUrl: './background-scene.html',
  styleUrl: './background-scene.scss',
})
export class BackgroundScene {
  @Input() scene = 'default';

  confetti = Array.from({ length: 24 }, (_, i) => i);
  matrixCols = Array.from({ length: 12 }, (_, i) => i);
  dustParts = Array.from({ length: 8 }, (_, i) => i);
}
