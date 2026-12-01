import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, filter, switchMap, timer } from 'rxjs';
import { ApiService, errorMessage } from '../../core/api.service';
import { ORDER_STATUSES, STATUS_LABEL, StreamMetrics } from '../../core/models';

/** Cada cuánto se consultan las métricas (el BFF y el API Gateway no mantienen conexiones abiertas). */
const REFRESH_MS = 3000;

/**
 * Reportería en tiempo real: muestra las métricas que ms-pedidos360-reporting calcula a partir de los eventos
 * de Kafka. Al crear o cambiar un pedido (o ajustar stock) en otra pestaña, los números cambian aquí en
 * segundos, sin recargar: el flujo es orders/catalog → Kafka → reporting → esta vista.
 */
@Component({
  selector: 'app-realtime',
  imports: [CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './realtime.html',
  styleUrl: './realtime.scss',
})
export class RealtimePage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly statuses = ORDER_STATUSES;
  protected readonly label = STATUS_LABEL;

  protected readonly data = signal<StreamMetrics | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly paused = signal(false);
  protected readonly updatedAt = signal<Date | null>(null);
  /** Se marca un instante cuando llega un evento nuevo, para resaltar los números que cambiaron. */
  protected readonly pulse = signal(false);

  protected readonly maxPerMinute = computed(() => {
    const d = this.data();
    return Math.max(1, ...(d?.stream.perMinute.map((m) => m.orders + m.inventory) ?? [1]));
  });

  ngOnInit(): void {
    timer(0, REFRESH_MS)
      .pipe(
        filter(() => !this.paused()),
        switchMap(() =>
          this.api.streamMetrics().pipe(
            catchError((e) => {
              this.error.set(errorMessage(e));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((d) => {
        const previous = this.data();
        if (previous && previous.stream.lastEventAt !== d.stream.lastEventAt) {
          this.pulse.set(true);
          setTimeout(() => this.pulse.set(false), 1200);
        }
        this.data.set(d);
        this.error.set(null);
        this.updatedAt.set(new Date());
      });
  }

  protected toggle(): void {
    this.paused.update((p) => !p);
  }

  protected barHeight(orders: number, inventory: number): number {
    return Math.round(((orders + inventory) / this.maxPerMinute()) * 100);
  }

  protected shortTopic(topic: string): string {
    return topic.replace('pedidos360.', '');
  }
}
