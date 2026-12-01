'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import { PESSOA, type Idioma } from './conteudo';
import { UI } from './textos/ui';

/**
 * Botão "Ver currículo": abre uma janela sobre a página com as folhas do currículo e o botão de baixar.
 * As folhas são imagens, e não o PDF embutido, porque o navegador do celular (Chrome no Android) não mostra
 * PDF dentro da página: ele só baixa. As imagens nem são pedidas até a janela abrir.
 *
 * Cada idioma tem o seu currículo (`pdf`) e as suas folhas. Ao trocar um PDF, gere as folhas de novo (150 dpi, WebP):
 *   pdftoppm -r 150 -png public/curriculo-guilherme-trent.pdf /tmp/folha
 *   node -e 'const s=require("sharp");[1,2].forEach(n=>s(`/tmp/folha-${n}.png`).webp({quality:88}).toFile(`public/portfolio/curriculo-${n}.webp`))'
 * (em inglês: resume-guilherme-trent.pdf → public/portfolio/resume-<n>.webp)
 */
export function PreviaCurriculo({ className, style, rotulo, idioma = 'pt', pdf, folhas }: {
  className?: string;
  style?: CSSProperties;
  rotulo: string;
  idioma?: Idioma;
  pdf: string;
  folhas: [string, string];
}) {
  const janela = useRef<HTMLDialogElement>(null);
  const t = UI[idioma];

  return (
    <>
      <button type="button" className={className} style={style} onClick={() => janela.current?.showModal()} aria-haspopup="dialog">
        {rotulo}
      </button>
      {/* Clique fora da folha (no fundo escurecido) fecha; Esc fecha pelo próprio navegador. */}
      <dialog
        ref={janela}
        className="previa-curriculo"
        aria-label={t.previaCurriculo}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}>
        <div className="previa-barra">
          <p className="mono">{t.curriculo} · {PESSOA.nome}</p>
          <div className="flex gap-2">
            <a href={pdf} download className="botao chanfro mono">{t.baixarPdf}</a>
            <button type="button" className="botao vazado mono" onClick={() => janela.current?.close()} aria-label={t.fecharPrevia}>✕</button>
          </div>
        </div>
        <div className="previa-folhas">
          {folhas.map((src, i) => (
            <Image key={src} src={src} alt={t.folhas[i]} width={1241} height={1754} quality={90}
              sizes="(max-width: 900px) 100vw, 860px" className="previa-folha" />
          ))}
        </div>
      </dialog>
    </>
  );
}
