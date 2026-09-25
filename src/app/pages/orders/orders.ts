import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NotifyService } from '../../core/notify.service';
import { Order, ORDER_STATUSES, OrderStatus, Product, STATUS_LABEL } from '../../core/models';

interface DraftLine {
  productId: number;
  quantity: number;
}

@Component({
  selector: 'app-orders',
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
})
export class OrdersPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  protected readonly auth = inject(AuthService);

  protected readonly statuses = ORDER_STATUSES;
  protected readonly label = STATUS_LABEL;

  protected readonly orders = signal<Order[]>([]);
  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(false);
  protected readonly expanded = signal<number | null>(null);

  protected filter: OrderStatus | '' = '';

  // Formulario de nuevo pedido
  protected readonly lines = signal<DraftLine[]>([]);
  protected newProductId: number | null = null;
  protected newQuantity = 1;
  protected notes = '';
  protected readonly draftTotal = computed(() =>
    this.lines().reduce((sum, l) => sum + (this.productById(l.productId)?.price ?? 0) * l.quantity, 0),
  );

  // Selección de estado manual (Operador/Admin), para probar también transiciones inválidas.
  protected manualStatus: Record<number, OrderStatus> = {};

  ngOnInit(): void {
    this.load();
    this.api.products(true).subscribe({
      next: (p) => this.products.set(p),
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  load(): void {
    this.loading.set(true);
    this.api.orders(this.filter).subscribe({
      next: (o) => {
        this.orders.set(o);
        this.loading.set(false);
      },
      error: (e) => {
        this.loading.set(false);
        this.notify.error(errorMessage(e));
      },
    });
  }

  productById(id: number): Product | undefined {
    return this.products().find((p) => p.id === id);
  }

  addLine(): void {
    if (!this.newProductId || this.newQuantity < 1) return;
    const id = Number(this.newProductId);
    this.lines.update((lines) => {
      const existing = lines.find((l) => l.productId === id);
      return existing
        ? lines.map((l) => (l.productId === id ? { ...l, quantity: l.quantity + this.newQuantity } : l))
        : [...lines, { productId: id, quantity: this.newQuantity }];
    });
    this.newProductId = null;
    this.newQuantity = 1;
  }

  removeLine(productId: number): void {
    this.lines.update((lines) => lines.filter((l) => l.productId !== productId));
  }

  submitOrder(): void {
    this.api.createOrder({ notes: this.notes || undefined, items: this.lines() }).subscribe({
      next: (o) => {
        this.notify.ok(`Pedido #${o.id} creado (${this.label[o.status]})`);
        this.lines.set([]);
        this.notes = '';
        this.load();
      },
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  changeStatus(order: Order, status: OrderStatus | undefined): void {
    if (!status) return;
    this.api.changeStatus(order.id, status).subscribe({
      next: (o) => {
        this.notify.ok(`Pedido #${o.id}: ${this.label[order.status]} → ${this.label[o.status]}`);
        delete this.manualStatus[order.id];
        this.load();
      },
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  deleteOrder(order: Order): void {
    if (!confirm(`¿Eliminar el pedido #${order.id}?`)) return;
    this.api.deleteOrder(order.id).subscribe({
      next: () => {
        this.notify.ok(`Pedido #${order.id} eliminado`);
        this.load();
      },
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  toggle(id: number): void {
    this.expanded.update((current) => (current === id ? null : id));
  }

  itemsSummary(order: Order): string {
    return order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ');
  }
}
