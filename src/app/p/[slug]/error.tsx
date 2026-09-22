"use client";

export default function PublicPreviewError({ reset }: { reset: () => void }) {
  return <main className="public-preview-state"><strong>Não foi possível abrir este preview.</strong><p>Verifique a configuração do projeto ou tente novamente.</p><button onClick={reset}>Tentar novamente</button></main>;
}
