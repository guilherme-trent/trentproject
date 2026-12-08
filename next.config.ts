import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Testes no celular pela rede local: o dev server só aceita pedidos de
   * `localhost` por padrão e bloqueia os assets de desenvolvimento vindos de
   * outra origem (ex.: http://192.168.1.109:3000 aberto no telefone).
   * Faixas privadas comuns de Wi-Fi doméstico.
   */
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  /**
   * Imagens servidas como estão, sem o otimizador da Vercel: a cota grátis dele acaba no mês e, a partir
   * daí, toda imagem que ainda não estava no cache volta como 402 (tela em branco no carrossel). Os
   * arquivos já são WebP no tamanho certo (o maior tem ~270 KB), então o otimizador quase não economizava.
   */
  images: { unoptimized: true },
  /**
   * Cabeçalhos de segurança em todas as páginas: nenhum outro site exibe o portfólio dentro de uma
   * moldura (como se fosse dele), o navegador não adivinha tipo de arquivo, o endereço completo não vaza
   * para os sites dos links, e câmera, microfone e localização ficam desligados.
   */
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
        ],
      },
    ];
  },
  /** Os projetos em destaque moraram em /casos e /en/cases por algumas horas (01/12/2026): os links antigos seguem valendo. */
  async redirects() {
    return [
      { source: '/casos/:id', destination: '/projetos/:id', permanent: true },
      { source: '/en/cases/:id', destination: '/en/projects/:id', permanent: true },
    ];
  },
};

export default nextConfig;
