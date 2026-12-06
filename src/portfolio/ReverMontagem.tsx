'use client';

/** ENSAIO: refaz a montagem dos cards da mesma linha (o motor de partículas ouve 'mv-rever-bloco'). */
export function ReverMontagem() {
  return (
    <button
      type="button"
      className="botao vazado mono ensaio-rever"
      onClick={(e) => {
        const linha = e.currentTarget.closest('.ensaio-jeito');
        if (linha) document.dispatchEvent(new CustomEvent('mv-rever-bloco', { detail: linha }));
      }}
    >
      Rever ↺
    </button>
  );
}
