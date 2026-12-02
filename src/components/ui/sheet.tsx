/** Shared side-sheet primitive built on Radix Dialog's modal accessibility behavior. */
"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

/** Render a controlled sheet with an accessible title, description, and close action. */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-ink/40 z-10 backdrop-blur-xs" />
        <Dialog.Content className="fixed inset-y-0 right-0 w-sheet max-w-full z-11 bg-surface flex flex-col shadow-panel">
          <header className="pt-8 pb-6 px-7 border-b border-b-line flex justify-between items-start gap-2.5 phone:py-6 phone:px-5">
            <div>
              <Dialog.Title className="text-2xl font-semibold text-heading tracking-tight">
                {title}
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-xs text-muted leading-relaxed">
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="border border-line w-8 h-8 rounded-md bg-surface grid place-items-center text-muted"
              aria-label="Sulje"
            >
              <X size={20} />
            </Dialog.Close>
          </header>
          <div className="pt-6 pb-9 px-7 overflow-auto flex-1 text-base phone:p-5">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
