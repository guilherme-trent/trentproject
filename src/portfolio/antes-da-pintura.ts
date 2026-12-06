/**
 * O que roda antes da primeira pintura, uma vez por visita (no <head> do layout raiz): avisa o CSS do portfólio
 * que há JavaScript (com-js: o que ainda vai entrar em cena começa escondido) e liga as animações do movimento
 * (as classes mv-<id> que o movimento.css usa). Fica num arquivo comum (não 'use client') para o layout, que é do
 * servidor, receber o texto.
 */
export const SCRIPT_ANTES_DA_PINTURA = "document.documentElement.classList.add('com-js','mv-leitura','mv-numeros','mv-particulas','mv-regua')";
