import { PERSON, type Track } from "@/lib/judge";

const WORD = { yes: "Sí", no: "No" } as const;

export function Rules({ track }: Readonly<{ track: Track }>) {
  const columns = [...track.judgments, ...track.flags];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead>
          <tr className="font-mono text-xs uppercase tracking-wider text-faint">
            {columns.map((column) => (
              <th key={column.id} className="border-b border-line py-3 pr-4 font-normal">
                {column.label}
              </th>
            ))}
            <th className="border-b border-line py-3 font-normal">Entonces</th>
          </tr>
        </thead>
        <tbody>
          {track.rules.map((rule) => (
            <tr key={rule.then}>
              {columns.map((column) => (
                <td key={column.id} className="border-b border-line py-3 pr-4 font-mono text-xs">
                  {rule.when[column.id] ? WORD[rule.when[column.id]] : <span className="text-faint">da igual</span>}
                </td>
              ))}
              <td className="border-b border-line py-3">
                {track.outcomes.find((outcome) => outcome.id === rule.then)?.label}
              </td>
            </tr>
          ))}
          <tr>
            <td colSpan={columns.length} className="py-3 pr-4 text-xs text-faint">
              Alguna respuesta dudosa, o una combinación que no está arriba
            </td>
            <td className="py-3 text-signal">{PERSON.label}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
