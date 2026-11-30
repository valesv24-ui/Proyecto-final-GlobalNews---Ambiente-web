import type { TextareaHTMLAttributes } from 'react';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  etiqueta: string;
  error?: string;
  /** Texto de apoyo bajo el campo, por ejemplo el contador de caracteres */
  ayuda?: string;
}

/** Igual que CampoFormulario pero para texto largo (textarea). */
export default function CampoAreaTexto({ etiqueta, error, ayuda, id, ...props }: Props) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{etiqueta}</label>
      <textarea
        id={id}
        rows={6}
        {...props}
        className={`w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-primario-claro ${error ? 'border-error' : 'border-gray-300'}`}
        aria-invalid={error ? true : undefined}
      />
      <div className="flex justify-between gap-2 text-sm">
        <p className="text-error">{error}</p>
        {ayuda && <p className="text-slate-500">{ayuda}</p>}
      </div>
    </div>
  );
}
