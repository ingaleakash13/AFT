import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TitleCasePipe } from '@angular/common';
import { ApiService, DocumentInfo } from '../../services/api';

@Component({
  selector: 'app-upload',
  imports: [CommonModule, FormsModule, RouterLink, TitleCasePipe, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule, MatProgressBarModule, MatSnackBarModule, MatTooltipModule],
  templateUrl: './upload.html',
  styleUrl: './upload.scss',
})
export class Upload implements OnInit {
  selectedFile: File | null = null;
  title = '';
  department = 'general';
  version = '1.0';
  tags = '';
  uploading = signal(false);
  loadingDocs = signal(false);
  documents = signal<DocumentInfo[]>([]);
  confirmDelete: string | null = null;
  confirmClearAll = false;

  departments = ['general', 'hr', 'it', 'finance', 'operations', 'sales', 'engineering'];

  readonly EXT_ICONS: Record<string, string> = {
    pdf: 'picture_as_pdf', docx: 'article', doc: 'article',
    xlsx: 'table_chart', xls: 'table_chart', csv: 'table_rows', txt: 'text_snippet',
  };

  constructor(private api: ApiService, private snack: MatSnackBar) {}

  ngOnInit() { this.loadDocuments(); }

  loadDocuments() {
    this.loadingDocs.set(true);
    this.api.listDocuments().subscribe({
      next: docs => { this.documents.set(docs); this.loadingDocs.set(false); },
      error: () => this.loadingDocs.set(false),
    });
  }

  onFileSelect(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.selectedFile = input.files[0];
      if (!this.title) this.title = this.selectedFile.name.replace(/\.[^.]+$/, '');
    }
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file) { this.selectedFile = file; if (!this.title) this.title = file.name.replace(/\.[^.]+$/, ''); }
  }

  submit() {
    if (!this.selectedFile || !this.title) return;
    this.uploading.set(true);
    this.api.uploadDocument(this.selectedFile, this.title, this.department, this.version, this.tags).subscribe({
      next: () => {
        this.snack.open('Document uploaded and indexed!', 'OK', { duration: 4000 });
        this.selectedFile = null; this.title = ''; this.tags = ''; this.version = '1.0';
        this.uploading.set(false);
        this.loadDocuments();
      },
      error: () => {
        this.snack.open('Upload failed. Please try again.', 'OK', { duration: 4000 });
        this.uploading.set(false);
      },
    });
  }

  viewDocument(doc: DocumentInfo) {
    window.open(this.api.getDocumentUrl(doc.department, doc.filename), '_blank');
  }

  askDelete(filename: string) { this.confirmDelete = filename; }
  cancelDelete() { this.confirmDelete = null; }

  confirmDeleteDoc(doc: DocumentInfo) {
    this.confirmDelete = null;
    this.api.deleteDocument(doc.filename, doc.department).subscribe({
      next: () => {
        this.snack.open(`"${doc.title}" deleted.`, 'OK', { duration: 3000 });
        this.loadDocuments();
      },
      error: () => this.snack.open('Delete failed.', 'OK', { duration: 3000 }),
    });
  }

  clearAll() {
    this.confirmClearAll = false;
    this.api.clearAllDocuments().subscribe({
      next: () => {
        this.snack.open('All documents removed from knowledge base.', 'OK', { duration: 4000 });
        this.documents.set([]);
      },
      error: () => this.snack.open('Clear all failed.', 'OK', { duration: 3000 }),
    });
  }

  extIcon(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';
    return this.EXT_ICONS[ext] ?? 'insert_drive_file';
  }

  extLabel(filename: string): string {
    return (filename.split('.').pop() ?? '').toUpperCase();
  }
}
