export function SignedOut({ reason }: { reason?: string }) {
  return (
    <main>
      <div className="empty-state">
        <h2>Inicia sesión para continuar</h2>
        <p>
          Currícula guarda tus currículums solo para ti. Abre la app desde Cursor
          como privada o de equipo e inicia sesión para ver y editar tus datos.
        </p>
        {reason ? (
          <p className="meta" style={{ marginTop: "0.75rem" }}>
            ({reason})
          </p>
        ) : null}
      </div>
    </main>
  );
}
