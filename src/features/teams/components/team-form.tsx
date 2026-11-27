"use client";

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AreaCombobox } from "@/features/matches/components/area-combobox";
import type { SkillTier } from "@/generated/prisma/enums";
import { createTeam } from "../actions";
import {
  DEFAULT_TEAM_PRIMARY_COLOR,
  type TeamPrimaryColor,
} from "../colors";
import { teamSkillTierLabels } from "../labels";
import type { TeamFormState } from "../schemas";
import { TeamPreviewCard } from "./team-preview-card";
import { TeamPrimaryColorField } from "./team-primary-color-field";

const initialState: TeamFormState = {};
const SKILL_OPTIONS = Object.entries(teamSkillTierLabels) as [SkillTier, string][];

type TeamFormProps = {
  team?: {
    id: string;
    name: string;
    skillTier: SkillTier;
    primaryColor?: string | null;
    homeArea?: string | null;
    coverUrl?: string | null;
  };
  action?: (prev: TeamFormState, formData: FormData) => Promise<TeamFormState>;
  onSuccess?: () => void;
  submitBlocked?: boolean;
  onSubmitStart?: () => void;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
};

export function TeamForm({
  team,
  action,
  onSuccess,
  submitBlocked = false,
  onSubmitStart,
  nameInputRef,
}: Readonly<TeamFormProps>) {
  const [state, formAction, pending] = useActionState(
    action ?? createTeam,
    initialState,
  );
  const [name, setName] = useState(team?.name ?? "");
  const [skillTier, setSkillTier] = useState<SkillTier>(
    team?.skillTier ?? "AVERAGE",
  );
  const [primaryColor, setPrimaryColor] = useState<TeamPrimaryColor>(
    (team?.primaryColor as TeamPrimaryColor | undefined) ??
      DEFAULT_TEAM_PRIMARY_COLOR,
  );
  const [homeArea, setHomeArea] = useState(team?.homeArea ?? "");
  const submitGuardRef = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const skillRef = useRef<HTMLButtonElement>(null);
  const colorRef = useRef<HTMLButtonElement>(null);
  const homeAreaRef = useRef<HTMLInputElement>(null);
  const errorBaseId = useId();
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const isCreateMode = !team;
  const submitDisabled = pending || submitBlocked;

  useEffect(() => {
    if (!state.ok && !pending) submitGuardRef.current = false;
  }, [pending, state.ok]);

  useEffect(() => {
    if (state.ok) onSuccess?.();
  }, [state, onSuccess]);

  useEffect(() => {
    if (state.error && !submitDisabled) submitButtonRef.current?.focus();
  }, [state.error, submitDisabled]);

  useEffect(() => {
    const invalidControl = state.fieldErrors?.name
      ? nameRef.current
      : state.fieldErrors?.skillTier
        ? skillRef.current
        : state.fieldErrors?.primaryColor
          ? colorRef.current
          : state.fieldErrors?.homeArea
            ? homeAreaRef.current
            : null;

    if (!invalidControl) return;
    invalidControl.focus();
    invalidControl.scrollIntoView({ block: "nearest" });
  }, [state.fieldErrors]);

  let submitLabel = team ? "Lưu đội" : "Tạo đội";
  if (pending) submitLabel = "Đang lưu...";

  const fieldId = (name: string) => `${errorBaseId}-${name}`;

  return (
    <form
      action={formAction}
      aria-busy={pending}
      className={
        isCreateMode
          ? "flex min-h-0 flex-col"
          : "flex flex-col gap-4"
      }
      data-testid="team-form"
      onSubmit={(event) => {
        if (submitDisabled || submitGuardRef.current) {
          event.preventDefault();
          return;
        }
        submitGuardRef.current = true;
        onSubmitStart?.();
      }}
    >
      {team ? <input type="hidden" name="id" value={team.id} /> : null}

      <div
        className={
          isCreateMode
            ? "min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-6 md:px-8 lg:px-10"
            : "space-y-4"
        }
        data-testid={isCreateMode ? "team-form-scroll" : undefined}
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={fieldId("name")}>Tên đội</Label>
          <Input
            ref={(node) => {
              nameRef.current = node;
              if (nameInputRef) nameInputRef.current = node;
            }}
            id={fieldId("name")}
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={50}
            placeholder="VD: FC Sấm Sét"
            required
            aria-invalid={!!state.fieldErrors?.name}
            aria-describedby={
              state.fieldErrors?.name ? `${fieldId("name")}-error` : undefined
            }
          />
          {state.fieldErrors?.name ? (
            <p id={`${fieldId("name")}-error`} className="text-sm text-destructive">
              {state.fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={fieldId("skill")}>Trình độ</Label>
          <input type="hidden" name="skillTier" value={skillTier} />
          <Select
            value={skillTier}
            onValueChange={(value) => setSkillTier(value as SkillTier)}
            items={SKILL_OPTIONS.map(([value, label]) => ({ value, label }))}
          >
            <SelectTrigger
              ref={skillRef}
              id={fieldId("skill")}
              data-testid="team-skill-select-trigger"
              className="w-full"
              aria-invalid={!!state.fieldErrors?.skillTier}
              aria-describedby={
                state.fieldErrors?.skillTier
                  ? `${fieldId("skill")}-error`
                  : undefined
              }
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SKILL_OPTIONS.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state.fieldErrors?.skillTier ? (
            <p id={`${fieldId("skill")}-error`} className="text-sm text-destructive">
              {state.fieldErrors.skillTier}
            </p>
          ) : null}
        </div>

        <TeamPrimaryColorField
          value={primaryColor}
          onValueChange={setPrimaryColor}
          error={state.fieldErrors?.primaryColor}
          fieldRef={colorRef}
        />

        {isCreateMode ? (
          <TeamPreviewCard
            name={name}
            skillTier={skillTier}
            primaryColor={primaryColor}
            homeArea={homeArea}
          />
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={fieldId("area")}>
            Khu vực hoạt động{" "}
            <span className="font-normal text-ink-subtle">(tùy chọn)</span>
          </Label>
          <AreaCombobox
            id={fieldId("area")}
            name="homeArea"
            value={homeArea}
            onChange={setHomeArea}
            inputRef={homeAreaRef}
            aria-invalid={!!state.fieldErrors?.homeArea}
            aria-describedby={
              state.fieldErrors?.homeArea
                ? `${fieldId("area")}-error`
                : undefined
            }
          />
          {state.fieldErrors?.homeArea ? (
            <p id={`${fieldId("area")}-error`} className="text-sm text-destructive">
              {state.fieldErrors.homeArea}
            </p>
          ) : null}
        </div>

        {team ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={fieldId("cover")}>
              Ảnh bìa{" "}
              <span className="font-normal text-ink-subtle">
                (tùy chọn, tối đa 5MB)
              </span>
            </Label>
            {team.coverUrl ? (
              <p className="text-xs text-ink-subtle">
                Đã có ảnh bìa. Chọn ảnh mới để thay.
              </p>
            ) : null}
            <Input
              id={fieldId("cover")}
              name="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Chọn ảnh bìa"
            />
          </div>
        ) : null}
      </div>

      <div
        className={
          isCreateMode
            ? "sticky bottom-0 z-10 border-t border-line bg-background px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] md:px-8 lg:px-10"
            : "space-y-3"
        }
        data-testid="team-form-actions"
      >
        {state.error && !pending ? (
          <p
            role="status"
            aria-live="polite"
            className="mb-3 rounded-xl bg-danger-soft px-3 py-2 text-sm text-destructive"
          >
            {state.error}
          </p>
        ) : null}
        <Button
          ref={submitButtonRef}
          type="submit"
          disabled={submitDisabled}
          className="h-12 w-full text-base font-bold"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
