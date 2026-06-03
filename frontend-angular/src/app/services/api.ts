import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface VoiceEntry {
  id: string;
  label: string;
  type: 'system' | 'cloned';
  reference_audio: string | null;
}

export interface QueryResponse {
  answer: string;
  sources: { title: string; department: string; filename: string; score: number }[];
  confidence: number;
}

export interface DocumentInfo {
  filename: string;
  title: string;
  department: string;
  version: string;
  tags: string;
  file_path: string;
  uploaded_by: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  query(question: string, department?: string) {
    return this.http.post<QueryResponse>(`${this.api}/query/general`, { question, department });
  }

  uploadDocument(file: File, title: string, department: string, version = '1.0', tags = '') {
    const form = new FormData();
    form.append('file', file);
    form.append('title', title);
    form.append('department', department);
    form.append('version', version);
    form.append('tags', tags);
    return this.http.post<{ message: string; filename: string }>(`${this.api}/documents/upload`, form);
  }

  listDocuments() {
    return this.http.get<DocumentInfo[]>(`${this.api}/documents/`);
  }

  deleteDocument(filename: string, department: string) {
    return this.http.delete<{ message: string }>(`${this.api}/documents/${encodeURIComponent(filename)}`, { params: { department } });
  }

  getDocumentUrl(department: string, filename: string): string {
    return `${this.api}/documents/file/${encodeURIComponent(department)}/${encodeURIComponent(filename)}`;
  }

  clearAllDocuments() {
    return this.http.delete<{ message: string }>(`${this.api}/documents/all`);
  }

  listVoices() {
    return this.http.get<VoiceEntry[]>(`${this.api}/voice/voices`);
  }

  cloneVoice(name: string, audioBlob: Blob) {
    const form = new FormData();
    form.append('name', name);
    form.append('audio', audioBlob, 'reference.wav');
    return this.http.post<VoiceEntry>(`${this.api}/voice/clone`, form);
  }

  deleteVoice(id: string) {
    return this.http.delete<{ ok: boolean }>(`${this.api}/voice/clone/${id}`);
  }

  ttsLocal(text: string, voiceId: string, languageCode: string) {
    return this.http.post(
      `${this.api}/voice/tts-local`,
      { text, voice_id: voiceId, language_code: languageCode },
      { responseType: 'arraybuffer' },
    );
  }
}
