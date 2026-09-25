import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { NotifyService } from './core/notify.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly notify = inject(NotifyService);

  protected readonly roleLabel: Record<string, string> = {
    ADMINISTRADOR: 'Administrador',
    OPERADOR: 'Operador',
    CLIENTE: 'Cliente',
  };

  ngOnInit(): void {
    this.auth.init();
  }
}
