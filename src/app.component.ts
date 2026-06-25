import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Vivienda { id: number; tipo: string; distrito: string; }
interface Opcion { valor: string; etiqueta: string; }
interface Tarea {
  categoria: string;
  descripcion: string;
  urgencia: string;
  urgenciaLabel: string;
  fecha: string;
  hora: string;
  fotos: number;
}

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

      <!-- ====================== PANTALLA 2 — Carrito de tareas ====================== -->
      <div class="screen" *ngIf="pantalla() === 2">
        <div class="topbar">
          <button class="back" (click)="pantalla.set(1)">‹ Volver</button>
          <span class="title">¿Qué necesitas resolver?</span>
        </div>

        <!-- Lista de tareas ya agregadas -->
        <div class="cart" *ngIf="tareas().length > 0">
          <div class="cart-label">Tareas agregadas ({{ tareas().length }})</div>
          <div class="cart-item" *ngFor="let t of tareas(); let i = index">
            <div class="ci-body">
              <div class="ci-top">
                <span class="ci-cat">{{ t.categoria }}</span>
                <span class="ci-urg">{{ t.urgenciaLabel }}</span>
              </div>
              <div class="ci-desc">{{ t.descripcion }}</div>
              <div class="ci-fotos" *ngIf="t.fotos > 0">{{ t.fotos }} foto(s) adjunta(s)</div>
            </div>
            <button class="ci-del" (click)="quitarTarea(i)" aria-label="Quitar">✕</button>
          </div>
        </div>

        <!-- Formulario para agregar una tarea -->
        <div class="form-box">
          <div class="form-title">{{ tareas().length > 0 ? 'Agregar otra tarea' : 'Agregar una tarea' }}</div>

          <label class="field-label">Categoría</label>
          <div class="chips">
            <button class="chip"
                    *ngFor="let c of categorias"
                    [class.on]="fCategoria() === c"
                    (click)="fCategoria.set(c)">{{ c }}</button>
          </div>

          <label class="field-label">Descripción del trabajo</label>
          <textarea class="input area" rows="2"
                    placeholder="Describe lo que necesitas…"
                    [value]="fDescripcion()"
                    (input)="fDescripcion.set($any($event.target).value)"></textarea>

          <!-- Fotos del problema -->
          <label class="field-label">Fotos del problema</label>
          <div class="photo-row">
            <div class="photo-thumb" *ngFor="let p of [].constructor(fFotos()); let i = index">
              <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
                <rect width="100" height="100" fill="#e6e6e6"/>
                <circle cx="35" cy="38" r="9" fill="#c2c2c2"/>
                <path d="M12 82 L42 52 L60 70 L74 58 L88 82 Z" fill="#cccccc"/>
              </svg>
            </div>
            <button class="photo-add" (click)="agregarFoto()" *ngIf="fFotos() < 4">
              <span>+</span><span class="pa-lbl">Agregar</span>
            </button>
          </div>
          <div class="photo-hint">Sube fotos del mueble, la habitación o el estado actual para que el técnico evalúe mejor.</div>

          <label class="field-label destacado">¿Cuándo necesitas esta tarea?</label>
          <div class="urgencia-list">
            <div class="urg-opt"
                 *ngFor="let u of urgencias"
                 [class.selected]="fUrgencia() === u.valor"
                 (click)="fUrgencia.set(u.valor)">
              <div class="radio" [class.on]="fUrgencia() === u.valor"></div>
              <span class="urg-label">{{ u.etiqueta }}</span>
            </div>
          </div>

          <div class="aviso" *ngIf="fUrgencia() === 'ahora'">
            Los técnicos cercanos verán esta tarea con prioridad.
          </div>

          <div class="prog-fields" *ngIf="fUrgencia() === 'programado'">
            <div class="prog-col">
              <label class="field-label">Fecha</label>
              <input class="input" type="date"
                     [value]="fFecha()" (input)="fFecha.set($any($event.target).value)">
            </div>
            <div class="prog-col">
              <label class="field-label">Hora</label>
              <input class="input" type="time"
                     [value]="fHora()" (input)="fHora.set($any($event.target).value)">
            </div>
          </div>

          <button class="btn-add" [disabled]="!puedeAgregar()" (click)="agregarTarea()">
            + Agregar a la lista
          </button>
        </div>

        <button class="btn-solid" [disabled]="tareas().length === 0" (click)="publicar()">
          Publicar {{ tareas().length > 0 ? tareas().length : '' }}
          {{ tareas().length === 1 ? 'solicitud' : 'solicitudes' }}
        </button>
      </div>

      <!-- ====================== PANTALLA 3 — Resumen ====================== -->
      <div class="screen" *ngIf="pantalla() === 3">
        <div class="topbar">
          <span class="step">Paso 3 de 3</span>
          <span class="title">Solicitudes publicadas</span>
        </div>

        <div class="sum-head">
          <span class="s-lbl">Vivienda</span>
          <span class="s-val">{{ vivienda()?.tipo }} - {{ vivienda()?.distrito }}</span>
        </div>

        <div class="pub-item" *ngFor="let t of tareas()">
          <div class="pub-top">
            <span class="pub-cat">{{ t.categoria }}</span>
            <span class="pub-urg">{{ t.urgenciaLabel }}</span>
          </div>
          <div class="pub-desc">{{ t.descripcion }}</div>
          <div class="pub-foot">
            <span *ngIf="t.fotos > 0">{{ t.fotos }} foto(s)</span>
            <span *ngIf="t.urgencia === 'programado' && t.fecha">{{ t.fecha }} {{ t.hora }}</span>
          </div>
        </div>

        <div class="notice">
          Los técnicos interesados enviarán propuestas para cada tarea.
        </div>

        <button class="btn-solid" (click)="pantalla.set(4)">Finalizar</button>
      </div>

      <!-- ====================== FIN ====================== -->
      <div class="screen end" *ngIf="pantalla() === 4">
        <div class="check">✓</div>
        <div class="end-title">Solicitudes finalizadas</div>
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
      content: ''; position: absolute; inset: 3px; border-radius: 50%; background: #2b2b2b;
    }

    /* Carrito */
    .cart { margin-bottom: 18px; }
    .cart-label { font-size: 12px; font-weight: 600; color: #555; margin-bottom: 10px; }
    .cart-item {
      display: flex; align-items: flex-start; gap: 10px;
      border: 1px solid #d2d2d2; border-radius: 10px; background: #fff;
      padding: 12px; margin-bottom: 10px;
    }
    .ci-body { flex: 1; min-width: 0; }
    .ci-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap; }
    .ci-cat { font-size: 13px; font-weight: 700; }
    .ci-urg {
      font-size: 10.5px; color: #444; border: 1px solid #b8b8b8;
      border-radius: 4px; padding: 1px 6px;
    }
    .ci-desc { font-size: 12.5px; color: #555; line-height: 1.35; }
    .ci-fotos { font-size: 11px; color: #8a8a8a; margin-top: 4px; }
    .ci-del { background: none; border: none; color: #999; font-size: 15px; cursor: pointer; padding: 2px 4px; flex-shrink: 0; }
    .ci-del:active { color: #1f1f1f; }

    /* Formulario */
    .form-box {
      border: 1px solid #d8d8d8; border-radius: 12px; background: #fff;
      padding: 14px 14px 16px; margin-bottom: 18px;
    }
    .form-title { font-size: 14px; font-weight: 700; margin-bottom: 6px; }

    .field-label { display: block; font-size: 12px; font-weight: 600; color: #555; margin: 14px 0 8px; }
    .field-label.destacado { font-size: 13.5px; color: #1f1f1f; margin-top: 18px; }

    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip {
      border: 1px solid #c8c8c8; background: #fff; border-radius: 20px;
      padding: 8px 14px; font-size: 13px; cursor: pointer; color: #444;
    }
    .chip.on { background: #2b2b2b; color: #fff; border-color: #2b2b2b; }

    .input {
      width: 100%; box-sizing: border-box;
      border: 1px solid #c8c8c8; border-radius: 8px;
      padding: 11px 12px; font-size: 14px; background: #fff; color: #1f1f1f; font-family: inherit;
    }
    .area { resize: vertical; }
    .input:focus { outline: none; border-color: #2b2b2b; }

    /* Fotos */
    .photo-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .photo-thumb { width: 64px; height: 64px; border-radius: 8px; overflow: hidden; border: 1px solid #d8d8d8; }
    .photo-thumb svg { width: 100%; height: 100%; display: block; }
    .photo-add {
      width: 64px; height: 64px; border-radius: 8px;
      border: 1.5px dashed #b0b0b0; background: #fafafa; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
      color: #888;
    }
    .photo-add span { font-size: 18px; line-height: 1; }
    .photo-add .pa-lbl { font-size: 9.5px; }
    .photo-hint { font-size: 11px; color: #8a8a8a; line-height: 1.4; margin-top: 7px; }

    .urgencia-list { display: flex; flex-direction: column; gap: 8px; }
    .urg-opt {
      display: flex; align-items: center; gap: 12px;
      border: 1px solid #d8d8d8; border-radius: 8px; background: #fff;
      padding: 12px 14px; cursor: pointer;
    }
    .urg-opt.selected { border-color: #2b2b2b; background: #f4f4f4; }
    .urg-label { font-size: 14px; }

    .aviso {
      background: #ececec; border: 1px solid #cfcfcf; border-radius: 8px;
      padding: 11px 12px; font-size: 12.5px; color: #444; line-height: 1.4; margin-top: 10px;
    }

    .prog-fields { display: flex; gap: 10px; margin-top: 4px; }
    .prog-col { flex: 1; }
    .prog-col .field-label { margin-top: 12px; }

    .btn-add {
      width: 100%; padding: 12px; margin-top: 18px;
      border: 1px solid #2b2b2b; background: #fff; color: #1f1f1f;
      border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer;
    }
    .btn-add:disabled { border-color: #cfcfcf; color: #b4b4b4; cursor: not-allowed; }
    .btn-add:not(:disabled):active { background: #f0f0f0; }

    .btn-solid {
      width: 100%; padding: 14px; border: none;
      background: #2b2b2b; color: #fff; border-radius: 8px;
      font-size: 15px; font-weight: 600; cursor: pointer;
    }
    .btn-solid:disabled { background: #c4c4c4; cursor: not-allowed; }
    .btn-solid:not(:disabled):active { background: #000; }
    .btn-outline {
      width: 100%; padding: 12px; border: 1px solid #9a9a9a; background: #fff;
      border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; color: #1f1f1f;
    }

    /* Resumen */
    .sum-head {
      display: flex; justify-content: space-between; align-items: center;
      border: 1px solid #d8d8d8; border-radius: 8px; background: #fff;
      padding: 13px 14px; margin-bottom: 14px;
    }
    .s-lbl { font-size: 13px; color: #7a7a7a; }
    .s-val { font-size: 14px; font-weight: 600; }

    .pub-item {
      border: 1px solid #d8d8d8; border-radius: 10px; background: #fff;
      padding: 13px 14px; margin-bottom: 11px;
    }
    .pub-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 5px; }
    .pub-cat { font-size: 14px; font-weight: 700; }
    .pub-urg {
      font-size: 11px; color: #444; border: 1px solid #9a9a9a;
      border-radius: 5px; padding: 2px 8px;
    }
    .pub-desc { font-size: 13px; color: #555; line-height: 1.4; }
    .pub-foot { display: flex; gap: 14px; font-size: 11px; color: #8a8a8a; margin-top: 7px; }

    .notice {
      background: #f0f0f0; border: 1px solid #dcdcdc; border-radius: 8px;
      padding: 13px; font-size: 13px; color: #555; line-height: 1.4;
      margin: 16px 0 18px; text-align: center;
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
  tareas = signal<Tarea[]>([]);

  // Campos del formulario de la tarea en edición
  fCategoria = signal<string>('');
  fDescripcion = signal<string>('');
  fUrgencia = signal<string>('');
  fFecha = signal<string>('');
  fHora = signal<string>('');
  fFotos = signal<number>(0);

  puedeAgregar = computed(() =>
    !!this.fCategoria() && !!this.fDescripcion().trim() && !!this.fUrgencia()
  );

  agregarFoto() {
    if (this.fFotos() < 4) this.fFotos.set(this.fFotos() + 1);
  }

  agregarTarea() {
    if (!this.puedeAgregar()) return;
    const u = this.urgencias.find(x => x.valor === this.fUrgencia());
    this.tareas.set([...this.tareas(), {
      categoria: this.fCategoria(),
      descripcion: this.fDescripcion().trim(),
      urgencia: this.fUrgencia(),
      urgenciaLabel: u ? u.etiqueta : '',
      fecha: this.fFecha(),
      hora: this.fHora(),
      fotos: this.fFotos()
    }]);
    // Limpiar el formulario para la siguiente tarea
    this.fCategoria.set('');
    this.fDescripcion.set('');
    this.fUrgencia.set('');
    this.fFecha.set('');
    this.fHora.set('');
    this.fFotos.set(0);
  }

  quitarTarea(i: number) {
    this.tareas.set(this.tareas().filter((_, idx) => idx !== i));
  }

  publicar() {
    if (this.tareas().length > 0) this.pantalla.set(3);
  }

  reiniciar() {
    this.vivienda.set(null);
    this.tareas.set([]);
    this.fCategoria.set('');
    this.fDescripcion.set('');
    this.fUrgencia.set('');
    this.fFecha.set('');
    this.fHora.set('');
    this.fFotos.set(0);
    this.pantalla.set(1);
  }
}
