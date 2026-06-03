import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

interface HistoryItem { question: string; answer: string; time: string; }

@Component({
  selector: 'app-history',
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class History implements OnInit {
  items = signal<HistoryItem[]>([]);

  ngOnInit() {
    this.items.set(JSON.parse(localStorage.getItem('queryHistory') || '[]'));
  }

  clear() {
    localStorage.removeItem('queryHistory');
    this.items.set([]);
  }
}
