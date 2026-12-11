// =============================================================
// MENU DE ADMINISTRAÇÃO — usado por admin.html e pelos painéis
// (admin-mensagens.html, admin-musicas.html, admin-presentes.html).
//
// - Guarda a senha na sessão do navegador (sessionStorage): digita uma
//   vez em admin.html e navega entre os painéis sem pedir de novo. Ao
//   fechar a aba, a sessão some.
// - Links antigos com ?senha=... continuam funcionando: a senha é
//   guardada e some da barra de endereço (não fica no histórico).
// - Monta o menu de navegação dentro de <div id="adminNav"></div>.
// - Painel sem senha (ou com senha errada) volta para o login.
// =============================================================
(function () {
  const STORAGE_KEY = 'adminSenha';
  let senhaEmMemoria = null; // fallback se o sessionStorage estiver bloqueado

  const PAGES = [
    { href: 'admin.html', label: 'Início' },
    { href: 'admin-presentes.html', label: 'Presentes' },
    { href: 'admin-mensagens.html', label: 'Mensagens' },
    { href: 'admin-musicas.html', label: 'Músicas' },
  ];

  const getSenha = () => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) || senhaEmMemoria;
    } catch (err) {
      return senhaEmMemoria;
    }
  };

  const setSenha = (senha) => {
    senhaEmMemoria = senha;
    try {
      sessionStorage.setItem(STORAGE_KEY, senha);
    } catch (err) {
      // sessionStorage indisponível: fica só em memória nesta página.
    }
  };

  const limparSenha = () => {
    senhaEmMemoria = null;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      // nada a fazer
    }
  };

  // ?senha=... na URL (links antigos): guarda e remove da barra de endereço.
  const params = new URLSearchParams(window.location.search);
  if (params.has('senha')) {
    setSenha(params.get('senha'));
    params.delete('senha');
    const query = params.toString();
    history.replaceState(null, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash);
  }

  const paginaAtual = window.location.pathname.split('/').pop() || 'admin.html';

  const irParaLogin = () => {
    const destino = paginaAtual === 'admin.html' ? 'admin.html' : 'admin.html?voltar=' + encodeURIComponent(paginaAtual);
    window.location.replace(destino);
  };

  const sair = () => {
    limparSenha();
    window.location.href = 'admin.html';
  };

  const renderNav = () => {
    const container = document.getElementById('adminNav');
    if (!container) return;

    const links = PAGES.map((page) => {
      const ativo = page.href === paginaAtual;
      return `<a href="${page.href}" class="admin-nav__link${ativo ? ' is-active' : ''}"${ativo ? ' aria-current="page"' : ''}>${page.label}</a>`;
    }).join('');

    container.innerHTML = `
      <nav class="admin-nav" aria-label="Menu de administração">
        <span class="admin-nav__brand">Administração</span>
        <div class="admin-nav__links">${links}</div>
        <button type="button" class="admin-nav__logout">Sair</button>
      </nav>
    `;
    container.querySelector('.admin-nav__logout').addEventListener('click', sair);
  };

  window.adminAuth = {
    PAGES,
    getSenha,
    setSenha,
    sair,
    renderNav,

    // Para os painéis: devolve a senha guardada, ou manda para o login.
    exigirLogin() {
      const senha = getSenha();
      if (!senha) {
        irParaLogin();
        return null;
      }
      return senha;
    },

    // Para os painéis: o servidor recusou a senha (ex.: ela foi trocada).
    senhaInvalida() {
      limparSenha();
      irParaLogin();
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { if (getSenha()) renderNav(); });
  } else if (getSenha()) {
    renderNav();
  }
})();
