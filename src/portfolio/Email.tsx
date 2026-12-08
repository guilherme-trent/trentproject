'use client';

import { useSyncExternalStore } from 'react';

const nada = () => () => {};

/**
 * O e-mail sai do servidor em pedaços, sem o endereço inteiro nem o mailto: no HTML, e o link só se
 * monta no navegador. Para quem visita, é o mesmo link de sempre; para o robô que colhe e-mail no HTML
 * para mandar spam, não há o que colher.
 */
export function Email({ usuario, dominio }: { usuario: string; dominio: string }) {
  const noNavegador = useSyncExternalStore(nada, () => true, () => false);
  const href = noNavegador ? `mailto:${usuario}@${dominio}` : undefined;
  return (
    <a className="email" href={href}>
      <span><span>{usuario}</span>@<span>{dominio}</span></span> <span aria-hidden="true">→</span>
    </a>
  );
}
