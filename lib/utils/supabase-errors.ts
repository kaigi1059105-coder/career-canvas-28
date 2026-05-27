export const latestDbRulesMigrationMessage =
  "DBルールが古い可能性があります。SupabaseのSQLエディタで supabase/apply-latest-db-rules.sql を一度だけ実行してください。";

export const selectionStatusMigrationMessage = latestDbRulesMigrationMessage;

export const internTypeMigrationMessage = latestDbRulesMigrationMessage;

export function isSelectionStatusConstraintError(error: unknown) {
  if (!error || typeof error !== "object") return false;

  const values = Object.values(error as Record<string, unknown>);
  return values.some((value) => {
    if (typeof value !== "string") return false;
    return value.includes("companies_selection_status_check") || value.includes("selection_status");
  });
}

export function isInternTypeConstraintError(error: unknown) {
  if (!error || typeof error !== "object") return false;

  const values = Object.values(error as Record<string, unknown>);
  return values.some((value) => {
    if (typeof value !== "string") return false;
    return value.includes("companies_intern_type_check") || value.includes("intern_type");
  });
}

export function isCompanyRulesConstraintError(error: unknown) {
  if (!error || typeof error !== "object") return false;

  const values = Object.values(error as Record<string, unknown>);
  return values.some((value) => {
    if (typeof value !== "string") return false;
    return (
      value.includes("companies_") &&
      (value.includes("_check") ||
        value.includes("intern_type") ||
        value.includes("selection_status") ||
        value.includes("next_action_type") ||
        value.includes("priority") ||
        value.includes("desire_rank") ||
        value.includes("application_decision") ||
        value.includes("selection_difficulty") ||
        value.includes("pass_probability"))
    );
  });
}
