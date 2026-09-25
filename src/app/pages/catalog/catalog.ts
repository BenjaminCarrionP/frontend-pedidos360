import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NotifyService } from '../../core/notify.service';
import { Product, ProductInput } from '../../core/models';

const LOW_STOCK = 5;

function emptyForm(): ProductInput {
  return { sku: '', name: '', description: '', price: 0, stock: 0, active: true };
}

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
})
export class CatalogPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  protected readonly auth = inject(AuthService);

  protected readonly products = signal<Product[]>([]);
  protected readonly isAdmin = computed(() => this.auth.hasAnyRole('ADMINISTRADOR'));
  protected readonly lowStock = LOW_STOCK;

  /** Formulario de producto (solo Administrador). editingId = null → creación. */
  protected readonly formOpen = signal(false);
  protected editingId: number | null = null;
  protected form: ProductInput = emptyForm();

  protected deltas: Record<number, number> = {};

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.products(false).subscribe({
      next: (p) => this.products.set(p),
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.form = emptyForm();
    this.formOpen.set(true);
  }

  openEdit(p: Product): void {
    this.editingId = p.id;
    this.form = { sku: p.sku, name: p.name, description: p.description ?? '', price: p.price, stock: p.stock, active: p.active };
    this.formOpen.set(true);
  }

  save(): void {
    const request = this.editingId === null
      ? this.api.createProduct(this.form)
      : this.api.updateProduct(this.editingId, this.form);
    request.subscribe({
      next: (p) => {
        this.notify.ok(`Producto ${p.sku} guardado`);
        this.formOpen.set(false);
        this.load();
      },
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  remove(p: Product): void {
    if (!confirm(`¿Eliminar ${p.name}?`)) return;
    this.api.deleteProduct(p.id).subscribe({
      next: () => {
        this.notify.ok(`Producto ${p.sku} eliminado`);
        this.load();
      },
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  adjust(p: Product, sign: 1 | -1): void {
    const amount = Math.abs(Number(this.deltas[p.id] || 1));
    this.api.adjustStock(p.id, sign * amount).subscribe({
      next: (updated) => {
        this.notify.ok(`Stock de ${updated.name}: ${p.stock} → ${updated.stock}`);
        this.load();
      },
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }
}
