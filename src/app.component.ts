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
    /* ===================== PALETA DE MARCA =====================
       Amarillo:  #F5B800
       Negro:     #111111 / #1A1A1A
       Grises:    neutrales fríos para texto secundario
    ============================================================ */
    :host {
      display: flex; justify-content: center;
      background: radial-gradient(120% 60% at 50% 0%, #2a2a2a 0%, #111111 60%) fixed;
      min-height: 100vh;
      font-family: 'Inter', -apple-system, 'Segoe UI', Roboto, system-ui, sans-serif;
      color: #1A1A1A;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    .frame {
      width: 100%; max-width: 390px; background: #FFFFFF;
      min-height: 100vh;
      box-shadow: 0 24px 60px rgba(0,0,0,.45);
      position: relative;
    }
    .frame::before {
      content: ''; position: sticky; top: 0; display: block;
      height: 4px; background: linear-gradient(90deg, #F5B800, #FFD34D);
      z-index: 5;
    }
    .screen { padding: 18px 18px 44px; }

    .topbar {
      display: flex; flex-direction: column; gap: 3px;
      padding-bottom: 16px; margin-bottom: 20px;
      border-bottom: 2px solid #F3F3F0;
    }
    .step {
      font-size: 11px; font-weight: 700; color: #B8860B;
      letter-spacing: .12em; text-transform: uppercase;
    }
    .title { font-size: 19px; font-weight: 800; line-height: 1.3; letter-spacing: -.01em; color: #111111; }
    .back {
      background: none; border: none; padding: 0 0 6px;
      font-size: 13px; font-weight: 600; color: #6B6B6B; cursor: pointer; text-align: left;
    }
    .back:hover { color: #111; }

    /* Opciones tipo tarjeta (vivienda / urgencia) */
    .opt-card {
      display: flex; align-items: center; gap: 13px;
      border: 1.5px solid #EFEFEC; border-radius: 14px; background: #fff;
      padding: 16px 15px; margin-bottom: 12px; cursor: pointer;
      box-shadow: 0 2px 8px rgba(17,17,17,.03);
      transition: border-color .18s, background .18s, box-shadow .18s;
    }
    .opt-card:hover { border-color: #F5B800; }
    .opt-card.selected { border-color: #111111; background: #FFFDF5; box-shadow: 0 4px 14px rgba(245,184,0,.18); }
    .opt-text { display: flex; flex-direction: column; gap: 2px; }
    .opt-main { font-size: 15px; font-weight: 800; color: #111; }
    .opt-sub { font-size: 13px; font-weight: 500; color: #8A8A85; }

    .radio {
      width: 22px; height: 22px; border-radius: 50%;
      border: 2px solid #CFCFC8; flex-shrink: 0; position: relative;
      transition: border-color .15s;
    }
    .radio.on { border-color: #111111; }
    .radio.on::after {
      content: ''; position: absolute; inset: 3px; border-radius: 50%; background: #F5B800;
    }

    /* Carrito */
    .cart { margin-bottom: 20px; }
    .cart-label { font-size: 12px; font-weight: 700; color: #B8860B; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 11px; }
    .cart-item {
      display: flex; align-items: flex-start; gap: 10px;
      border: 1.5px solid #EFEFEC; border-radius: 14px; background: #fff;
      padding: 13px; margin-bottom: 10px;
      box-shadow: 0 2px 8px rgba(17,17,17,.03);
    }
    .ci-body { flex: 1; min-width: 0; }
    .ci-top { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; flex-wrap: wrap; }
    .ci-cat { font-size: 13.5px; font-weight: 800; color: #111; }
    .ci-urg {
      font-size: 10.5px; font-weight: 700; color: #111; background: #F5B800;
      border-radius: 6px; padding: 2px 8px;
    }
    .ci-desc { font-size: 12.5px; font-weight: 500; color: #555; line-height: 1.4; }
    .ci-fotos { font-size: 11px; font-weight: 600; color: #9A9A92; margin-top: 5px; }
    .ci-del { background: none; border: none; color: #B4B4AE; font-size: 15px; cursor: pointer; padding: 2px 4px; flex-shrink: 0; }
    .ci-del:hover { color: #111; }

    /* Formulario */
    .form-box {
      border: 1.5px solid #EFEFEC; border-radius: 16px; background: #fff;
      padding: 16px 16px 18px; margin-bottom: 20px;
      box-shadow: 0 2px 10px rgba(17,17,17,.04);
    }
    .form-title { font-size: 15px; font-weight: 800; color: #111; margin-bottom: 6px; }

    .field-label { display: block; font-size: 12px; font-weight: 700; color: #6B6B66; margin: 16px 0 9px; }
    .field-label.destacado { font-size: 13.5px; color: #111; margin-top: 20px; }

    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip {
      border: 1.5px solid #E2E2DC; background: #fff; border-radius: 22px;
      padding: 9px 16px; font-size: 13px; font-weight: 600; cursor: pointer; color: #444;
      transition: all .15s;
    }
    .chip:hover { border-color: #F5B800; }
    .chip.on { background: #111111; color: #F5B800; border-color: #111111; }

    .input {
      width: 100%; box-sizing: border-box;
      border: 1.5px solid #E2E2DC; border-radius: 10px;
      padding: 12px 13px; font-size: 14px; background: #fff; color: #1A1A1A; font-family: inherit;
      transition: border-color .15s, box-shadow .15s;
    }
    .area { resize: vertical; }
    .input:focus { outline: none; border-color: #F5B800; box-shadow: 0 0 0 3px rgba(245,184,0,.18); }

    /* Fotos (placeholders SVG sin cambios) */
    .photo-row { display: flex; gap: 9px; flex-wrap: wrap; }
    .photo-thumb { width: 64px; height: 64px; border-radius: 10px; overflow: hidden; border: 1.5px solid #E2E2DC; }
    .photo-thumb svg { width: 100%; height: 100%; display: block; }
    .photo-add {
      width: 64px; height: 64px; border-radius: 10px;
      border: 2px dashed #D8B84A; background: #FFFDF5; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
      color: #B8860B; transition: background .15s, border-color .15s;
    }
    .photo-add:hover { background: #FFF8E1; border-color: #F5B800; }
    .photo-add span { font-size: 19px; line-height: 1; font-weight: 700; }
    .photo-add .pa-lbl { font-size: 9.5px; font-weight: 700; }
    .photo-hint { font-size: 11px; font-weight: 500; color: #9A9A92; line-height: 1.45; margin-top: 8px; }

    .urgencia-list { display: flex; flex-direction: column; gap: 8px; }
    .urg-opt {
      display: flex; align-items: center; gap: 12px;
      border: 1.5px solid #EFEFEC; border-radius: 12px; background: #fff;
      padding: 13px 15px; cursor: pointer;
      transition: border-color .15s, background .15s;
    }
    .urg-opt:hover { border-color: #F5B800; }
    .urg-opt.selected { border-color: #111111; background: #FFFDF5; }
    .urg-label { font-size: 14px; font-weight: 600; color: #222; }

    .aviso {
      background: #FFF8E1; border: 1.5px solid #F5B800; border-radius: 10px;
      padding: 12px 13px; font-size: 12.5px; font-weight: 600; color: #6B5200; line-height: 1.45; margin-top: 11px;
    }

    .prog-fields { display: flex; gap: 10px; margin-top: 4px; }
    .prog-col { flex: 1; }
    .prog-col .field-label { margin-top: 14px; }

    .btn-add {
      width: 100%; padding: 13px; margin-top: 20px;
      border: 2px solid #111111; background: #fff; color: #111;
      border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer;
      transition: background .15s, color .15s;
    }
    .btn-add:disabled { border-color: #E2E2DC; color: #C4C4BE; cursor: not-allowed; }
    .btn-add:not(:disabled):hover { background: #111; color: #F5B800; }

    .btn-solid {
      width: 100%; padding: 15px; border: none;
      background: #F5B800; color: #111111; border-radius: 12px;
      font-size: 15px; font-weight: 800; cursor: pointer; letter-spacing: .01em;
      box-shadow: 0 6px 16px rgba(245,184,0,.40);
      transition: transform .12s, box-shadow .2s, background .15s;
    }
    .btn-solid:disabled { background: #EDEDE7; color: #B4B4AE; cursor: not-allowed; box-shadow: none; }
    .btn-solid:not(:disabled):hover { background: #FFC21F; box-shadow: 0 8px 22px rgba(245,184,0,.5); }
    .btn-solid:not(:disabled):active { transform: translateY(1px); }
    .btn-outline {
      width: 100%; padding: 13px; border: 2px solid #111111; background: #fff;
      border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; color: #111;
      transition: background .15s, color .15s;
    }
    .btn-outline:hover { background: #111; color: #F5B800; }

    /* Resumen */
    .sum-head {
      display: flex; justify-content: space-between; align-items: center;
      border: none; border-radius: 14px; background: #111111;
      padding: 15px 16px; margin-bottom: 16px;
      box-shadow: 0 8px 20px rgba(0,0,0,.18);
    }
    .s-lbl { font-size: 11px; font-weight: 700; color: #F5B800; text-transform: uppercase; letter-spacing: .1em; }
    .s-val { font-size: 14px; font-weight: 700; color: #fff; }

    .pub-item {
      border: 1.5px solid #EFEFEC; border-radius: 14px; background: #fff;
      padding: 14px 15px; margin-bottom: 11px;
      box-shadow: 0 2px 8px rgba(17,17,17,.03);
    }
    .pub-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
    .pub-cat { font-size: 14px; font-weight: 800; color: #111; }
    .pub-urg {
      font-size: 11px; font-weight: 700; color: #111; background: #F5B800;
      border-radius: 6px; padding: 2px 9px;
    }
    .pub-desc { font-size: 13px; font-weight: 500; color: #555; line-height: 1.45; }
    .pub-foot { display: flex; gap: 14px; font-size: 11px; font-weight: 600; color: #9A9A92; margin-top: 8px; }

    .notice {
      background: #FFF8E1; border: 1.5px solid #F5B800; border-radius: 12px;
      padding: 14px; font-size: 13px; font-weight: 600; color: #6B5200; line-height: 1.45;
      margin: 16px 0 20px; text-align: center;
    }

    .end { text-align: center; padding-top: 90px; }
    .check {
      width: 72px; height: 72px; border-radius: 50%;
      background: #F5B800; color: #111111; font-size: 34px; font-weight: 800;
      display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;
      box-shadow: 0 8px 24px rgba(245,184,0,.45);
      border: 3px solid #111;
    }
    .end-title { font-size: 20px; font-weight: 800; color: #111; }
    .end-sub { font-size: 13px; font-weight: 500; color: #8A8A85; margin: 8px 0 28px; }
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
