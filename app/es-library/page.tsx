import { EsLibraryPage } from "@/components/es-library/es-library-page";

export default function EsLibraryRoutePage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div>
        <p className="text-sm font-medium text-blue-700">Phase 5.4</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">ESライブラリ</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          企業をまたいで使えるガクチカ、自己PR、志望理由テンプレなどを保存します。企業別ES設問から参照できます。
        </p>
      </div>
      <EsLibraryPage />
    </section>
  );
}
