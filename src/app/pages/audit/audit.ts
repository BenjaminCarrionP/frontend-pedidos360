import { DatePipe, KeyValuePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { forkJoin, timer } from 'rxjs';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuditEntry, AuditSummary } from '../../core/models';

/**
 * Auditoría: cada evento de negocio que pasó por Kafka (quién hizo qué y cuándo) y los eventos rechazados que
 * terminaron en un Dead Letter Topic. Los datos los registra ms-pedidos360-audit, un consumer group distinto
 * al de reportería que lee los mismos tópicos.
 */
@Component({
  selector: 'app-audit',
  imports: [FormsModule, DatePipe, KeyValuePipe],
  templateUrl: './audit.html',
})
export class AuditPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly entries = signal<AuditEntry[]>([]);
  protected readonly summary = signal<AuditSummary | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly expanded = signal<number | null>(null);

  protected entity = '';
  protected entityId = '';
  protected actor = '';
  protected outcome = '';
  protected autoRefresh = true;

  ngOnInit(): void {
    timer(0, 5000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.autoRefresh) this.load();
      });
  }

  protected load(): void {
    forkJoin({
      entries: this.api.audit({
        entity: this.entity,
        entityId: this.entityId.trim(),
        actor: this.actor.trim(),
        outcome: this.outcome,
        limit: 100,
      }),
      summary: this.api.auditSummary(),
    }).subscribe({
      next: ({ entries, summary }) => {
        this.entries.set(entries);
        this.summary.set(summary);
        this.error.set(null);
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  protected clear(): void {
    this.entity = '';
    this.entityId = '';
    this.actor = '';
    this.outcome = '';
    this.load();
  }

  protected toggle(id: number): void {
    this.expanded.update((current) => (current === id ? null : id));
  }

  protected pretty(payload: string | null): string {
    if (!payload) return '(sin contenido: tombstone)';
    try {
      return JSON.stringify(JSON.parse(payload), null, 2);
    } catch {
      return payload;
    }
  }
}
