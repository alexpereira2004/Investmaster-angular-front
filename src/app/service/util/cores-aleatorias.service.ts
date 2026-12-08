import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CoresAleatoriasService {

  private readonly goldenAngle = 137.508;
  private readonly minHueDistance = 38; // distância mínima em graus no círculo cromático
  private readonly maxTentativas = 40;

  private hueAtual = Math.floor(Math.random() * 360);
  private huesUsados: number[] = [];

  get(): string {
    // Se muitos tons já foram usados no ciclo atual, reseta mantendo o último para não colar
    if (this.huesUsados.length >= 8) {
      const ultimoHue = this.huesUsados[this.huesUsados.length - 1];
      this.huesUsados = ultimoHue !== undefined ? [ultimoHue] : [];
    }

    let hueEscolhido = this.proximoHueCandidato();
    let tentativas = 0;

    while (tentativas < this.maxTentativas && this.estaMuitoProximo(hueEscolhido)) {
      hueEscolhido = (hueEscolhido + this.goldenAngle) % 360;
      tentativas++;
    }

    // Fallback: se o espaço ficou apertado, pega o candidato mais distante possível
    if (this.estaMuitoProximo(hueEscolhido)) {
      hueEscolhido = this.melhorHuePorDistancia();
    }

    this.hueAtual = (hueEscolhido + this.goldenAngle) % 360;
    this.huesUsados.push(hueEscolhido);

    // Saturação e luminosidade equilibradas para leitura em gráficos claros
    const saturacao = 72;
    const luminosidade = 48;

    return this.hslParaRgb(hueEscolhido, saturacao, luminosidade);
  }

  reiniciar(): void {
    this.huesUsados = [];
    this.hueAtual = Math.floor(Math.random() * 360);
  }

  private proximoHueCandidato(): number {
    const jitter = (Math.random() * 16) - 8; // pequena variação (-8° a +8°) para não ficar previsível
    return (((this.hueAtual + jitter) % 360) + 360) % 360;
  }

  private distanciaCircular(a: number, b: number): number {
    const diff = Math.abs(a - b) % 360;
    return diff > 180 ? 360 - diff : diff;
  }

  private estaMuitoProximo(hue: number): boolean {
    return this.huesUsados.some(usado => this.distanciaCircular(hue, usado) < this.minHueDistance);
  }

  private melhorHuePorDistancia(): number {
    let melhorHue = 0;
    let maiorMenorDistancia = -1;

    for (let h = 0; h < 360; h += 15) {
      const menorDist = this.huesUsados.length === 0
        ? 180
        : Math.min(...this.huesUsados.map(usado => this.distanciaCircular(h, usado)));

      if (menorDist > maiorMenorDistancia) {
        maiorMenorDistancia = menorDist;
        melhorHue = h;
      }
    }

    return melhorHue;
  }

  private hslParaRgb(h: number, s: number, l: number): string {
    const sNorm = s / 100;
    const lNorm = l / 100;

    const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lNorm - c / 2;

    let rPrime = 0;
    let gPrime = 0;
    let bPrime = 0;

    if (h >= 0 && h < 60) {
      rPrime = c; gPrime = x; bPrime = 0;
    } else if (h >= 60 && h < 120) {
      rPrime = x; gPrime = c; bPrime = 0;
    } else if (h >= 120 && h < 180) {
      rPrime = 0; gPrime = c; bPrime = x;
    } else if (h >= 180 && h < 240) {
      rPrime = 0; gPrime = x; bPrime = c;
    } else if (h >= 240 && h < 300) {
      rPrime = x; gPrime = 0; bPrime = c;
    } else {
      rPrime = c; gPrime = 0; bPrime = x;
    }

    const r = Math.round((rPrime + m) * 255);
    const g = Math.round((gPrime + m) * 255);
    const b = Math.round((bPrime + m) * 255);

    return `rgb(${r},${g},${b})`;
  }
}
