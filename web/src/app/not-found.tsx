import Link from "next/link";

export default function NotFound() {
  return (
    <div className="error-state" style={{ margin: "3rem auto" }}>
      <h1 className="error-title">Página Não Encontrada (404)</h1>
      <p className="error-message" style={{ marginBottom: "1.5rem" }}>
        O conteúdo ou endereço que você tentou acessar não está disponível ou
        foi movido.
      </p>
      <Link
        href="/"
        className="btn-publish"
        style={{ display: "inline-block", width: "auto", padding: "0.75rem 1.75rem" }}
      >
        Voltar para a Página Inicial
      </Link>
    </div>
  );
}
