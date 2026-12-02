/** Demo help and reset confirmation content hosted in the workspace sheet. */
import { RotateCcw, ChevronRight, ShieldCheck } from "lucide-react";
import { scenarios } from "@/demo/scenarios";
import { Button } from "@/components/ui/button";

/** Explain session-local reset and report confirmation without owning request state. */
export function ResetDemoPanel({
  busy,
  onClose,
  onConfirm,
}: {
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="text-muted text-sm leading-loose">
      <RotateCcw size={32} className="mt-1 mb-5" />
      <p className="mb-6 text-sm text-muted">
        Poissaolot, uudelleenjaot ja simuloidut viestit palautetaan
        lähtötilanteeseen. Muiden kävijöiden tiedot säilyvät.
      </p>
      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" onClick={onClose}>
          Takaisin
        </Button>
        <Button disabled={busy} onClick={onConfirm}>
          Palauta demo
        </Button>
      </div>
    </div>
  );
}

/** Introduce repeatable scenarios and open their employee-day details. */
export function DemoHelpPanel({
  onDay,
}: {
  onDay: (employeeId: string, date: string) => void;
}) {
  return (
    <div>
      <p className="text-muted text-sm leading-loose mb-6">
        Aloita valitsemalla työntekijän päivä. Kirjaa poissaolo ja katso, miten
        työt voidaan jakaa uudelleen. Voit kirjata poissaolon joko tässä
        demonäkymässä tai klikata haluamasi henkilön päivää suoraan päänäkymän
        taulukosta.
      </p>
      {scenarios.map((scenario, i) => (
        <button
          key={scenario.employeeId}
          className="p-5 border border-line w-full flex gap-3 items-center rounded-lg bg-surface text-left mb-3"
          onClick={() => onDay(scenario.employeeId, scenario.date)}
        >
          <span className="text-xs grid place-items-center w-8 h-8 bg-surface-muted text-muted rounded-lg">
            {i + 1}
          </span>
          <div className="flex-1">
            <strong className="text-sm text-heading font-semibold">
              {scenario.title}
            </strong>
            <p className="text-sm leading-loose text-muted mt-2">
              {scenario.description}
            </p>
          </div>
          <ChevronRight size={18} className="text-muted" />
        </button>
      ))}
      <div className="my-4 p-3.5 border border-line bg-surface-muted rounded-lg flex gap-2 items-start text-muted text-xs leading-relaxed">
        <ShieldCheck size={19} />
        <p className="text-sm text-muted">
          Kaikki tiedot ovat kuvitteellisia. Muutoksesi näkyvät vain tässä
          selaimessa ja säilyvät enintään kaksi tuntia. Voit palauttaa demon
          milloin tahansa alkutilaan.
        </p>
      </div>
    </div>
  );
}
