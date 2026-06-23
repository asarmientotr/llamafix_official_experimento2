import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Vivienda { id: number; tipo: string; distrito: string; }
interface Opcion { valor: string; etiqueta: string; }

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="frame">

      <!-- ====================== PANTALLA 1 ====================== -->
      <div class="screen" *ngIf="pantalla() === 1">
        <div class="topbar">
          <span class="step">Paso 1 de 3</span>
          <span class="title">¿En qué vivienda necesitas el servicio?</span>
        </div>

        <div class="opt-card"
             *ngFor="let v of viviendas"
             [class.selected]="vivienda()?.id === v.id"
             (click)="vivienda.set(v)">
          <div class="radio" [class.on]="vivienda()?.id === v.id"></div>
          <div class="opt-text">
            <span class="opt-main">{{ v.tipo }}</span>
            <span class="opt-sub">{{ v.distrito }}</span>
          </div>
        </div>

        <button class="btn-solid" [disabled]="!vivienda()" (click)="pantalla.set(2)">
          Continuar
        </button>
      </div>

      <!-- ====================== PANTALLA 2 ====================== -->
      <div class="screen" *ngIf="pantalla() === 2">
        <div class="topbar">
          <button class="back" (click)="pantalla.set(1)">‹ Volver</button>
          <span class="title">Publicar solicitud</span>
        </div>

        <!-- Categoría -->
        <label class="field-label">Categoría</label>
        <div class="chips">
          <button class="chip"
                  *ngFor="let c of categorias"
                  [class.on]="categoria() === c"
                  (click)="categoria.set(c)">{{ c }}</button>
        </div>

        <!-- Descripción -->
        <label class="field-label">Descripción del trabajo</label>
        <textarea class="input area"
                  rows="3"
                  placeholder="Describe lo que necesitas…"
                  [value]="descripcion()"
                  (input)="descripcion.set($any($event.target).value)"></textarea>

        <!-- Urgencia -->
        <label class="field-label destacado">¿Cuándo necesitas el servicio?</label>
        <div class="urgencia-list">
          <div class="urg-opt"
               *ngFor="let u of urgencias"
               [class.selected]="urgencia() === u.valor"
               (click)="urgencia.set(u.valor)">
            <div class="radio" [class.on]="urgencia() === u.valor"></div>
            <span class="urg-label">{{ u.etiqueta }}</span>
          </div>
        </div>

        <!-- Aviso urgente -->
        <div class="aviso" *ngIf="urgencia() === 'ahora'">
          Los técnicos cercanos verán esta solicitud con prioridad.
        </div>

        <!-- Campos de programado -->
        <div class="prog-fields" *ngIf="urgencia() === 'programado'">
          <div class="prog-col">
            <label class="field-label">Fecha requerida</label>
            <input class="input" type="date"
                   [value]="fecha()"
                   (input)="fecha.set($any($event.target).value)">
          </div>
          <div class="prog-col">
            <label class="field-label">Hora requerida</label>
            <input class="input" type="time"
                   [value]="hora()"
                   (input)="hora.set($any($event.target).value)">
          </div>
        </div>

        <!-- Precio -->
        <label class="field-label">Precio base propuesto</label>
        <div class="precio-wrap">
          <span class="precio-sign">S/</span>
          <input class="input precio" type="number" inputmode="numeric"
                 [value]="precio()"
                 (input)="precio.set($any($event.target).value)">
        </div>

        <button class="btn-solid" [disabled]="!puedePublicar()" (click)="publicar()">
          Publicar solicitud
        </button>
      </div>

      <!-- ====================== PANTALLA 3 ====================== -->
      <div class="screen" *ngIf="pantalla() === 3">
        <div class="topbar">
          <span class="step">Paso 3 de 3</span>
          <span class="title">Solicitud publicada</span>
        </div>

        <div class="summary">
          <div class="sum-row">
            <span class="s-lbl">Vivienda</span>
            <span class="s-val">{{ vivienda()?.tipo }} - {{ vivienda()?.distrito }}</span>
          </div>
          <div class="divider"></div>
          <div class="sum-row">
            <span class="s-lbl">Categoría</span>
            <span class="s-val">{{ categoria() }}</span>
          </div>
          <div class="divider"></div>
          <div class="sum-row">
            <span class="s-lbl">Descripción</span>
            <span class="s-val">{{ descripcion() }}</span>
          </div>
          <div class="divider"></div>
          <div class="sum-row">
            <span class="s-lbl">Urgencia</span>
            <span class="s-val urg-badge">{{ etiquetaUrgencia() }}</span>
          </div>
          <div class="divider" *ngIf="urgencia() === 'programado'"></div>
          <div class="sum-row" *ngIf="urgencia() === 'programado'">
            <span class="s-lbl">Programado para</span>
            <span class="s-val">{{ fecha() || '—' }} {{ hora() }}</span>
          </div>
          <div class="divider"></div>
          <div class="sum-row">
            <span class="s-lbl">Precio base</span>
            <span class="s-val">S/{{ precio() }}</span>
          </div>
        </div>

        <div class="notice">
          Los técnicos interesados enviarán propuestas para este trabajo.
        </div>

        <button class="btn-solid" (click)="pantalla.set(4)">Finalizar</button>
      </div>

      <!-- ====================== FIN ====================== -->
      <div class="screen end" *ngIf="pantalla() === 4">
        <div class="check">✓</div>
        <div class="end-title">Solicitud finalizada</div>
        <div class="end-sub">Fin del prototipo de validación.</div>
        <button class="btn-outline" (click)="reiniciar()">Reiniciar</button>
      </div>

    </div>
  `,
  styles: [`
    :host {
      display: flex; justify-content: center;
      background: #e9e9e9; min-height: 100vh;
      font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
      color: #1f1f1f;
    }
    .frame {
      width: 100%; max-width: 390px; background: #fafafa;
      min-height: 100vh; box-shadow: 0 0 0 1px #d8d8d8;
    }
    .screen { padding: 16px 16px 40px; }

    .topbar {
      display: flex; flex-direction: column; gap: 2px;
      padding-bottom: 14px; margin-bottom: 18px;
      border-bottom: 1px solid #dcdcdc;
    }
    .step { font-size: 11px; color: #8a8a8a; letter-spacing: .04em; text-transform: uppercase; }
    .title { font-size: 17px; font-weight: 600; line-height: 1.3; }
    .back { background: none; border: none; padding: 0 0 4px; font-size: 13px; color: #555; cursor: pointer; text-align: left; }

    .opt-card {
      display: flex; align-items: center; gap: 12px;
      border: 1px solid #d8d8d8; border-radius: 10px; background: #fff;
      padding: 16px 14px; margin-bottom: 12px; cursor: pointer;
    }
    .opt-card.selected { border-color: #2b2b2b; background: #f4f4f4; }
    .opt-text { display: flex; flex-direction: column; gap: 2px; }
    .opt-main { font-size: 15px; font-weight: 600; }
    .opt-sub { font-size: 13px; color: #777; }

    .radio {
      width: 20px; height: 20px; border-radius: 50%;
      border: 2px solid #b0b0b0; flex-shrink: 0; position: relative;
    }
    .radio.on { border-color: #2b2b2b; }
    .radio.on::after {
      content: ''; position: absolute; inset: 3px;
      border-radius: 50%; background: #2b2b2b;
    }

    .field-label { display: block; font-size: 12px; font-weight: 600; color: #555; margin: 16px 0 8px; }
    .field-label.destacado { font-size: 14px; color: #1f1f1f; margin-top: 22px; }

    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip {
      border: 1px solid #c8c8c8; background: #fff; border-radius: 20px;
      padding: 8px 14px; font-size: 13px; cursor: pointer; color: #444;
    }
    .chip.on { background: #2b2b2b; color: #fff; border-color: #2b2b2b; }

    .input {
      width: 100%; box-sizing: border-box;
      border: 1px solid #c8c8c8; border-radius: 8px;
      padding: 11px 12px; font-size: 14px; background: #fff; color: #1f1f1f;
      font-family: inherit;
    }
    .area { resize: vertical; }
    .input:focus { outline: none; border-color: #2b2b2b; }

    .urgencia-list { display: flex; flex-direction: column; gap: 8px; }
    .urg-opt {
      display: flex; align-items: center; gap: 12px;
      border: 1px solid #d8d8d8; border-radius: 8px; background: #fff;
      padding: 13px 14px; cursor: pointer;
    }
    .urg-opt.selected { border-color: #2b2b2b; background: #f4f4f4; }
    .urg-label { font-size: 14px; }

    .aviso {
      background: #ececec; border: 1px solid #cfcfcf; border-radius: 8px;
      padding: 11px 12px; font-size: 12.5px; color: #444; line-height: 1.4;
      margin-top: 10px;
    }

    .prog-fields { display: flex; gap: 10px; margin-top: 4px; }
    .prog-col { flex: 1; }
    .prog-col .field-label { margin-top: 12px; }

    .precio-wrap { position: relative; display: flex; align-items: center; }
    .precio-sign {
      position: absolute; left: 12px; font-size: 14px; color: #777; font-weight: 600;
    }
    .precio { padding-left: 32px; }

    .btn-solid {
      width: 100%; padding: 14px; border: none;
      background: #2b2b2b; color: #fff; border-radius: 8px;
      font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 24px;
    }
    .btn-solid:disabled { background: #c4c4c4; cursor: not-allowed; }
    .btn-solid:not(:disabled):active { background: #000; }
    .btn-outline {
      width: 100%; padding: 12px; border: 1px solid #9a9a9a; background: #fff;
      border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; color: #1f1f1f;
    }

    .summary {
      border: 1px solid #d8d8d8; border-radius: 10px; background: #fff;
      padding: 4px 14px; margin-bottom: 16px;
    }
    .sum-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; padding: 13px 0; }
    .s-lbl { font-size: 13px; color: #7a7a7a; flex-shrink: 0; }
    .s-val { font-size: 14px; font-weight: 600; text-align: right; }
    .urg-badge {
      border: 1px solid #9a9a9a; border-radius: 5px; padding: 2px 8px; font-size: 12.5px;
    }
    .divider { height: 1px; background: #ececec; }

    .notice {
      background: #f0f0f0; border: 1px solid #dcdcdc; border-radius: 8px;
      padding: 13px; font-size: 13px; color: #555; line-height: 1.4;
      margin-bottom: 18px; text-align: center;
    }

    .end { text-align: center; padding-top: 80px; }
    .check {
      width: 64px; height: 64px; border-radius: 50%;
      background: #2b2b2b; color: #fff; font-size: 30px;
      display: flex; align-items: center; justify-content: center; margin: 0 auto 18px;
    }
    .end-title { font-size: 18px; font-weight: 600; }
    .end-sub { font-size: 13px; color: #8a8a8a; margin: 6px 0 24px; }
  `]
})
export class AppComponent {
  pantalla = signal(1);

  viviendas: Vivienda[] = [
    { id: 1, tipo: 'Departamento', distrito: 'San Miguel' },
    { id: 2, tipo: 'Casa', distrito: 'Pueblo Libre' }
  ];

  categorias = ['Gasfitería', 'Carpintería', 'Electricidad', 'Limpieza'];

  urgencias: Opcion[] = [
    { valor: 'ahora', etiqueta: 'Ahora mismo (Urgente)' },
    { valor: 'hoy', etiqueta: 'Hoy' },
    { valor: 'semana', etiqueta: 'Esta semana' },
    { valor: 'programado', etiqueta: 'Programado' }
  ];

  vivienda = signal<Vivienda | null>(null);
  categoria = signal<string>('');
  descripcion = signal<string>('');
  urgencia = signal<string>('');
  fecha = signal<string>('');
  hora = signal<string>('');
  precio = signal<string>('');

  puedePublicar = computed(() =>
    !!this.categoria() && !!this.descripcion().trim() && !!this.urgencia() && !!this.precio()
  );

  etiquetaUrgencia = computed(() => {
    const u = this.urgencias.find(x => x.valor === this.urgencia());
    return u ? u.etiqueta : '';
  });

  publicar() {
    if (this.puedePublicar()) this.pantalla.set(3);
  }

  reiniciar() {
    this.vivienda.set(null);
    this.categoria.set('');
    this.descripcion.set('');
    this.urgencia.set('');
    this.fecha.set('');
    this.hora.set('');
    this.precio.set('');
    this.pantalla.set(1);
  }
}
