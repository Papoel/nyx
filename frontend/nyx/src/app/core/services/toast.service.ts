import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  id: number;
  type: 'success' | 'danger';
  message: string;
  visible: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts$ = new BehaviorSubject<Toast[]>([]);
  private toastIdCounter = 0;

  getToasts(): Observable<Toast[]> {
    return this.toasts$.asObservable();
  }

  showSuccess(message: string, duration: number = 3000): void {
    this.addToast('success', message, duration);
  }

  showDanger(message: string, duration: number = 4000): void {
    this.addToast('danger', message, duration);
  }

  private addToast(type: 'success' | 'danger', message: string, duration: number): void {
    const id = ++this.toastIdCounter;
    const toast: Toast = { id, type, message, visible: true };
    
    const currentToasts = this.toasts$.value;
    this.toasts$.next([...currentToasts, toast]);

    // Auto-dismiss après la durée spécifiée
    setTimeout(() => {
      this.dismissToast(id);
    }, duration);
  }

  dismissToast(id: number): void {
    const currentToasts = this.toasts$.value;
    const updatedToasts = currentToasts.filter(toast => toast.id !== id);
    this.toasts$.next(updatedToasts);
  }
}
