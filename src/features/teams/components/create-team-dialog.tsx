"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { XIcon } from "lucide-react";
import { createTeam } from "../actions";
import type { TeamFormState } from "../schemas";
import { TeamForm } from "./team-form";

export function CreateTeamDialog() {
  const [open, setOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [submissionInFlight, setSubmissionInFlight] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const latestFormSessionRef = useRef(formSession);

  useEffect(() => {
    latestFormSessionRef.current = formSession;
  }, [formSession]);

  const trackedCreateTeam = useCallback(
    async (previousState: TeamFormState, formData: FormData) => {
      setSubmissionInFlight(true);
      try {
        return await createTeam(previousState, formData);
      } finally {
        setSubmissionInFlight(false);
      }
    },
    [],
  );

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen && !open) setFormSession((session) => session + 1);
    setOpen(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="h-11 shrink-0 border-white/50 bg-transparent px-4 text-sm font-semibold text-white hover:bg-white/12 hover:text-white"
          />
        }
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Tạo đội
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        initialFocus={nameInputRef}
        data-testid="create-team-shell"
        className="fixed inset-0 grid h-dvh w-full max-w-none translate-x-0 translate-y-0 grid-rows-[146px_minmax(0,1fr)] gap-0 overflow-hidden rounded-none bg-background p-0 text-foreground md:inset-auto md:top-1/2 md:left-1/2 md:h-[min(720px,90dvh)] md:w-[min(680px,calc(100%-2rem))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl lg:w-[min(880px,calc(100%-4rem))] lg:max-w-220 lg:grid-cols-[34%_66%] lg:grid-rows-1"
      >
        <DialogHeader className="relative flex min-h-0 flex-col justify-center gap-0 overflow-hidden bg-brand-spotlight px-6 py-5 text-white after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-accent-lime md:px-8 lg:justify-between lg:px-7 lg:py-10">
          <div className="absolute inset-0 bg-[url('/scoreboard-header-light.svg')] bg-cover opacity-20" aria-hidden="true" />
          <div className="relative flex items-center gap-3">
            <Image
              src="/logo-with-background-removebg-preview.png"
              alt=""
              width={48}
              height={48}
              className="size-11 object-contain lg:size-14"
            />
            <span className="font-heading text-xs font-extrabold tracking-[0.18em] text-accent-lime uppercase">
              Ráp Kèo Matchday Club
            </span>
          </div>
          <div className="relative mt-3 pr-12 lg:mt-8">
            <DialogTitle className="font-heading text-2xl leading-none font-extrabold tracking-[-0.04em] text-white lg:text-[38px]">
              Tạo đội mới
            </DialogTitle>
            <DialogDescription className="mt-2 max-w-sm text-xs leading-5 text-white/72 lg:mt-4 lg:text-sm">
              Đặt danh tính cho đội để sẵn sàng tìm đối thủ và lên lịch bóng phủi.
            </DialogDescription>
          </div>
          <span className="relative hidden font-heading text-[10px] tracking-[0.2em] text-white/40 uppercase lg:block">
            Tạo dấu ấn của riêng bạn
          </span>
        </DialogHeader>

        <div className="flex min-h-0 min-w-0 flex-col bg-background" data-testid="team-form-panel">
          <TeamForm
            key={formSession}
            action={trackedCreateTeam}
            submitBlocked={submissionInFlight}
            onSubmitStart={() => setSubmissionInFlight(true)}
            nameInputRef={nameInputRef}
            onSuccess={() => {
              if (formSession === latestFormSessionRef.current) setOpen(false);
            }}
          />
        </div>

        <DialogClose
          render={
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 z-20 size-11 rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white md:border-line md:bg-white md:text-brand md:shadow-sm md:hover:bg-surface-muted"
            />
          }
        >
          <XIcon className="size-5" aria-hidden="true" />
          <span className="sr-only">Đóng hộp thoại tạo đội</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
