import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { Servico } from "../services";

function Ajuda() {
  const { usuario } = useAuth();

  const [artigos, setArtigos] = useState([]);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarFAQ() {
      try {
        const dados = await Servico.listarFAQ();
        setArtigos(dados);
      } catch (error) {
        setErro(error.message || "Não foi possível carregar os artigos.");
      } finally {
        setCarregando(false);
      }
    }

    carregarFAQ();
  }, []);

  const categorias = useMemo(
    () => [...new Set(artigos.map((artigo) => artigo.categoria))].sort(),
    [artigos]
  );

  const artigosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return artigos.filter((artigo) => {
      const correspondeBusca =
        !termo ||
        artigo.pergunta.toLowerCase().includes(termo) ||
        artigo.resposta.toLowerCase().includes(termo);

      const correspondeCategoria =
        !categoria || artigo.categoria === categoria;

      return correspondeBusca && correspondeCategoria;
    });
  }, [artigos, busca, categoria]);

  return (
    <main className="ajuda-container">
      <header className="ajuda-header">
        <Link to="/" className="ajuda-brand">
          Chama<span>Tech</span>
        </Link>

        <nav className="ajuda-header-links">
          {usuario ? (
            <Link to="/dashboard">Voltar à plataforma</Link>
          ) : (
            <>
              <Link to="/">Entrar</Link>
              <Link to="/cadastro" className="ajuda-register-link">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="ajuda-hero">
        <span className="ajuda-eyebrow">SUPORTE CHAMATECH</span>
        <h1>Central de Ajuda</h1>
        <p>
          Encontre respostas para suas dúvidas e saiba como utilizar
          a plataforma.
        </p>

        <div className="ajuda-search">
          <input
            type="search"
            aria-label="Pesquisar na Central de Ajuda"
            placeholder="Digite sua dúvida..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>
      </section>

      <section className="ajuda-content">
        <div className="ajuda-list-heading">
          <div>
            <h2>Perguntas frequentes</h2>
            <p>Confira as orientações mais procuradas.</p>
          </div>

          <select
            aria-label="Filtrar por categoria"
            value={categoria}
            onChange={(event) => setCategoria(event.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categorias.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {carregando && <p className="ajuda-message">Carregando artigos...</p>}

        {erro && <p className="ajuda-error">{erro}</p>}

        {!carregando && !erro && artigosFiltrados.length === 0 && (
          <div className="ajuda-empty">
            <h3>Nenhum resultado encontrado</h3>
            <p>Tente outra palavra ou selecione uma categoria diferente.</p>
          </div>
        )}

        {!carregando && !erro && artigosFiltrados.length > 0 && (
          <div className="ajuda-faq-list">
            {artigosFiltrados.map((artigo) => (
              <details className="ajuda-faq-item" key={artigo.id}>
                <summary>
                  <span>{artigo.pergunta}</span>
                  <span className="ajuda-faq-icon" aria-hidden="true">+</span>
                </summary>
                <div className="ajuda-faq-answer">
                  <span className="ajuda-category">{artigo.categoria}</span>
                  <p>{artigo.resposta}</p>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <section className="ajuda-contact">
        <h2>Não encontrou o que procurava?</h2>
        <p>
          Nossa equipe pode ajudar você a resolver sua solicitação.
        </p>
        <Link
          to={usuario ? "/novo-chamado" : "/"}
          className="ajuda-contact-button"
        >
          {usuario ? "Abrir um chamado" : "Entre para abrir um chamado"}
        </Link>
      </section>

      <footer className="ajuda-footer">
        ChamaTech — Central de Ajuda
      </footer>
    </main>
  );
}

export default Ajuda;